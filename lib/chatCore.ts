import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { LEAD_ALERT_TO } from "@/lib/leadAlert";
import { isTestTraffic } from "@/lib/testTraffic";

export const MESSAGE_MAX = 2000;
export const CHAT_QUIET_MS = 2 * 60 * 1000;
export const CHAT_PUSH_PREVIEW = 200;
export const NTFY_TIMEOUT_MS = 2500;
const DEFAULT_FROM = "HomeFront <alerts@thehomefront.ai>";
const DEFAULT_NTFY_SERVER = "https://ntfy.sh";
const SMS_SUBJECT = ".";
const ADMIN_PREFIX = "hf-chat-reply:";
const NTFY_TOPIC_RE = /^[-_A-Za-z0-9]{1,64}$/;
const NTFY_TOKEN_RE = /^[A-Za-z0-9._~+/=-]{1,256}$/;

export type ChatEnv = {
	CHAT_INBOX_KEY?: string;
	RESEND_API_KEY?: string;
	RESEND_FROM?: string;
	LEAD_ALERT_SMS_TO?: string;
	NEXT_PUBLIC_APP_URL?: string;
	NTFY_TOPIC?: string;
	NTFY_SERVER?: string;
	NTFY_TOKEN?: string;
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
	userAgent?: string | null;
	host?: string | null;
	origin?: string | null;
	vercelEnv?: string | null;
}): boolean {
	return isTestTraffic({
		hfTest: input.flag,
		pageUrl: input.pageUrl,
		requestUrl: input.requestUrl,
		cookieHeader: input.cookieHeader,
		storedTest: input.stored,
		userAgent: input.userAgent,
		host: input.host,
		origin: input.origin,
		vercelEnv: input.vercelEnv ?? process.env.VERCEL_ENV,
	});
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

export function chatPushTitle(isTest: boolean): string {
	return isTest ? "TEST Website chat" : "Website chat";
}

/** Path only, so a query string cannot add an email or phone to the lock screen. */
export function chatPushPage(pageUrl: string | null): string | null {
	if (!pageUrl) return null;
	try {
		const url = new URL(pageUrl);
		if (url.protocol !== "http:" && url.protocol !== "https:") return null;
		return url.pathname || "/";
	} catch {
		return null;
	}
}

export function chatPushBody(message: string, pageUrl: string | null): string {
	const collapsed = message.replace(/\s+/g, " ").trim();
	const preview =
		collapsed.length > CHAT_PUSH_PREVIEW ? `${collapsed.slice(0, CHAT_PUSH_PREVIEW - 1)}…` : collapsed;
	const page = chatPushPage(pageUrl);
	return page ? `${preview}\n${page}` : preview;
}

type NtfyPlan =
	| { ok: true; url: string; authorization: string | null }
	| { ok: false; reason: "unset" | "bad_topic" | "bad_server" | "bad_token" };

export function planNtfy(env: ChatEnv): NtfyPlan {
	const topic = env.NTFY_TOPIC?.trim() ?? "";
	if (!topic) return { ok: false, reason: "unset" };
	if (!NTFY_TOPIC_RE.test(topic)) return { ok: false, reason: "bad_topic" };
	const server = (env.NTFY_SERVER?.trim() || DEFAULT_NTFY_SERVER).replace(/\/$/, "");
	let url: URL;
	try {
		url = new URL(server);
	} catch {
		return { ok: false, reason: "bad_server" };
	}
	if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password) {
		return { ok: false, reason: "bad_server" };
	}
	const token = env.NTFY_TOKEN?.trim() ?? "";
	let authorization: string | null = null;
	if (token) {
		if (token.length > 256 || !NTFY_TOKEN_RE.test(token)) return { ok: false, reason: "bad_token" };
		authorization = `Bearer ${token}`;
	}
	const prefix = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
	return { ok: true, url: `${url.origin}${prefix}/${topic}`, authorization };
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
	/** Email and SMS stay on the quiet-period backup. Push ignores this and still sends. */
	notifyEmail?: boolean;
	message: string;
	replyLink: string;
	pageUrl: string | null;
	name: string | null;
	contact: string | null;
};

/** Plain-text SMS to LEAD_ALERT_SMS_TO plus the office email. Contact is never added to the SMS or the push. */
export function queueChatAlerts(
	input: ChatAlertInput,
	env: ChatEnv,
	schedule: (task: () => Promise<void>) => void,
	transport?: SmsTransport,
): void {
	const push = planNtfy(env);
	if (!push.ok && push.reason !== "unset") console.warn(`[chat-push] skipped reason=${push.reason}`);
	if (input.isTest) {
		console.log("[chat-alert] suppressed");
		return;
	}
	const emailWanted = input.notifyEmail !== false;
	const canEmail = emailWanted && Boolean(env.RESEND_API_KEY?.trim());
	if (emailWanted && !canEmail) console.error("[chat-alert] not sent reason=missing_RESEND_API_KEY");
	if (!canEmail && !push.ok) return;
	if (canEmail) console.log("[chat-alert] queued");
	if (push.ok) console.log("[chat-push] queued");
	schedule(async () => {
		try {
			await deliverChatAlerts(input, env, transport);
		} catch (error) {
			console.error("[chat-alert] failed", error instanceof Error ? error.name : "Error");
		}
	});
}

export async function deliverChatAlerts(input: ChatAlertInput, env: ChatEnv, transport?: SmsTransport): Promise<void> {
	const send = transport ?? fetch;
	const tasks: Promise<void>[] = [];
	const apiKey = env.RESEND_API_KEY?.trim();
	if (input.isTest) return;
	if (apiKey && input.notifyEmail !== false) {
		const from = env.RESEND_FROM?.trim() || DEFAULT_FROM;
		tasks.push(
			sendOfficeEmail(send, apiKey, from, chatEmailText(input)),
			sendSms(send, apiKey, from, chatAlertText(input.message, input.replyLink), env.LEAD_ALERT_SMS_TO),
		);
	}
	if (planNtfy(env).ok) tasks.push(sendNtfy(send, env, input));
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

async function sendNtfy(send: SmsTransport, env: ChatEnv, input: ChatAlertInput): Promise<void> {
	const push = planNtfy(env);
	if (!push.ok) return;
	const headers: Record<string, string> = {
		Title: chatPushTitle(input.isTest),
		Priority: "high",
		Click: input.replyLink,
		"Content-Type": "text/plain; charset=utf-8",
	};
	if (push.authorization) headers.Authorization = push.authorization;
	try {
		const response = await send(push.url, {
			method: "POST",
			headers,
			body: chatPushBody(input.message, input.pageUrl),
			signal: AbortSignal.timeout(NTFY_TIMEOUT_MS),
		});
		if (response.status === 429) {
			console.warn("[chat-push] quota status=429");
			return;
		}
		if (!response.ok) {
			console.error(`[chat-push] provider rejected status=${response.status}`);
			return;
		}
		console.log("[chat-push] sent");
	} catch (error) {
		console.error("[chat-push] failed", error instanceof Error ? error.name : "Error");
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
