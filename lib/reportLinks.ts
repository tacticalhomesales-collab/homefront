import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { LEAD_ALERT_TO } from "@/lib/leadAlert";
import { planNtfy, type ChatEnv } from "@/lib/chatCore";
import { alertsAllowedInThisEnv, isSilentKnollTestAddress } from "@/lib/testTraffic";

export const REPORT_TOKEN_BYTES = 32;
export const REPORT_PDF_MAX_BYTES = 25 * 1024 * 1024;
export const REPORT_ALERT_THROTTLE_MS = 30 * 60 * 1000;
export const REPORT_BUCKET = "cma-reports";
export const REPORT_ALERT_TO = LEAD_ALERT_TO;
export const REPORT_ALERT_FROM = "HomeFront <alerts@thehomefront.ai>";
export const REPORT_PUBLIC_ORIGIN = "https://www.thehomefront.ai";
export const REPORT_PHONE_DISPLAY = "442-436-8161";
export const REPORT_PHONE_TEL = "tel:+14424368161";
export const REPORT_PHONE_SMS = "sms:+14424368161";
export const REPORT_EXPIRED_MESSAGE = "This link has expired. Call or text 442-436-8161.";
export const REPORT_PREPARED_BY =
	"Prepared by Kienan Wubs, HomeFront Realty Group · Brokered by Stemmerman Realty Group · CA DRE #02044387 · Brokerage DRE #02160224";

const TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BOT_UA_RE =
	/bot|crawler|preview|scanner|spider|slurp|googleimageproxy|outlook|safelinks|safe links|mimecast|proofpoint|headless|phantom|wget|curl\/|python-requests|go-http-client|facebookexternalhit|bingpreview|yahoomailproxy|barracuda|fireeye|urldefense|skypeuripreview|slackbot|twitterbot|linkedinbot|embedly|quora link|pinterest|vkshare|whatsapp|telegrambot|discordbot|applebot|duckduckbot|baiduspider|yandex|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|amazonbot/i;

export type ReportViewSource = "page_get" | "beacon";

export type ReportLinkRow = {
	id: string;
	token: string;
	lead_id: string | null;
	lead_name: string;
	property_address: string;
	lead_email: string | null;
	storage_path: string;
	created_at: string;
	created_by: string;
	revoked_at: string | null;
	first_viewed_at: string | null;
	view_count: number;
	last_alerted_at: string | null;
};

export type ReportViewRow = {
	id: string;
	report_link_id: string;
	viewed_at: string;
	ip: string | null;
	user_agent: string | null;
	referrer: string | null;
	is_bot: boolean;
	is_test: boolean;
	source: ReportViewSource;
};

export function newReportToken(): string {
	return randomBytes(REPORT_TOKEN_BYTES).toString("base64url");
}

export function isReportToken(value: string): boolean {
	return TOKEN_RE.test(value);
}

export function isReportId(value: string): boolean {
	return UUID_RE.test(value);
}

export function reportKeyMatches(presented: string, expected: string): boolean {
	if (!presented || !expected) return false;
	const actual = createHash("sha256").update(presented).digest();
	const wanted = createHash("sha256").update(expected).digest();
	return timingSafeEqual(actual, wanted);
}

export function authorizeReportUpload(headerValue: string | null, envKey: string | undefined): boolean {
	const expected = envKey?.trim() ?? "";
	const presented = headerValue?.trim() ?? "";
	if (!expected || !presented) return false;
	return reportKeyMatches(presented, expected);
}

