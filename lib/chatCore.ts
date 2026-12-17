import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { LEAD_ALERT_TO } from "@/lib/leadAlert";

export const MESSAGE_MAX = 2000;
export const CHAT_QUIET_MS = 2 * 60 * 1000;
const DEFAULT_FROM = "HomeFront <alerts@thehomefront.ai>";
const SMS_SUBJECT = ".";
const ADMIN_PREFIX = "hf-chat-reply:";

export type ChatEnv = {
	CHAT_INBOX_KEY?: string;
	RESEND_API_KEY?: string;
	RESEND_FROM?: string;
	LEAD_ALERT_SMS_TO?: string;
	NEXT_PUBLIC_APP_URL?: string;
};

export type ChatSender = "visitor" | "agent";

export function newVisitorToken(): string {
	return randomBytes(32).toString("base64url");
}

/** 32-byte reply secret. Rebuilt from the inbox key so a later text can include the same link. Only the hash is stored. */
export function adminTokenFor(conversationId: string, inboxKey: string): string {
	return createHmac("sha256", inboxKey).update(`${ADMIN_PREFIX}${conversationId}`).digest("base64url");
}

export function tokenHash(token: string): string {
	return createHash("sha256").update(token).digest("hex");
}

export function tokenMatches(token: string, hash: string): boolean {
	if (!token || !hash || token.length > 200 || !/^[0-9a-f]{64}$/i.test(hash)) return false;
	const actual = createHash("sha256").update(token).digest();
	const expected = Buffer.from(hash, "hex");
	return timingSafeEqual(actual, expected);
}

export function secretMatches(presented: string, expected: string): boolean {
	if (!presented || !expected) return false;
	const actual = createHash("sha256").update(presented).digest();
	const wanted = createHash("sha256").update(expected).digest();
	return timingSafeEqual(actual, wanted);
}

export function stripHtml(value: string): string {
	return value
		.replace(/<script[\s\S]*?<\/script>/gi, "")
		.replace(/<style[\s\S]*?<\/style>/gi, "")
		.replace(/<[^>]*>/g, "")
		.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
}

export function cleanMessage(raw: unknown): { ok: true; body: string } | { ok: false; error: string } {
	if (typeof raw !== "string") return { ok: false, error: "Enter a message." };
	const body = stripHtml(raw).trim();
	if (!body) return { ok: false, error: "Enter a message." };
	if (body.length > MESSAGE_MAX) return { ok: false, error: "That message is too long." };
	return { ok: true, body };
}

export function cleanName(raw: unknown): string | null {
	if (typeof raw !== "string") return null;
	const name = stripHtml(raw).replace(/\s+/g, " ").trim();
	if (!name) return null;
	return name.slice(0, 80);
}

export function cleanContact(raw: unknown): { ok: true; contact: string } | { ok: false; error: string } {
	if (typeof raw !== "string") return { ok: false, error: "Enter a phone or email." };
	const contact = stripHtml(raw).trim();
	if (!contact) return { ok: false, error: "Enter a phone or email." };
	if (contact.length > 200) return { ok: false, error: "That phone or email is too long." };
	if (contact.includes("@")) {
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return { ok: false, error: "Enter a valid email." };
		return { ok: true, contact };
	}
	const digits = contact.replace(/\D/g, "");
	if (digits.length < 10 || digits.length > 15) return { ok: false, error: "Enter a phone number or email." };
	return { ok: true, contact };
}

