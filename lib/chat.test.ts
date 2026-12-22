import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planChatStartedEvents } from "./chatAnalytics";
import { contactActions } from "./chatContact";
import {
	CHAT_PUSH_PREVIEW,
	CHAT_QUIET_MS,
	NTFY_TIMEOUT_MS,
	adminTokenFor,
	chatAlertText,
	chatIsTest,
	chatPushBody,
	chatPushTitle,
	cleanMessage,
	newVisitorToken,
	planNtfy,
	stripHtml,
	tokenHash,
	tokenMatches,
} from "./chatCore";
import { LEAD_ALERT_TO } from "./leadAlert";
import {
	listVisitorMessages,
	postAgentReply,
	postVisitorMessage,
	saveVisitorContact,
	startConversation,
	type ChatDeps,
} from "./chatHandlers";
import {
	CONTACT_PROMPT_WAIT_MS,
	initialPromptState,
	onAgentReply,
	onCloseTap,
	onContactSaved,
	onNoThanks,
	onTimeout,
	requestClose,
	unansweredVisitorMessage,
} from "./chatPrompt";
import { createRateLimiter } from "./chatRateLimit";
import { createMemoryChatStore } from "./chatStore";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sql = readFileSync(path.join(root, "supabase/migrations/20261217120000_create_chat.sql"), "utf8");
assert.match(sql, /create table public\.chat_conversations/i);
assert.match(sql, /create table public\.chat_messages/i);
assert.match(sql, /visitor_token_hash/);
assert.match(sql, /admin_token_hash/);
assert.match(sql, /sender in \('visitor', 'agent'\)/);
assert.match(sql, /char_length\(body\) between 1 and 2000/);
assert.match(sql, /enable row level security/i);
assert.match(sql, /force row level security/i);
assert.equal(sql.includes("create policy"), false);
assert.equal(/alter table public\."Leads"/i.test(sql), false);
assert.equal(/alter table public\.site_events/i.test(sql), false);

assert.deepEqual(planChatStartedEvents(), []);
assert.equal(Buffer.from(newVisitorToken(), "base64url").length, 32);
const admin = adminTokenFor("11111111-1111-4111-8111-111111111111", "inbox-secret-value");
assert.equal(Buffer.from(admin, "base64url").length, 32);
assert.equal(tokenMatches(admin, tokenHash(admin)), true);
assert.equal(tokenMatches("other", tokenHash(admin)), false);

assert.equal(stripHtml("<b>Hi</b> <script>alert(1)</script> there"), "Hi  there");
assert.equal(cleanMessage("  <i>TEST hello</i>  ").ok && cleanMessage("  <i>TEST hello</i>  ").ok, true);
const cleaned = cleanMessage("<i>TEST hello</i>");
assert.equal(cleaned.ok && cleaned.body, "TEST hello");
assert.equal(cleanMessage("x".repeat(2001)).ok, false);
assert.equal(cleanMessage("   ").ok, false);

assert.equal(chatIsTest({ pageUrl: "https://www.thehomefront.ai/?hf_test=1" }), true);
assert.equal(chatIsTest({ cookieHeader: "a=b; hf_test=1" }), true);
assert.equal(chatIsTest({ flag: "1" }), true);
assert.equal(chatIsTest({ pageUrl: "https://www.thehomefront.ai/" }), false);
assert.equal(chatPushTitle(false), "Website chat");
assert.equal(chatPushTitle(true), "TEST Website chat");
assert.equal(NTFY_TIMEOUT_MS <= 4000 && NTFY_TIMEOUT_MS >= 1000, true);
const longPush = chatPushBody("a".repeat(CHAT_PUSH_PREVIEW + 40), "https://www.thehomefront.ai/buying?email=ada@example.com&phone=5550100199");
assert.equal(longPush, `${"a".repeat(CHAT_PUSH_PREVIEW - 1)}…\n/buying`);
assert.equal(longPush.includes("ada@example.com"), false);
assert.equal(longPush.includes("555"), false);
assert.equal(chatPushBody("Hello", null), "Hello");
const planned = planNtfy({ NTFY_TOPIC: "hfchattesttopic01", NTFY_TOKEN: "tk_testtokenvalue" });
assert.equal(planned.ok, true);
if (!planned.ok) throw new Error("ntfy plan");
assert.equal(planned.url, "https://ntfy.sh/hfchattesttopic01");
assert.equal(planned.authorization, "Bearer tk_testtokenvalue");
const unsetPush = planNtfy({});
assert.equal(unsetPush.ok, false);
if (unsetPush.ok) throw new Error("unset");
assert.equal(unsetPush.reason, "unset");
const injected = planNtfy({ NTFY_TOPIC: "hfchattesttopic01", NTFY_TOKEN: "tk_bad\r\nX: 1" });
assert.equal(injected.ok, false);
if (injected.ok) throw new Error("injected");
assert.equal(injected.reason, "bad_token");
assert.equal(contactActions("555-010-0199").tel, "tel:+15550100199");
assert.equal(contactActions("555-010-0199").sms, "sms:+15550100199");
assert.equal(contactActions("ada@example.com").mail, "mailto:ada@example.com");

