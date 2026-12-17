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
};

type AlertEnv = {
	RESEND_API_KEY?: string;
	RESEND_FROM?: string;
	LEAD_ALERT_SMS_TO?: string;
};

const SMS_MAX = 160;
const SMS_TAIL = "Text back in 5 min.";
/** Resend requires a subject. One character keeps it off the text. */
const SMS_SUBJECT = ".";

export type LeadAlertSmsTransport = (url: string, init: RequestInit) => Promise<Response>;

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
	if (isHfTestFlag(input.hf_test)) return true;
	if (urlHasHfTest(input.requestUrl)) return true;
	if (urlHasHfTest(input.page_url)) return true;
	const journey = input.journey;
	if (!journey) return false;
	if (isHfTestFlag(journey.hf_test)) return true;
	if (typeof journey.page_url === "string" && urlHasHfTest(journey.page_url)) return true;
	return false;
}

export function buildLeadAlertMessage(input: LeadAlertInput): LeadAlertMessage {
	const journey = input.journey || {};
	const showing = isShowingRequest(journey);
	const area = alertArea(journey);
	const budget = alertBudget(journey);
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

/** Wait for the email and the texts. after() keeps the function alive only when this task's promise is returned. */
export function scheduleLeadAlert(
	message: LeadAlertMessage,
	schedule: (task: () => Promise<void>) => void,
	deliver: (message: LeadAlertMessage) => Promise<void> = deliverLeadAlert,
	sms?: {
		input: LeadAlertInput;
		deliver?: (input: LeadAlertInput) => Promise<void>;
	},
): void {
	console.log("[lead-alert] queued");
	schedule(async () => {
		const tasks: Promise<void>[] = [];
		try {
			tasks.push(
				Promise.resolve(deliver(message)).catch((error: unknown) => {
					console.error("[lead-alert] failed", error instanceof Error ? error.name : "Error");
				}),
			);
		} catch (error) {
			console.error("[lead-alert] failed", error instanceof Error ? error.name : "Error");
		}
		if (sms) {
			const sendSms = sms.deliver ?? deliverLeadAlertSms;
			try {
				tasks.push(
					Promise.resolve(sendSms(sms.input)).catch((error: unknown) => {
						console.error("[lead-alert] sms failed", error instanceof Error ? error.name : "Error");
					}),
				);
			} catch (error) {
				console.error("[lead-alert] sms failed", error instanceof Error ? error.name : "Error");
			}
		}
		await Promise.allSettled(tasks);
	});
}

/** Email the office only. Never texts the lead. Never throws. Logs no names, phones, or message text. */
export async function deliverLeadAlert(message: LeadAlertMessage): Promise<void> {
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

export function parseLeadAlertSmsRecipients(raw: string | null | undefined): string[] {
	if (!raw) return [];
	return raw
		.split(",")
		.map((part) => part.trim())
		.filter((part) => part.length > 0);
}

/** Short plain-text body for the office phones. Area and budget match the email alert. */
export function buildLeadAlertSmsText(input: LeadAlertInput): string {
	const journey = input.journey || {};
	const label = isShowingRequest(journey) ? "New showing request" : "New lead";
	const name = smsSafe(text(input.lead_name));
	const phone = formatSmsPhone(text(input.lead_phone));
	const area = smsSafe(alertArea(journey));
	const budget = smsSafe(alertBudget(journey));
	return fitSmsText(label, name, phone, area, budget);
}

/** Email-to-SMS for LEAD_ALERT_SMS_TO only. Never texts the lead. Never throws. */
export async function deliverLeadAlertSms(
	input: LeadAlertInput,
	env?: AlertEnv,
	transport?: LeadAlertSmsTransport,
): Promise<void> {
	try {
		if (isLeadAlertSuppressed(input)) return;
		const resolved = env ?? {
			LEAD_ALERT_SMS_TO: process.env.LEAD_ALERT_SMS_TO,
			RESEND_API_KEY: process.env.RESEND_API_KEY,
			RESEND_FROM: process.env.RESEND_FROM,
		};
		const recipients = parseLeadAlertSmsRecipients(resolved.LEAD_ALERT_SMS_TO);
		if (recipients.length === 0) {
			console.error("[lead-alert] sms not configured");
			return;
		}
		const apiKey = resolved.RESEND_API_KEY?.trim();
		if (!apiKey) {
			console.error("[lead-alert] not sent reason=missing_RESEND_API_KEY");
			return;
		}
		const from = resolved.RESEND_FROM?.trim() || DEFAULT_FROM;
		const textBody = buildLeadAlertSmsText(input);
		const send = transport ?? fetch;
		const response = await send("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				from,
				to: recipients,
				subject: SMS_SUBJECT,
				text: textBody,
			}),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			console.error(`[lead-alert] sms provider rejected status=${response.status}`);
			return;
		}
		console.log(`[lead-alert] sms sent count=${recipients.length}`);
	} catch (error) {
		console.error("[lead-alert] sms failed", error instanceof Error ? error.name : "Error");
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

function alertArea(journey: Record<string, unknown>): string {
	const notes = text(journey.notes);
	return text(journey.area) || text(journey.neighborhood) || areaFromNotes(notes) || propertyFromNotes(notes);
}

function alertBudget(journey: Record<string, unknown>): string {
	return text(journey.budget) || budgetFromNotes(text(journey.notes));
}

function smsSafe(value: string): string {
	return value
		.replace(/[\u2010-\u2015\u2212]/g, "-")
		.replace(/[\u201C\u201D]/g, '"')
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/\s+/g, " ")
		.replace(/[^\x20-\x7E]/g, "")
		.trim();
}

function formatSmsPhone(raw: string): string {
	const digits = raw.replace(/\D/g, "");
	const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
	if (national.length === 10) return `${national.slice(0, 3)}-${national.slice(3, 6)}-${national.slice(6)}`;
	const compact = smsSafe(raw);
	return compact.length > 20 ? compact.slice(0, 20).trimEnd() : compact;
}

function smsLine(label: string, name: string, phone: string, area: string, budget: string): string {
	const who = [name, phone].filter(Boolean).join(" ");
	const place = [area, budget].filter(Boolean).join(", ");
	const detail = [who, place].filter(Boolean).join(". ");
	return detail ? `${label}: ${detail}. ${SMS_TAIL}` : `${label}. ${SMS_TAIL}`;
}

function shrinkSmsField(bodyLength: number, value: string): string {
	const over = bodyLength - SMS_MAX;
	if (over <= 0 || !value) return value;
	if (value.length <= over) return "";
	return value.slice(0, value.length - over).trimEnd();
}

function fitSmsText(label: string, name: string, phone: string, area: string, budget: string): string {
	let nextArea = area;
	let nextName = name;
	let nextBudget = budget;
	let body = smsLine(label, nextName, phone, nextArea, nextBudget);
	if (body.length > SMS_MAX) {
		nextArea = shrinkSmsField(body.length, nextArea);
		body = smsLine(label, nextName, phone, nextArea, nextBudget);
	}
	if (body.length > SMS_MAX) {
		nextName = shrinkSmsField(body.length, nextName);
		body = smsLine(label, nextName, phone, nextArea, nextBudget);
	}
	if (body.length > SMS_MAX) {
		nextBudget = shrinkSmsField(body.length, nextBudget);
		body = smsLine(label, nextName, phone, nextArea, nextBudget);
	}
	return body.length > SMS_MAX ? body.slice(0, SMS_MAX) : body;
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
