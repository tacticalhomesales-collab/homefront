import { planNtfy, type ChatEnv } from "@/lib/chatCore";
import { LEAD_ALERT_TO } from "@/lib/leadAlert";
import { homeValueAddressKey, pagePathFromUrl, type HomeValueAttribution } from "@/lib/homeValue";
import { alertsAllowedInThisEnv, isTestTraffic } from "@/lib/testTraffic";

export const ESTIMATE_FAILED_ALERT_TO = LEAD_ALERT_TO;
const DEFAULT_FROM = "HomeFront <alerts@thehomefront.ai>";
const FIELD_CAP = 200;
const DEDUPE_MS = 30 * 60 * 1000;

export type EstimateFailReason = "no match" | "API error" | "rate limit";

export type EstimateFailedAlertInput = {
	addressTyped: string;
	matchedAddress?: string | null;
	reason: EstimateFailReason;
	leadCreated: boolean;
	leadId?: string | null;
	sessionId?: string | null;
	device?: string | null;
	pageUrl?: string | null;
	utmSource?: string | null;
	hfTest?: boolean;
	userAgent?: string | null;
	vercelEnv?: string | null;
	now?: number;
};

export type EstimateFailedAlertMessage = {
	to: string;
	subject: string;
	text: string;
	html: string;
};

const sentAlerts = new Map<string, number>();

export function resetEstimateFailedAlertCache(): void {
	sentAlerts.clear();
}

export function estimateFailedDedupeKey(sessionId: string | null | undefined, address: string, leadId?: string | null): string {
	const session = (sessionId || "nosession").trim().toLowerCase();
	const lead = (leadId || "").trim();
	return `${session}|${homeValueAddressKey(address)}|${lead}`;
}

export function claimEstimateFailedAlert(sessionId: string | null | undefined, address: string, leadId?: string | null, now = Date.now()): boolean {
	const key = estimateFailedDedupeKey(sessionId, address, leadId);
	const prior = sentAlerts.get(key);
	if (prior && now - prior < DEDUPE_MS) return false;
	sentAlerts.set(key, now);
	return true;
}

export function isEstimateAlertBot(userAgent: string | null | undefined): boolean {
	const ua = (userAgent || "").trim();
	if (!ua) return false;
	return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|headless|phantom|wget|curl\/|python-requests|scrapy/i.test(ua);
}

export function estimateAlertDevice(userAgent: string | null | undefined): string {
	const ua = userAgent || "";
	if (/Mobi|iPhone|iPod|Android.+Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return "mobile";
	if (ua.trim()) return "desktop";
	return "unknown";
}

export function formatEstimateAlertTime(value: number | Date = Date.now()): string {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
	}).formatToParts(date);
	const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value || "";
	return `${pick("month")} ${pick("day")}, ${pick("hour")}:${pick("minute")} ${pick("dayPeriod")} PT`;
}

export function shouldSendEstimateFailedAlert(input: EstimateFailedAlertInput): boolean {
	if (input.hfTest) return false;
	if (isEstimateAlertBot(input.userAgent)) return false;
	if (input.vercelEnv !== "production") return false;
	if (
		isTestTraffic({
			hfTest: input.hfTest,
			pageUrl: input.pageUrl,
			userAgent: input.userAgent,
			vercelEnv: input.vercelEnv,
			address: input.addressTyped || input.matchedAddress,
		})
	) {
		return false;
	}
	return true;
}

export function buildEstimateFailedAlertMessage(input: EstimateFailedAlertInput): EstimateFailedAlertMessage {
	const address = clip(input.addressTyped);
	const matched = clip(input.matchedAddress || "") || "—";
	const lead = input.leadCreated ? `yes${input.leadId ? ` (${clip(input.leadId)})` : ""}` : "no";
	const page = pagePathFromUrl(input.pageUrl || null);
	const lines = [
		`Address typed: ${address}`,
		`Matched address: ${matched}`,
		`Reason: ${input.reason}`,
		`Leads row created: ${lead}`,
		`Lead id: ${input.leadId ? clip(input.leadId) : "—"}`,
		`Session id: ${input.sessionId ? clip(input.sessionId) : "—"}`,
		`Device: ${clip(input.device || "unknown")}`,
		`Page: ${clip(page)}`,
		`UTM source: ${clip(input.utmSource || "") || "—"}`,
		`Time: ${formatEstimateAlertTime(input.now ?? Date.now())}`,
	];
	const text = lines.join("\n");
	return {
		to: ESTIMATE_FAILED_ALERT_TO,
		subject: `Estimate failed: ${address}`,
		text,
		html: estimateFailedAlertHtml(lines, address),
	};
}