const blank = initialPromptState();
assert.equal(onTimeout(blank, { messageId: "m1", elapsedMs: CONTACT_PROMPT_WAIT_MS - 1 }).visibleReason, null);
const timed = onTimeout(blank, { messageId: "m1", elapsedMs: CONTACT_PROMPT_WAIT_MS });
assert.equal(timed.visibleReason, "timeout");
assert.equal(timed.shows, 1);
assert.equal(onTimeout(timed, { messageId: "m1", elapsedMs: CONTACT_PROMPT_WAIT_MS + 10 }).shows, 1);
assert.equal(unansweredVisitorMessage([{ id: "m1", sender: "visitor", created_at: "a" }, { id: "a1", sender: "agent", created_at: "b" }]), null);
assert.equal(unansweredVisitorMessage([{ id: "m1", sender: "visitor", created_at: "a" }])?.id, "m1");
const answered = onAgentReply(timed);
assert.equal(answered.visibleReason, null);
assert.equal(answered.shows, 1);

const firstClose = onCloseTap(blank, true);
assert.equal(firstClose.close, false);
assert.equal(firstClose.state.visibleReason, "close");
assert.equal(firstClose.state.shows, 1);
const dismissed = onNoThanks(firstClose.state);
assert.equal(dismissed.visibleReason, null);
const secondClose = onCloseTap(dismissed, true);
assert.equal(secondClose.close, true);
assert.equal(onCloseTap(blank, false).close, true);
assert.equal(onCloseTap(onContactSaved(blank), true).close, true);
const doubleTap = requestClose(firstClose.state, true, 100);
assert.equal(doubleTap.close, false);
assert.equal(requestClose(firstClose.state, true, 500).close, true);

const twice = onTimeout(onNoThanks(timed), { messageId: "m2", elapsedMs: CONTACT_PROMPT_WAIT_MS });
assert.equal(twice.shows, 2);
assert.equal(onTimeout(onNoThanks(twice), { messageId: "m3", elapsedMs: CONTACT_PROMPT_WAIT_MS }).shows, 2);
assert.equal(onCloseTap(onNoThanks(twice), true).close, true);

function captureConsole() {
	const logs: string[] = [];
	const errors: string[] = [];
	const warnings: string[] = [];
	const originalLog = console.log;
	const originalError = console.error;
	const originalWarn = console.warn;
	const line = (args: unknown[]) => args.map((arg) => (typeof arg === "string" ? arg : String(arg))).join(" ");
	console.log = (...args: unknown[]) => {
		logs.push(line(args));
	};
	console.error = (...args: unknown[]) => {
		errors.push(line(args));
	};
	console.warn = (...args: unknown[]) => {
		warnings.push(line(args));
	};
	return {
		logs,
		errors,
		warnings,
		restore() {
			console.log = originalLog;
			console.error = originalError;
			console.warn = originalWarn;
		},
	};
}