export function isPdfMagic(bytes: Uint8Array): boolean {
	return bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

export function validateReportPdf(input: {
	bytes: Uint8Array;
	size: number;
	filename?: string | null;
	mimeType?: string | null;
}): { ok: true } | { ok: false; error: string } {
	if (!Number.isFinite(input.size) || input.size <= 0) return { ok: false, error: "A PDF file is required." };
	if (input.size > REPORT_PDF_MAX_BYTES) return { ok: false, error: "PDF must be 25 MB or smaller." };
	if (!isPdfMagic(input.bytes)) return { ok: false, error: "File must be a PDF." };
	const mime = (input.mimeType || "").toLowerCase();
	if (mime && mime !== "application/pdf" && mime !== "application/x-pdf" && mime !== "application/octet-stream") {
		return { ok: false, error: "File must be a PDF." };
	}
	const name = (input.filename || "").toLowerCase();
	if (name && !name.endsWith(".pdf")) return { ok: false, error: "File must be a PDF." };
	return { ok: true };
}

export function cleanReportText(value: unknown, max: number): string {
	if (typeof value !== "string") return "";
	return value.replace(/[\u0000-\u001F]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanOptionalEmail(value: unknown): string | null {
	const email = cleanReportText(value, 120).toLowerCase();
	if (!email) return null;
	return EMAIL_RE.test(email) ? email : null;
}

export function cleanOptionalLeadId(value: unknown): string | null {
	const id = cleanReportText(value, 80);
	if (!id) return null;
	return UUID_RE.test(id) ? id : null;
}

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
	const ua = (userAgent || "").trim();
	if (!ua) return true;
	return BOT_UA_RE.test(ua);
}

export function isHfTestValue(value: unknown): boolean {
	return value === 1 || value === "1" || value === true;
}

export function urlHasHfTest(value: string | null | undefined): boolean {
	if (!value) return false;
	try {
		const url = value.includes("://") ? new URL(value) : new URL(value, "https://local.invalid");
		return url.searchParams.get("hf_test") === "1";
	} catch {
		return /(?:^|[?&])hf_test=1(?:&|$)/.test(value);
	}
}

export function splitReportAddress(address: string): { street: string; locality: string } {
	const comma = address.indexOf(",");
	if (comma < 0) return { street: address.trim(), locality: "" };
	return {
		street: address.slice(0, comma).trim(),
		locality: address.slice(comma + 1).trim(),
	};
}

export function isPrivateReportPath(pathname: string): boolean {
	const path = (pathname.split("?")[0] || "").split("#")[0] || "";
	return (
		path === "/report" ||
		path.startsWith("/report/") ||
		path === "/r" ||
		path.startsWith("/r/") ||
		path === "/market-analysis" ||
		path.startsWith("/market-analysis/") ||
		/^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path)
	);
}

export function isCountedReportView(input: { source: ReportViewSource; isBot: boolean; isTest: boolean }): boolean {
	return input.source === "beacon" && !input.isBot && !input.isTest;
}

export function shouldSendReportAlert(input: {
	counted: boolean;
	lastAlertedAt: string | null;
	nowMs?: number;
}): boolean {
	if (!input.counted) return false;
	if (!input.lastAlertedAt) return true;
	const last = Date.parse(input.lastAlertedAt);
	if (!Number.isFinite(last)) return true;
	return (input.nowMs ?? Date.now()) - last >= REPORT_ALERT_THROTTLE_MS;
}

export function deviceFromUserAgent(userAgent: string | null | undefined): string {
	const ua = userAgent || "";
	if (/iPhone/i.test(ua)) return "iPhone";
	if (/iPad/i.test(ua)) return "iPad";
	if (/Android/i.test(ua) && /Mobile/i.test(ua)) return "Android phone";
	if (/Android/i.test(ua)) return "Android tablet";
	if (/Windows/i.test(ua)) return "Windows";
	if (/Mac OS X|Macintosh/i.test(ua)) return "Mac";
	if (/Linux/i.test(ua)) return "Linux";
	return "Unknown device";
}

export function formatReportAlertTime(date: Date = new Date()): string {
	return new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		weekday: "short",
		month: "short",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
		timeZoneName: "short",
	}).format(date);
}

export function reportAlertSubject(leadName: string, propertyAddress: string): string {
	return `Report opened: ${leadName} – ${propertyAddress}`;
}