export function planEstimateFailedAlert(
	input: EstimateFailedAlertInput,
): { send: false; reason: string } | { send: true; message: EstimateFailedAlertMessage } {
	if (!shouldSendEstimateFailedAlert(input)) {
		if (input.hfTest) return { send: false, reason: "hf_test" };
		if (isEstimateAlertBot(input.userAgent)) return { send: false, reason: "bot" };
		return { send: false, reason: "not_production" };
	}
	return { send: true, message: buildEstimateFailedAlertMessage(input) };
}

export async function deliverEstimateFailedAlert(
	message: EstimateFailedAlertMessage,
	env: ChatEnv & { RESEND_API_KEY?: string; RESEND_FROM?: string; VERCEL_ENV?: string } = {
		NTFY_TOPIC: process.env.NTFY_TOPIC,
		NTFY_SERVER: process.env.NTFY_SERVER,
		NTFY_TOKEN: process.env.NTFY_TOKEN,
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		RESEND_FROM: process.env.RESEND_FROM,
		VERCEL_ENV: process.env.VERCEL_ENV,
	},
	send: typeof fetch = fetch,
): Promise<void> {
	const tasks: Promise<void>[] = [];
	if (!alertsAllowedInThisEnv(env.VERCEL_ENV) || env.VERCEL_ENV !== "production") {
		console.log("[estimate-failed] suppressed");
		return;
	}
	if (env.VERCEL_ENV === "production") {
		const push = planNtfy(env);
		if (push.ok) {
			const headers: Record<string, string> = {
				Title: message.subject,
				Priority: "high",
				"Content-Type": "text/plain; charset=utf-8",
			};
			if (push.authorization) headers.Authorization = push.authorization;
			tasks.push(
				send(push.url, {
					method: "POST",
					headers,
					body: message.text,
					signal: AbortSignal.timeout(2500),
				}).then((response) => {
					if (!response.ok) console.error(`[estimate-failed] ntfy status=${response.status}`);
				}),
			);
		} else if (push.reason !== "unset") {
			console.warn(`[estimate-failed] ntfy skipped reason=${push.reason}`);
		}
	}
	const apiKey = env.RESEND_API_KEY?.trim();
	if (apiKey) {
		tasks.push(
			send("https://api.resend.com/emails", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					from: env.RESEND_FROM?.trim() || DEFAULT_FROM,
					to: [message.to],
					subject: message.subject,
					text: message.text,
					html: message.html,
				}),
				signal: AbortSignal.timeout(8000),
			}).then((response) => {
				if (!response.ok) console.error(`[estimate-failed] email status=${response.status}`);
				else console.log("[estimate-failed] sent");
			}),
		);
	} else {
		console.error("[estimate-failed] not sent reason=missing_RESEND_API_KEY");
	}
	await Promise.allSettled(tasks);
}

export function scheduleEstimateFailedAlert(
	message: EstimateFailedAlertMessage,
	schedule: (task: () => Promise<void>) => void,
	deliver: (message: EstimateFailedAlertMessage) => Promise<void> = deliverEstimateFailedAlert,
): void {
	console.log("[estimate-failed] queued");
	schedule(async () => {
		try {
			await deliver(message);
		} catch (error) {
			console.error("[estimate-failed] failed", error instanceof Error ? error.name : "Error");
		}
	});
}

export function attributionUtmSource(attribution: HomeValueAttribution): string | null {
	return attribution.utm_source;
}

function estimateFailedAlertHtml(lines: string[], address: string): string {
	const rows = lines
		.map((line) => {
			const split = line.indexOf(": ");
			const label = split >= 0 ? line.slice(0, split) : line;
			const value = split >= 0 ? line.slice(split + 2) : "";
			return `<tr><td style="padding:8px 0;border-bottom:1px solid #2b4568;color:#94b8db;font-size:12px;width:42%;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:8px 0;border-bottom:1px solid #2b4568;color:#ffffff;font-size:13px;font-weight:700;vertical-align:top;">${escapeHtml(value)}</td></tr>`;
		})
		.join("");
	return `<div style="margin:0;padding:16px;background:#101c2e;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:358px;margin:0 auto;border:1px solid #2b4568;border-radius:16px;background:#172840;padding:16px;"><p style="margin:0 0 6px;color:#38bdf8;font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">Estimate failed</p><p style="margin:0 0 12px;color:#fbbf24;font-size:16px;font-weight:800;line-height:1.3;">${escapeHtml(address)}</p><table style="width:100%;border-collapse:collapse;">${rows}</table></div></div>`;
}

function clip(value: string): string {
	const oneLine = value.replace(/[\r\n]+/g, " ").trim();
	return oneLine.length > FIELD_CAP ? oneLine.slice(0, FIELD_CAP) : oneLine;
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}