const env = {
	CHAT_INBOX_KEY: "inbox-secret-value",
	RESEND_API_KEY: "re_example",
	RESEND_FROM: "HomeFront <alerts@example.test>",
	LEAD_ALERT_SMS_TO: " one@example.test, , two@example.test ",
	NEXT_PUBLIC_APP_URL: "https://www.thehomefront.ai",
};

function harness(envOverride?: Partial<typeof env> & { NTFY_TOPIC?: string; NTFY_SERVER?: string; NTFY_TOKEN?: string }) {
	const store = createMemoryChatStore();
	const tasks: Array<() => Promise<void>> = [];
	const payloads: Array<Record<string, unknown>> = [];
	let now = 1_700_000_000_000;
	const deps: ChatDeps = {
		store,
		now: () => now,
		schedule: (task) => {
			tasks.push(task);
		},
		env: { ...env, ...envOverride },
		limiter: createRateLimiter(),
		ip: "203.0.113.8",
		requestUrl: "https://www.thehomefront.ai/api/chat",
		origin: "https://www.thehomefront.ai",
		cookieHeader: null,
		transport: async (_url, init) => {
			payloads.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
			return new Response(null, { status: 200 });
		},
	};
	return {
		store,
		deps,
		tasks,
		payloads,
		now() {
			return now;
		},
		setNow(value: number) {
			now = value;
		},
	};
}

type RecordedCall = { url: string; headers: Headers; body: string; signal: AbortSignal | null };

function recordTransport(statusFor: (url: string) => number, failNtfy = false) {
	const calls: RecordedCall[] = [];
	const transport = async (url: string, init: RequestInit) => {
		calls.push({
			url,
			headers: new Headers(init.headers),
			body: String(init.body ?? ""),
			signal: init.signal ?? null,
		});
		if (failNtfy && url.includes("ntfy")) throw new Error("network");
		return new Response("ok", { status: statusFor(url) });
	};
	return { calls, transport };
}