export function cleanPageUrl(raw: unknown): string | null {
	if (typeof raw !== "string") return null;
	const value = stripHtml(raw).trim().slice(0, 500);
	if (!/^https?:\/\//i.test(value)) return null;
	return value;
}

const CLICK_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid"] as const;

export type ChatAttribution = Partial<Record<(typeof CLICK_KEYS)[number], string>>;

export function attributionFromPageUrl(pageUrl: string | null): ChatAttribution {
	if (!pageUrl) return {};
	try {
		const url = new URL(pageUrl);
		const attribution: ChatAttribution = {};
		for (const key of CLICK_KEYS) {
			const value = url.searchParams.get(key)?.trim();
			if (value) attribution[key] = value.slice(0, 200);
		}
		return attribution;
	} catch {
		return {};
	}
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

export function cookieHasHfTest(header: string | null | undefined): boolean {
	if (!header) return false;
	return header.split(";").some((part) => {
		const [name, ...rest] = part.trim().split("=");
		return name === "hf_test" && rest.join("=") === "1";
	});
}

export function chatIsTest(input: {
	pageUrl?: string | null;
	requestUrl?: string | null;
	cookieHeader?: string | null;
	flag?: unknown;
	stored?: boolean;
}): boolean {
	if (input.stored) return true;
	if (input.flag === 1 || input.flag === "1" || input.flag === true) return true;
	if (urlHasHfTest(input.pageUrl) || urlHasHfTest(input.requestUrl)) return true;
	return cookieHasHfTest(input.cookieHeader);
}

export function shouldAlertVisitorMessage(input: {
	isNew: boolean;
	lastMessageAt: string | null;
	now: number;
	isTest: boolean;
}): boolean {
	if (input.isTest) return false;
	if (input.isNew || !input.lastMessageAt) return true;
	const then = Date.parse(input.lastMessageAt);
	if (!Number.isFinite(then)) return true;
	return input.now - then > CHAT_QUIET_MS;
}

export function chatAlertText(message: string, replyLink: string): string {
	const preview = message.replace(/\s+/g, " ").trim().slice(0, 80);
	return `Website chat: ${preview} Reply: ${replyLink}`;
}

export function chatEmailText(input: {
	message: string;
	replyLink: string;
	pageUrl: string | null;
	name: string | null;
	contact: string | null;
}): string {
	const lines = [chatAlertText(input.message, input.replyLink)];
	if (input.name) lines.push(`Name: ${input.name}`);
	if (input.contact) lines.push(`Contact: ${input.contact}`);
	if (input.pageUrl) lines.push(`Page: ${input.pageUrl}`);
	return lines.join("\n");
}

export function replyLinkFor(origin: string, conversationId: string, token: string): string {
	const base = origin.replace(/\/$/, "");
	return `${base}/chat/reply/${conversationId}?k=${encodeURIComponent(token)}`;
}

export function siteOrigin(input: {
	appUrl?: string;
	forwardedHost?: string | null;
	host?: string | null;
	proto?: string | null;
}): string {
	const configured = input.appUrl?.trim().replace(/\/$/, "");
	if (configured) return configured;
	const host = input.forwardedHost?.split(",")[0]?.trim() || input.host?.trim();
	if (host) {
		const proto = input.proto?.split(",")[0]?.trim() || "https";
		return `${proto}://${host}`;
	}
	return "https://www.thehomefront.ai";
}

export function parseSmsRecipients(raw: string | null | undefined): string[] {
	if (!raw) return [];
	return raw
		.split(",")
		.map((part) => part.trim())
		.filter((part) => part.length > 0);
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
	return UUID_RE.test(value);
}

type SmsTransport = (url: string, init: RequestInit) => Promise<Response>;

function escapeHtml(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export type ChatAlertInput = {
	isTest: boolean;
	message: string;
	replyLink: string;
	pageUrl: string | null;
	name: string | null;
	contact: string | null;
};

/** Plain-text SMS to LEAD_ALERT_SMS_TO plus the office email. Contact is never added to the SMS. */
export function queueChatAlerts(
	input: ChatAlertInput,
	env: ChatEnv,
	schedule: (task: () => Promise<void>) => void,
	transport?: SmsTransport,
): void {
	if (input.isTest) {
		console.log("[chat-alert] suppressed");
		return;
	}
	if (!env.RESEND_API_KEY?.trim()) {
		console.error("[chat-alert] not sent reason=missing_RESEND_API_KEY");
		return;
	}
	console.log("[chat-alert] queued");
	schedule(async () => {
		try {
			await deliverChatAlerts(input, env, transport);
		} catch (error) {
			console.error("[chat-alert] failed", error instanceof Error ? error.name : "Error");
		}
	});
}

export async function deliverChatAlerts(input: ChatAlertInput, env: ChatEnv, transport?: SmsTransport): Promise<void> {
	const apiKey = env.RESEND_API_KEY?.trim();
	if (!apiKey || input.isTest) return;
	const from = env.RESEND_FROM?.trim() || DEFAULT_FROM;
	const send = transport ?? fetch;
	const smsText = chatAlertText(input.message, input.replyLink);
	const emailText = chatEmailText(input);
	const tasks: Promise<void>[] = [
		sendOfficeEmail(send, apiKey, from, emailText),
		sendSms(send, apiKey, from, smsText, env.LEAD_ALERT_SMS_TO),
	];
	await Promise.allSettled(tasks);
}

async function sendOfficeEmail(send: SmsTransport, apiKey: string, from: string, text: string): Promise<void> {
	try {
		const response = await send("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				from,
				to: [LEAD_ALERT_TO],
				subject: "Website chat",
				text,
				html: `<div>${escapeHtml(text).replace(/\n/g, "<br>")}</div>`,
			}),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			console.error(`[chat-alert] provider rejected status=${response.status}`);
			return;
		}
		console.log("[chat-alert] sent");
	} catch (error) {
		console.error("[chat-alert] failed", error instanceof Error ? error.name : "Error");
	}
}

async function sendSms(send: SmsTransport, apiKey: string, from: string, text: string, rawRecipients: string | undefined): Promise<void> {
	try {
		const recipients = parseSmsRecipients(rawRecipients);
		if (recipients.length === 0) {
			console.error("[chat-alert] sms not configured");
			return;
		}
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
				text,
			}),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			console.error(`[chat-alert] sms provider rejected status=${response.status}`);
			return;
		}
		console.log(`[chat-alert] sms sent count=${recipients.length}`);
	} catch (error) {
		console.error("[chat-alert] sms failed", error instanceof Error ? error.name : "Error");
	}
}
