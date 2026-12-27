import { alertsAllowedInThisEnv, isTestTraffic } from "@/lib/testTraffic";

export const LEAD_ALERT_TO = "kienan@thehomefront.ai";
const DEFAULT_FROM = "HomeFront <alerts@thehomefront.ai>";
const FIELD_CAP = 500;

export type LeadAlertStatus = "suppressed" | "skipped" | "queued";

export type LeadAlertMessage = {
	to: string;
	subject: string;
	text: string;
	html: string;
};

export type LeadAlertInput = {
	lead_name?: string | null;
	lead_phone?: string | null;
	lead_email?: string | null;
	journey?: Record<string, unknown> | null;
	hf_test?: unknown;
	page_url?: string | null;
	requestUrl?: string | null;
	cookieHeader?: string | null;
	userAgent?: string | null;
	host?: string | null;
	origin?: string | null;
	vercelEnv?: string | null;
	address?: string | null;
};

type AlertEnv = {
	RESEND_API_KEY?: string;
	RESEND_FROM?: string;
};

export function planLeadAlert(
	input: LeadAlertInput,
	env: AlertEnv = {
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		RESEND_FROM: process.env.RESEND_FROM,
	},
): { status: LeadAlertStatus; message: LeadAlertMessage | null } {
	if (isLeadAlertSuppressed(input)) return { status: "suppressed", message: null };
	const message = buildLeadAlertMessage(input);
	if (!env.RESEND_API_KEY?.trim()) return { status: "skipped", message };
	return { status: "queued", message };
}

export function isLeadAlertSuppressed(input: LeadAlertInput): boolean {
	if (/^\s*test\s*$/i.test(String(input.lead_name || ""))) return true;
	const journey = input.journey;
	const address =
		input.address ||
		(journey && typeof journey.property_address === "string" ? journey.property_address : null) ||
		(journey && typeof journey.normalized_address === "string" ? journey.normalized_address : null);
	if (
		isTestTraffic({
			hfTest: input.hf_test ?? journey?.hf_test ?? journey?.is_test,
			requestUrl: input.requestUrl,
			pageUrl: input.page_url || (journey && typeof journey.page_url === "string" ? journey.page_url : null),
			cookieHeader: input.cookieHeader,
			userAgent: input.userAgent,
			host: input.host,
			origin: input.origin,
			vercelEnv: input.vercelEnv ?? process.env.VERCEL_ENV,
			address,
			storedTest: journey?.is_test === true || journey?.hf_test === true,
		})
	) {
		return true;
	}
	if (!journey) return false;
	if (isHfTestFlag(journey.hf_test)) return true;
	if (typeof journey.page_url === "string" && urlHasHfTest(journey.page_url)) return true;
	return false;
}

export function buildLeadAlertMessage(input: LeadAlertInput): LeadAlertMessage {
	const journey = input.journey || {};
	const showing = isShowingRequest(journey);
	const notes = text(journey.notes);
	const area =
		text(journey.area) ||
		text(journey.neighborhood) ||
		areaFromNotes(notes) ||
		propertyFromNotes(notes);
	const budget = text(journey.budget) || budgetFromNotes(notes);
	const page = text(journey.page_path) || text(journey.path);
	const offer = showing ? "Showing request" : text(journey.offer) || text(journey.intent);
	const name = clip(text(input.lead_name));
	const phone = clip(text(input.lead_phone));
	const email = clip(text(input.lead_email));
	const preference = clip(text(journey.contact_preference));
	const neighborhood = text(journey.neighborhood) || area;
	const consentYes = journey.sms_consent === true;
	const links = contactLinks(phone);
	const lines = [
		"Goal: text back within 5 minutes.",
		links ? links.sms : "",
		links ? links.tel : "",
		"",
		showing ? "Lead type: Showing request" : "Lead type: New lead",
		`Name: ${name}`,
		`Phone: ${phone}`,
		`Email: ${email}`,
		`Area: ${clip(area)}`,
		`Budget: ${clip(budget)}`,
		`Page: ${clip(page)}`,
		`Offer: ${clip(offer)}`,
		`UTM source: ${clip(text(journey.utm_source))}`,
		`UTM medium: ${clip(text(journey.utm_medium))}`,
		`UTM campaign: ${clip(text(journey.utm_campaign))}`,
		`UTM content: ${clip(text(journey.utm_content))}`,
		`UTM term: ${clip(text(journey.utm_term))}`,
		`gclid: ${text(journey.gclid) ? "yes" : "no"}`,
		`Text consent: ${consentYes ? "yes" : "no"}`,
	];
	if (preference) lines.push(`Send by: ${preference}`);
	if (showing && text(journey.timing)) lines.push(`Timing: ${clip(text(journey.timing))}`);
	if (showing && text(journey.neighborhood)) lines.push(`Neighborhood: ${clip(text(journey.neighborhood))}`);
	if (!showing && text(journey.timing)) lines.push(`Arrival: ${clip(text(journey.timing))}`);
	if (!showing && text(journey.intent)) lines.push(`Looking to: ${clip(text(journey.intent))}`);
	if (notes) lines.push(`Notes: ${clip(notes)}`);
	const textBody = lines.join("\n");
	return {
		to: LEAD_ALERT_TO,
		subject: alertSubject(showing, name, neighborhood),
		text: textBody,
		html: alertHtml(textBody, links),
	};
}

