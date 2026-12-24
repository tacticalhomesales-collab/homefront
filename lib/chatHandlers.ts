import { randomUUID } from "node:crypto";
import {
	adminTokenFor,
	attributionFromPageUrl,
	chatIsTest,
	cleanContact,
	cleanMessage,
	cleanName,
	cleanPageUrl,
	isUuid,
	queueChatAlerts,
	replyLinkFor,
	secretMatches,
	shouldAlertVisitorMessage,
	siteOrigin,
	tokenHash,
	tokenMatches,
	newVisitorToken,
	type ChatEnv,
} from "@/lib/chatCore";
import { CHAT_LIMITS, type RateLimiter } from "@/lib/chatRateLimit";
import { conversationFromAttribution, type ChatMessageRow, type ChatStore, type Conversation, type InboxRow } from "@/lib/chatStore";

export type ChatDeps = {
	store: ChatStore;
	now: () => number;
	schedule: (task: () => Promise<void>) => void;
	env: ChatEnv;
	limiter: RateLimiter;
	ip: string;
	requestUrl: string;
	origin: string;
	cookieHeader: string | null;
	userAgent?: string | null;
	host?: string | null;
	transport?: (url: string, init: RequestInit) => Promise<Response>;
};

export function clientIp(req: Request): string {
	const forwarded = req.headers.get("x-forwarded-for");
	const raw = forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "unknown";
	return raw.slice(0, 64) || "unknown";
}

export function chatEnv(env: NodeJS.ProcessEnv = process.env): ChatEnv {
	return {
		CHAT_INBOX_KEY: env.CHAT_INBOX_KEY,
		RESEND_API_KEY: env.RESEND_API_KEY,
		RESEND_FROM: env.RESEND_FROM,
		LEAD_ALERT_SMS_TO: env.LEAD_ALERT_SMS_TO,
		NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
		NTFY_TOPIC: env.NTFY_TOPIC,
		NTFY_SERVER: env.NTFY_SERVER,
		NTFY_TOKEN: env.NTFY_TOKEN,
	};
}

export function depsFromRequest(req: Request, store: ChatStore, limiter: RateLimiter, env: ChatEnv = chatEnv()): ChatDeps {
	return {
		store,
		now: () => Date.now(),
		schedule: (task) => {
			void task();
		},
		env,
		limiter,
		ip: clientIp(req),
		requestUrl: req.url,
		origin: siteOrigin({
			appUrl: env.NEXT_PUBLIC_APP_URL,
			forwardedHost: req.headers.get("x-forwarded-host"),
			host: req.headers.get("host"),
			proto: req.headers.get("x-forwarded-proto"),
		}),
		cookieHeader: req.headers.get("cookie"),
		userAgent: req.headers.get("user-agent"),
		host: req.headers.get("x-forwarded-host") || req.headers.get("host"),
	};
}