async function pushAlerts() {
	const topic = "hfchattesttopic01";
	const ntfyToken = "tk_testtokenvalue";
	const phone = "555-010-0199";
	const box = harness({ NTFY_TOPIC: topic, NTFY_SERVER: "https://ntfy.example.test/", NTFY_TOKEN: ntfyToken });
	const recorded = recordTransport(() => 200);
	box.deps.transport = recorded.transport;
	const quiet = captureConsole();
	try {
		const started = await startConversation(
			request({
				body: "Hello from the website",
				pageUrl: "https://www.thehomefront.ai/real-estate/fallbrook?email=ada@example.com&phone=5550100199",
			}),
			box.deps,
		);
		assert.equal(started.status, 200);
		const first = (await started.json()) as { conversationId: string; visitorToken: string };
		assert.equal(JSON.stringify(first).includes(ntfyToken), false);
		assert.equal(box.tasks.length, 1);
		await box.tasks[0]();
		const push = recorded.calls.find((call) => call.url.includes("ntfy"));
		const resend = recorded.calls.filter((call) => call.url.includes("api.resend.com"));
		assert.ok(push);
		assert.equal(resend.length, 2);
		assert.equal(resend.some((call) => call.body.includes("\"subject\":\"Website chat\"")), true);
		assert.equal(push?.url, `https://ntfy.example.test/${topic}`);
		assert.equal(push?.headers.get("title"), "Website chat");
		assert.equal(push?.headers.get("priority"), "high");
		assert.equal(push?.headers.get("authorization"), `Bearer ${ntfyToken}`);
		assert.equal(push?.signal instanceof AbortSignal, true);
		const reply = `https://www.thehomefront.ai/chat/reply/${first.conversationId}?k=${encodeURIComponent(adminTokenFor(first.conversationId, env.CHAT_INBOX_KEY))}`;
		assert.equal(push?.headers.get("click"), reply);
		assert.equal(push?.body, "Hello from the website\n/real-estate/fallbrook");
		assert.equal(push?.body.includes("ada@example.com"), false);
		assert.equal(push?.body.includes("555"), false);
		assert.equal(push?.body.includes(phone), false);
		const joined = [...quiet.logs, ...quiet.errors, ...quiet.warnings].join(" ");
		assert.equal(joined.includes(ntfyToken), false);
		assert.equal(joined.includes(env.CHAT_INBOX_KEY), false);

		await saveVisitorContact(
			request({ conversationId: first.conversationId, visitorToken: first.visitorToken, name: "Ada", contact: phone }),
			box.deps,
		);
		box.tasks.length = 0;
		recorded.calls.length = 0;
		const follow = await postVisitorMessage(
			request({
				conversationId: first.conversationId,
				visitorToken: first.visitorToken,
				body: "Following up",
				pageUrl: "https://www.thehomefront.ai/buying?phone=5550100199",
			}),
			box.deps,
		);
		assert.equal(follow.status, 200);
		assert.equal(box.tasks.length, 1);
		await box.tasks[0]();
		assert.equal(recorded.calls.some((call) => call.url.includes("api.resend.com")), false);
		const followPush = recorded.calls.find((call) => call.url.includes("ntfy"));
		assert.equal(followPush?.body, "Following up\n/buying");
		assert.equal(followPush?.body.includes(phone), false);
		assert.equal(followPush?.headers.get("authorization"), `Bearer ${ntfyToken}`);

		box.setNow(box.now() + CHAT_QUIET_MS + CHAT_QUIET_MS + 1);
		box.tasks.length = 0;
		recorded.calls.length = 0;
		const later = await postVisitorMessage(
			request({ conversationId: first.conversationId, visitorToken: first.visitorToken, body: "Checking back" }),
			box.deps,
		);
		assert.equal(later.status, 200);
		await box.tasks[0]();
		const laterEmail = recorded.calls.find((call) => call.body.includes("Contact:"));
		const laterPush = recorded.calls.find((call) => call.url.includes("ntfy"));
		assert.equal(laterEmail?.body.includes(phone), true);
		assert.equal(laterPush?.body.includes(phone), false);
		assert.equal(laterPush?.body.startsWith("Checking back"), true);
	} finally {
		quiet.restore();
	}

	const testBox = harness({ NTFY_TOPIC: topic, NTFY_TOKEN: ntfyToken });
	const testRecorded = recordTransport(() => 200);
	testBox.deps.transport = testRecorded.transport;
	const testQuiet = captureConsole();
	try {
		const tested = await startConversation(
			request({ body: "TEST ping", pageUrl: "https://www.thehomefront.ai/?hf_test=1" }),
			{ ...testBox.deps, cookieHeader: "hf_test=1" },
		);
		const testedPayload = (await tested.json()) as { conversationId: string };
		assert.equal((await testBox.store.getConversation(testedPayload.conversationId))?.is_test, true);
		assert.equal(testBox.tasks.length, 1);
		await testBox.tasks[0]();
		assert.equal(testRecorded.calls.some((call) => call.url.includes("api.resend.com")), false);
		const push = testRecorded.calls.find((call) => call.url.startsWith("https://ntfy.sh/"));
		assert.equal(push?.headers.get("title"), "TEST Website chat");
		assert.equal(push?.body, "TEST ping\n/");
		assert.equal(testQuiet.logs.includes("[chat-alert] suppressed"), true);
		assert.equal([...testQuiet.logs, ...testQuiet.errors, ...testQuiet.warnings].join(" ").includes(ntfyToken), false);
	} finally {
		testQuiet.restore();
	}

	const quota = harness({ NTFY_TOPIC: topic, NTFY_TOKEN: ntfyToken });
	const quotaRecorded = recordTransport((url) => (url.includes("ntfy") ? 429 : 200));
	quota.deps.transport = quotaRecorded.transport;
	const quotaQuiet = captureConsole();
	try {
		const started = await startConversation(request({ body: "Need a realtor", pageUrl: "https://www.thehomefront.ai/" }), quota.deps);
		assert.equal(started.status, 200);
		await quota.tasks[0]();
		assert.equal(quotaQuiet.warnings.includes("[chat-push] quota status=429"), true);
		assert.equal(quotaQuiet.errors.some((line) => line.includes("chat-push")), false);
		assert.equal(quotaRecorded.calls.some((call) => call.url.includes("api.resend.com") && call.body.includes("Need a realtor")), true);
		assert.equal([...quotaQuiet.logs, ...quotaQuiet.errors, ...quotaQuiet.warnings].join(" ").includes(ntfyToken), false);
	} finally {
		quotaQuiet.restore();
	}

	const broken = harness({ NTFY_TOPIC: topic });
	const brokenRecorded = recordTransport(() => 200, true);
	broken.deps.transport = brokenRecorded.transport;
	const brokenQuiet = captureConsole();
	try {
		const started = await startConversation(request({ body: "Still email me" }), broken.deps);
		assert.equal(started.status, 200);
		await broken.tasks[0]();
		assert.equal(brokenQuiet.errors.some((line) => line.includes("[chat-push] failed")), true);
		assert.equal(brokenRecorded.calls.some((call) => call.url.includes("api.resend.com")), true);
	} finally {
		brokenQuiet.restore();
	}

	const bad = harness({ NTFY_TOPIC: topic, NTFY_TOKEN: "tk_bad\r\nX: 1" });
	const badRecorded = recordTransport(() => 200);
	bad.deps.transport = badRecorded.transport;
	const badQuiet = captureConsole();
	try {
		const started = await startConversation(request({ body: "Email backup" }), bad.deps);
		assert.equal(started.status, 200);
		assert.equal(badQuiet.warnings.includes("[chat-push] skipped reason=bad_token"), true);
		await Promise.all(bad.tasks.map((task) => task()));
		assert.equal(badRecorded.calls.some((call) => call.url.includes("ntfy")), false);
		assert.equal(badRecorded.calls.some((call) => call.url.includes("api.resend.com")), true);
	} finally {
		badQuiet.restore();
	}
}