/** One recipient. Plain text plus tappable Text and Call links. */
export function leadAlertSendBody(message: LeadAlertMessage, from = process.env.RESEND_FROM?.trim() || DEFAULT_FROM) {
	return {
		from,
		to: [message.to],
		subject: message.subject,
		text: message.text,
		html: message.html,
	};
}

/** Wait for the provider call. after() only keeps the function alive when this promise is returned. */
export function scheduleLeadAlert(
	message: LeadAlertMessage,
	schedule: (task: () => Promise<void>) => void,
	deliver: (message: LeadAlertMessage) => Promise<void> = deliverLeadAlert,
): void {
	console.log("[lead-alert] queued");
	schedule(async () => {
		try {
			await deliver(message);
		} catch (error) {
			console.error("[lead-alert] failed", error instanceof Error ? error.name : "Error");
		}
	});
}

/** Email the office only. Never texts the lead. Never throws. Logs no names, phones, or message text. */
export async function deliverLeadAlert(message: LeadAlertMessage): Promise<void> {
	if (!alertsAllowedInThisEnv()) {
		console.error("[lead-alert] suppressed");
		return;
	}
	const apiKey = process.env.RESEND_API_KEY?.trim();
	if (!apiKey) {
		console.error("[lead-alert] not sent reason=missing_RESEND_API_KEY");
		return;
	}
	const from = process.env.RESEND_FROM?.trim() || DEFAULT_FROM;
	try {
		const response = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(leadAlertSendBody(message, from)),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			console.error(`[lead-alert] provider rejected status=${response.status}`);
			return;
		}
		console.log("[lead-alert] sent");
	} catch (error) {
		console.error("[lead-alert] failed", error instanceof Error ? error.name : "Error");
	}
}

export function areaFromNotes(notes: string): string {
	return notes.match(/Preferred area:\s*([^;\n]+)/i)?.[1]?.trim() || "";
}

export function budgetFromNotes(notes: string): string {
	return notes.match(/\bbudget:\s*([^\n]+)/i)?.[1]?.trim() || "";
}

function propertyFromNotes(notes: string): string {
	return notes.match(/Property for market analysis:\s*(.+)$/i)?.[1]?.trim() || "";
}

function isShowingRequest(journey: Record<string, unknown>): boolean {
	const leadType = text(journey.lead_type).toLowerCase();
	const offer = text(journey.offer).toLowerCase();
	return leadType === "showing request" || offer === "showing request";
}

function isHfTestFlag(value: unknown): boolean {
	return value === 1 || value === "1" || value === true;
}

function urlHasHfTest(value: string | null | undefined): boolean {
	if (!value) return false;
	try {
		const url = value.includes("://") ? new URL(value) : new URL(value, "https://local.invalid");
		return url.searchParams.get("hf_test") === "1";
	} catch {
		return /(?:^|[?&])hf_test=1(?:&|$)/.test(value);
	}
}

function text(value: unknown): string {
	return typeof value === "string" ? value.trim() : "";
}

function clip(value: string): string {
	const oneLine = value.replace(/[\r\n]+/g, " ").trim();
	return oneLine.length > FIELD_CAP ? oneLine.slice(0, FIELD_CAP) : oneLine;
}

function alertSubject(showing: boolean, name: string, neighborhood: string): string {
	const who = name || "New lead";
	if (!showing) return `New website lead: ${who}`;
	return neighborhood ? `New showing request: ${who}, ${neighborhood}` : `New showing request: ${who}`;
}

function contactLinks(phone: string): { sms: string; tel: string } | null {
	const digits = phone.replace(/\D/g, "");
	let e164 = "";
	if (digits.length === 10) e164 = `+1${digits}`;
	else if (digits.length === 11 && digits.startsWith("1")) e164 = `+${digits}`;
	else if (digits.length > 11 && digits.length <= 15) e164 = `+${digits}`;
	else return null;
	return { sms: `sms:${e164}`, tel: `tel:${e164}` };
}

function alertHtml(textBody: string, links: { sms: string; tel: string } | null): string {
	const body = escapeHtml(textBody).replace(/\n/g, "<br>");
	if (!links) return `<div>${body}</div>`;
	const linked = body
		.replace(escapeHtml(links.sms), `<a href="${links.sms}">Text</a>`)
		.replace(escapeHtml(links.tel), `<a href="${links.tel}">Call</a>`);
	return `<div>${linked}</div>`;
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}