function json(status: number, payload: unknown): Response {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

async function readJson(req: Request): Promise<unknown> {
	const advertised = Number(req.headers.get("content-length") || 0);
	if (advertised > 20_000) {
		const error = new Error("too_large");
		throw error;
	}
	const text = await req.text();
	if (text.length > 20_000) throw new Error("too_large");
	if (!text) return {};
	return JSON.parse(text);
}

function unavailable(): Response {
	return json(503, { ok: false, error: "Chat is unavailable right now." });
}

function inboxKey(env: ChatEnv): string | null {
	const key = env.CHAT_INBOX_KEY?.trim();
	return key || null;
}

function publicMessage(message: ChatMessageRow) {
	return { id: message.id, sender: message.sender, body: message.body, created_at: message.created_at };
}

async function authorizedConversation(store: ChatStore, id: string, token: string): Promise<Conversation | null> {
	if (!isUuid(id) || !token) return null;
	const conversation = await store.getConversation(id);
	if (!conversation || !tokenMatches(token, conversation.visitor_token_hash)) return null;
	return conversation;
}

export async function startConversation(req: Request, deps: ChatDeps): Promise<Response> {
	const key = inboxKey(deps.env);
	if (!key) {
		console.error("[chat] missing CHAT_INBOX_KEY");
		return unavailable();
	}
	const now = deps.now();
	if (!deps.limiter.allow(`start:${deps.ip}`, CHAT_LIMITS.start.limit, CHAT_LIMITS.start.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	let body: Record<string, unknown>;
	try {
		const parsed = await readJson(req);
		if (!parsed || typeof parsed !== "object") return json(400, { ok: false, error: "Enter a message." });
		body = parsed as Record<string, unknown>;
	} catch (error) {
		if (error instanceof Error && error.message === "too_large") return json(413, { ok: false, error: "That message is too long." });
		return json(400, { ok: false, error: "Enter a message." });
	}
	const message = cleanMessage(body.body);
	if (!message.ok) return json(400, message);
	const pageUrl = cleanPageUrl(body.pageUrl);
	const isTest = chatIsTest({
		pageUrl,
		requestUrl: deps.requestUrl,
		cookieHeader: deps.cookieHeader,
		flag: body.hf_test,
		userAgent: deps.userAgent,
		host: deps.host,
		origin: deps.origin,
	});
	const visitorToken = newVisitorToken();
	const id = randomUUID();
	const adminToken = adminTokenFor(id, key);
	const createdAt = new Date(now).toISOString();
	const conversation = conversationFromAttribution({
		id,
		now,
		pageUrl,
		attribution: attributionFromPageUrl(pageUrl),
		isTest,
		visitorTokenHash: tokenHash(visitorToken),
		adminTokenHash: tokenHash(adminToken),
		name: null,
		contact: null,
	});
	const row: ChatMessageRow = {
		id: randomUUID(),
		conversation_id: id,
		sender: "visitor",
		body: message.body,
		created_at: createdAt,
	};
	try {
		await deps.store.createConversation(conversation, row);
	} catch (error) {
		console.error("[chat] start failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	queueChatAlerts(
		{
			isTest,
			message: message.body,
			replyLink: replyLinkFor(deps.origin, id, adminToken),
			pageUrl,
			name: null,
			contact: null,
		},
		deps.env,
		deps.schedule,
		deps.transport,
	);
	console.log("[chat] start");
	return json(200, {
		ok: true,
		conversationId: id,
		visitorToken,
		contactSaved: false,
		message: publicMessage(row),
	});
}

export async function postVisitorMessage(req: Request, deps: ChatDeps): Promise<Response> {
	const now = deps.now();
	if (!deps.limiter.allow(`msg:${deps.ip}`, CHAT_LIMITS.messageIp.limit, CHAT_LIMITS.messageIp.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	let body: Record<string, unknown>;
	try {
		const parsed = await readJson(req);
		if (!parsed || typeof parsed !== "object") return json(400, { ok: false, error: "Enter a message." });
		body = parsed as Record<string, unknown>;
	} catch (error) {
		if (error instanceof Error && error.message === "too_large") return json(413, { ok: false, error: "That message is too long." });
		return json(400, { ok: false, error: "Enter a message." });
	}
	const conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
	const token = typeof body.visitorToken === "string" ? body.visitorToken : "";
	if (!deps.limiter.allow(`msgc:${conversationId}`, CHAT_LIMITS.messageConversation.limit, CHAT_LIMITS.messageConversation.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	const message = cleanMessage(body.body);
	if (!message.ok) return json(400, message);
	let conversation: Conversation | null;
	try {
		conversation = await authorizedConversation(deps.store, conversationId, token);
	} catch (error) {
		console.error("[chat] message failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	if (!conversation) return json(401, { ok: false, error: "This chat needs to start again." });
	const isTest = chatIsTest({
		pageUrl: cleanPageUrl(body.pageUrl) || conversation.page_url,
		requestUrl: deps.requestUrl,
		cookieHeader: deps.cookieHeader,
		flag: body.hf_test,
		stored: conversation.is_test,
		userAgent: deps.userAgent,
		host: deps.host,
		origin: deps.origin,
	});
	const previous = conversation.last_message_at;
	const createdAt = new Date(now).toISOString();
	const row: ChatMessageRow = {
		id: randomUUID(),
		conversation_id: conversation.id,
		sender: "visitor",
		body: message.body,
		created_at: createdAt,
	};
	try {
		await deps.store.addMessage(row);
	} catch (error) {
		console.error("[chat] message failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	const key = inboxKey(deps.env);
	if (key) {
		queueChatAlerts(
			{
				isTest,
				notifyEmail: shouldAlertVisitorMessage({ isNew: false, lastMessageAt: previous, now, isTest }),
				message: message.body,
				replyLink: replyLinkFor(deps.origin, conversation.id, adminTokenFor(conversation.id, key)),
				pageUrl: cleanPageUrl(body.pageUrl) || conversation.page_url,
				name: conversation.visitor_name,
				contact: conversation.visitor_contact,
			},
			deps.env,
			deps.schedule,
			deps.transport,
		);
	}
	console.log("[chat] message");
	return json(200, { ok: true, message: publicMessage(row), contactSaved: Boolean(conversation.visitor_contact) });
}

export async function listVisitorMessages(req: Request, deps: ChatDeps): Promise<Response> {
	const url = new URL(req.url);
	const conversationId = url.searchParams.get("conversationId") || "";
	const token = url.searchParams.get("token") || "";
	const since = url.searchParams.get("since");
	if (since && Number.isNaN(Date.parse(since))) return json(400, { ok: false, error: "Check the chat and try again." });
	const now = deps.now();
	if (!deps.limiter.allow(`read:${conversationId || deps.ip}`, CHAT_LIMITS.read.limit, CHAT_LIMITS.read.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	let conversation: Conversation | null;
	try {
		conversation = await authorizedConversation(deps.store, conversationId, token);
	} catch (error) {
		console.error("[chat] read failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	if (!conversation) return json(401, { ok: false, error: "This chat needs to start again." });
	try {
		const messages = await deps.store.listMessages(conversation.id, since);
		return json(200, {
			ok: true,
			contactSaved: Boolean(conversation.visitor_contact),
			messages: messages.map(publicMessage),
		});
	} catch (error) {
		console.error("[chat] read failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
}

export async function saveVisitorContact(req: Request, deps: ChatDeps): Promise<Response> {
	const now = deps.now();
	let body: Record<string, unknown>;
	try {
		const parsed = await readJson(req);
		if (!parsed || typeof parsed !== "object") return json(400, { ok: false, error: "Enter a phone or email." });
		body = parsed as Record<string, unknown>;
	} catch (error) {
		if (error instanceof Error && error.message === "too_large") return json(413, { ok: false, error: "That phone or email is too long." });
		return json(400, { ok: false, error: "Enter a phone or email." });
	}
	const conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
	const token = typeof body.visitorToken === "string" ? body.visitorToken : "";
	if (!deps.limiter.allow(`contact:${conversationId || deps.ip}`, CHAT_LIMITS.contact.limit, CHAT_LIMITS.contact.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	const contact = cleanContact(body.contact);
	if (!contact.ok) return json(400, contact);
	const name = cleanName(body.name);
	let conversation: Conversation | null;
	try {
		conversation = await authorizedConversation(deps.store, conversationId, token);
	} catch (error) {
		console.error("[chat] contact failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	if (!conversation) return json(401, { ok: false, error: "This chat needs to start again." });
	try {
		await deps.store.updateContact(conversation.id, name, contact.contact);
	} catch (error) {
		console.error("[chat] contact failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	console.log("[chat] contact");
	return json(200, { ok: true });
}

async function authorizedAgent(store: ChatStore, id: string, token: string, inboxKeyValue: string): Promise<Conversation | null> {
	if (!isUuid(id) || !token) return null;
	const conversation = await store.getConversation(id);
	if (!conversation) return null;
	const expected = adminTokenFor(id, inboxKeyValue);
	if (!secretMatches(token, expected) || !tokenMatches(token, conversation.admin_token_hash)) return null;
	return conversation;
}

export async function postAgentReply(req: Request, deps: ChatDeps): Promise<Response> {
	const key = inboxKey(deps.env);
	if (!key) return unavailable();
	const now = deps.now();
	let body: Record<string, unknown>;
	try {
		const parsed = await readJson(req);
		if (!parsed || typeof parsed !== "object") return json(400, { ok: false, error: "Enter a reply." });
		body = parsed as Record<string, unknown>;
	} catch (error) {
		if (error instanceof Error && error.message === "too_large") return json(413, { ok: false, error: "That reply is too long." });
		return json(400, { ok: false, error: "Enter a reply." });
	}
	const conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
	const token = typeof body.k === "string" ? body.k : "";
	if (!deps.limiter.allow(`reply:${conversationId || deps.ip}`, CHAT_LIMITS.reply.limit, CHAT_LIMITS.reply.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	const message = cleanMessage(body.body);
	if (!message.ok) return json(400, { ok: false, error: "Enter a reply." });
	let conversation: Conversation | null;
	try {
		conversation = await authorizedAgent(deps.store, conversationId, token, key);
	} catch (error) {
		console.error("[chat] reply failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	if (!conversation) return json(401, { ok: false, error: "This reply link is not valid." });
	const row: ChatMessageRow = {
		id: randomUUID(),
		conversation_id: conversation.id,
		sender: "agent",
		body: message.body,
		created_at: new Date(now).toISOString(),
	};
	try {
		await deps.store.addMessage(row);
	} catch (error) {
		console.error("[chat] reply failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
	console.log("[chat] reply");
	return json(200, { ok: true, message: publicMessage(row) });
}

export type ReplyView = {
	conversation: Conversation;
	messages: ChatMessageRow[];
};

export async function readReply(store: ChatStore, conversationId: string, token: string, inboxKeyValue: string): Promise<ReplyView | null> {
	const conversation = await authorizedAgent(store, conversationId, token, inboxKeyValue);
	if (!conversation) return null;
	const messages = await store.listMessages(conversation.id, null);
	return { conversation, messages };
}

export async function readInbox(store: ChatStore, token: string, inboxKeyValue: string): Promise<InboxRow[] | null> {
	if (!secretMatches(token, inboxKeyValue)) return null;
	return store.listRecent(50);
}

export async function listAgentThread(req: Request, deps: ChatDeps): Promise<Response> {
	const key = inboxKey(deps.env);
	if (!key) return unavailable();
	const url = new URL(req.url);
	const conversationId = url.searchParams.get("conversationId") || "";
	const token = url.searchParams.get("k") || "";
	const since = url.searchParams.get("since");
	if (since && Number.isNaN(Date.parse(since))) return json(400, { ok: false, error: "Check the chat and try again." });
	const now = deps.now();
	if (!deps.limiter.allow(`aread:${conversationId || deps.ip}`, CHAT_LIMITS.read.limit, CHAT_LIMITS.read.windowMs, now)) {
		return json(429, { ok: false, error: "Please wait a moment and try again." });
	}
	try {
		const conversation = await authorizedAgent(deps.store, conversationId, token, key);
		if (!conversation) return json(401, { ok: false, error: "This reply link is not valid." });
		const messages = await deps.store.listMessages(conversation.id, since);
		return json(200, {
			ok: true,
			visitorName: conversation.visitor_name,
			visitorContact: conversation.visitor_contact,
			messages: messages.map(publicMessage),
		});
	} catch (error) {
		console.error("[chat] reply read failed", error instanceof Error ? error.name : "Error");
		return unavailable();
	}
}