function request(body: unknown, url = "https://www.thehomefront.ai/api/chat") {
	return new Request(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}

async function run() {
	const quiet = captureConsole();
	const box = harness();
	try {
		const response = await startConversation(
			request({
				body: "Email me at ada@example.com <b>TEST</b>",
				contact: "555-010-0199",
				name: "Ada",
				pageUrl: "https://www.thehomefront.ai/?utm_source=google&gclid=GCLID-SECRET",
			}),
			box.deps,
		);
		const payload = (await response.json()) as {
			ok: boolean;
			conversationId: string;
			visitorToken: string;
			message: { body: string };
		};
		assert.equal(response.status, 200);
		assert.equal(payload.message.body, "Email me at ada@example.com TEST");
		assert.equal(JSON.stringify(payload).includes("555-010-0199"), false);
		assert.equal(JSON.stringify(payload).includes(env.CHAT_INBOX_KEY), false);
		const saved = await box.store.getConversation(payload.conversationId);
		assert.equal(saved?.visitor_contact, null);
		assert.equal(saved?.visitor_name, null);
		assert.equal(saved?.utm_source, "google");
		assert.equal(saved?.gclid, "GCLID-SECRET");
		assert.equal(saved?.is_test, false);
		await Promise.all(box.tasks.map((task) => task()));
		const sms = box.payloads.find((item) => item.subject === ".");
		const email = box.payloads.find((item) => item.subject === "Website chat");
		assert.ok(sms);
		assert.ok(email);
		assert.equal(sms?.text, chatAlertText(payload.message.body, `https://www.thehomefront.ai/chat/reply/${payload.conversationId}?k=${encodeURIComponent(adminTokenFor(payload.conversationId, env.CHAT_INBOX_KEY))}`));
		assert.equal(String(sms?.text).includes("555-010-0199"), false);
		assert.equal(String(sms?.text).includes("ada@example.com"), true);
		assert.equal("html" in (sms || {}), false);
		assert.deepEqual(sms?.to, ["one@example.test", "two@example.test"]);
		assert.deepEqual(email?.to, [LEAD_ALERT_TO]);
		assert.equal(String(email?.text).includes("Contact:"), false);
		const joined = [...quiet.logs, ...quiet.errors].join(" ");
		assert.equal(joined.includes("555-010-0199"), false);
		assert.equal(joined.includes(env.CHAT_INBOX_KEY), false);
		assert.equal(joined.includes("ada@example.com"), false);

		const startedAt = box.now();
		box.setNow(startedAt + CHAT_QUIET_MS);
		box.tasks.length = 0;
		box.payloads.length = 0;
		const follow = await postVisitorMessage(
			request({ conversationId: payload.conversationId, visitorToken: payload.visitorToken, body: "Still here", contact: "555-010-0000" }),
			box.deps,
		);
		assert.equal(follow.status, 200);
		assert.equal(box.tasks.length, 0);
		const afterQuiet = await box.store.getConversation(payload.conversationId);
		assert.equal(afterQuiet?.visitor_contact, null);

		box.setNow(startedAt + CHAT_QUIET_MS + CHAT_QUIET_MS + 1);
		const later = await postVisitorMessage(
			request({ conversationId: payload.conversationId, visitorToken: payload.visitorToken, body: "Checking back" }),
			box.deps,
		);
		assert.equal(later.status, 200);
		assert.equal(box.tasks.length, 1);
		await box.tasks[0]();
		const smsLater = box.payloads.find((item) => item.subject === ".");
		assert.equal(String(smsLater?.text).startsWith("Website chat: Checking back Reply:"), true);
		assert.equal(String(smsLater?.text).includes("555"), false);

		const savedContact = await saveVisitorContact(
			request({ conversationId: payload.conversationId, visitorToken: payload.visitorToken, name: " TEST Visitor ", contact: "555-010-0199" }),
			box.deps,
		);
		assert.equal(savedContact.status, 200);
		const withContact = await box.store.getConversation(payload.conversationId);
		assert.equal(withContact?.visitor_name, "TEST Visitor");
		assert.equal(withContact?.visitor_contact, "555-010-0199");
		const messages = await box.store.listMessages(payload.conversationId, null);
		assert.equal(messages.some((message) => message.body.includes("555-010-0199")), false);

		const missing = await saveVisitorContact(
			request({ conversationId: payload.conversationId, visitorToken: payload.visitorToken, contact: "" }),
			box.deps,
		);
		assert.equal(missing.status, 400);

		const reply = await postAgentReply(
			request({ conversationId: payload.conversationId, k: adminTokenFor(payload.conversationId, env.CHAT_INBOX_KEY), body: "TEST reply: we can help." }),
			box.deps,
		);
		assert.equal(reply.status, 200);
		const listed = await listVisitorMessages(
			new Request(`https://www.thehomefront.ai/api/chat/messages?conversationId=${payload.conversationId}&token=${payload.visitorToken}`),
			box.deps,
		);
		const listedBody = (await listed.json()) as { messages: { sender: string; body: string }[]; contactSaved: boolean };
		assert.equal(listedBody.contactSaved, true);
		assert.equal(listedBody.messages.some((message) => message.sender === "agent" && message.body.includes("TEST reply")), true);
		const denied = await listVisitorMessages(
			new Request(`https://www.thehomefront.ai/api/chat/messages?conversationId=${payload.conversationId}&token=nope`),
			box.deps,
		);
		assert.equal(denied.status, 401);

		const testBox = harness();
		const testQuiet = captureConsole();
		try {
			const tested = await startConversation(
				request({ body: "TEST ping", pageUrl: "https://www.thehomefront.ai/?hf_test=1" }),
				{ ...testBox.deps, cookieHeader: "hf_test=1" },
			);
			assert.equal(tested.status, 200);
			const testedPayload = (await tested.json()) as { conversationId: string };
			assert.equal((await testBox.store.getConversation(testedPayload.conversationId))?.is_test, true);
			assert.equal(testBox.tasks.length, 0);
			assert.equal(testQuiet.logs.includes("[chat-alert] suppressed"), true);
		} finally {
			testQuiet.restore();
		}
	} finally {
		quiet.restore();
	}

	await pushAlerts();

	const limited = harness();
	for (let i = 0; i < 8; i += 1) {
		const response = await startConversation(request({ body: `TEST ${i}` }), limited.deps);
		assert.equal(response.status, 200);
	}
	const blocked = await startConversation(request({ body: "TEST overflow" }), limited.deps);
	assert.equal(blocked.status, 429);
}

run()
	.then(() => {
		console.log("chat tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