export function reportAlertBody(input: {
	leadName: string;
	propertyAddress: string;
	leadEmail: string | null;
	viewedAt: Date;
	viewNumber: number;
	userAgent: string | null;
}): string {
	return [
		`Who: ${input.leadName}`,
		`Address: ${input.propertyAddress}`,
		`Time: ${formatReportAlertTime(input.viewedAt)}`,
		`View number: ${input.viewNumber}`,
		`Device: ${deviceFromUserAgent(input.userAgent)}`,
		`Lead email: ${input.leadEmail || "(none)"}`,
	].join("\n");
}

export function reportPageUrl(token: string, origin = REPORT_PUBLIC_ORIGIN): string {
	return `${origin.replace(/\/$/, "")}/report/${token}`;
}

export function requestOrigin(request: Request): string {
	const url = new URL(request.url);
	const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
	if (host === "www.thehomefront.ai" || host === "thehomefront.ai") return REPORT_PUBLIC_ORIGIN;
	const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "") || "https";
	return `${proto}://${host}`;
}

export function clientIp(request: Request): string | null {
	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		const first = forwarded.split(",")[0]?.trim();
		if (first) return first.slice(0, 80);
	}
	const real = request.headers.get("x-real-ip")?.trim();
	return real ? real.slice(0, 80) : null;
}

export function clipHeader(value: string | null, max: number): string | null {
	if (!value) return null;
	const trimmed = value.trim();
	return trimmed ? trimmed.slice(0, max) : null;
}

export type ReportAlertEnv = ChatEnv & {
	RESEND_API_KEY?: string;
	RESEND_FROM?: string;
};

export async function deliverReportAlert(
	input: {
		leadName: string;
		propertyAddress: string;
		leadEmail: string | null;
		viewedAt: Date;
		viewNumber: number;
		userAgent: string | null;
	},
	env: ReportAlertEnv = {
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		RESEND_FROM: process.env.RESEND_FROM,
		NTFY_TOPIC: process.env.NTFY_TOPIC,
		NTFY_SERVER: process.env.NTFY_SERVER,
		NTFY_TOKEN: process.env.NTFY_TOKEN,
	},
	send: typeof fetch = fetch,
): Promise<void> {
	if (!alertsAllowedInThisEnv() || isSilentKnollTestAddress(input.propertyAddress)) {
		console.log("[report-alert] suppressed");
		return;
	}
	const subject = reportAlertSubject(input.leadName, input.propertyAddress);
	const text = reportAlertBody(input);
	const apiKey = env.RESEND_API_KEY?.trim();
	const tasks: Promise<void>[] = [];
	if (apiKey) {
		tasks.push(
			send("https://api.resend.com/emails", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					from: env.RESEND_FROM?.trim() || REPORT_ALERT_FROM,
					to: [REPORT_ALERT_TO],
					subject,
					text,
					html: `<div>${escapeHtml(text).replace(/\n/g, "<br>")}</div>`,
				}),
				signal: AbortSignal.timeout(8000),
			}).then((response) => {
				if (!response.ok) console.error(`[report-alert] provider rejected status=${response.status}`);
				else console.log("[report-alert] sent");
			}),
		);
	} else {
		console.error("[report-alert] not sent reason=missing_RESEND_API_KEY");
	}
	const push = planNtfy(env);
	if (push.ok) {
		const headers: Record<string, string> = {
			Title: "Report opened",
			Priority: "high",
			"Content-Type": "text/plain; charset=utf-8",
		};
		if (push.authorization) headers.Authorization = push.authorization;
		tasks.push(
			send(push.url, {
				method: "POST",
				headers,
				body: text,
				signal: AbortSignal.timeout(2500),
			}).then((response) => {
				if (!response.ok) console.error(`[report-push] provider rejected status=${response.status}`);
				else console.log("[report-push] sent");
			}),
		);
	} else if (push.reason !== "unset") {
		console.warn(`[report-push] skipped reason=${push.reason}`);
	}
	await Promise.allSettled(tasks);
}

function escapeHtml(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
