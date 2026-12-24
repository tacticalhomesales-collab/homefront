import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
	buildEstimateFailedAlertMessage,
	claimEstimateFailedAlert,
	deliverEstimateFailedAlert,
	estimateAlertDevice,
	formatEstimateAlertTime,
	isEstimateAlertBot,
	planEstimateFailedAlert,
	resetEstimateFailedAlertCache,
} from "./estimateFailedAlert";
import { handleHomeValueRequest, resetHomeValueCaptureCache } from "./homeValueApi";
import { homeValueLeadRow } from "./homeValue";
import { homeValueLeadMatchesCapture } from "./homeValueCapture";

const now = Date.parse("2026-12-24T17:00:00.000Z");
const input = {
	addressTyped: "1377 malony st san marcos ca",
	matchedAddress: "1377 Maloney St, San Marcos, CA 92069",
	reason: "no match" as const,
	leadCreated: true,
	leadId: "lead-9",
	sessionId: "visitor-session-01",
	device: "mobile",
	pageUrl: "https://www.thehomefront.ai/consultation?offer=seller&utm_source=google",
	utmSource: "google",
	hfTest: false,
	userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
	vercelEnv: "production",
	now,
};

const message = buildEstimateFailedAlertMessage(input);
assert.equal(message.subject, "Estimate failed: 1377 malony st san marcos ca");
assert.equal(message.to, "kienan@thehomefront.ai");
assert.equal(message.text.includes("Address typed: 1377 malony st san marcos ca"), true);
assert.equal(message.text.includes("Matched address: 1377 Maloney St, San Marcos, CA 92069"), true);
assert.equal(message.text.includes("Reason: no match"), true);
assert.equal(message.text.includes("Leads row created: yes (lead-9)"), true);
assert.equal(message.text.includes("Lead id: lead-9"), true);
assert.equal(message.text.includes("Session id: visitor-session-01"), true);
assert.equal(message.text.includes("Device: mobile"), true);
assert.equal(message.text.includes("Page: /consultation"), true);
assert.equal(message.text.includes("UTM source: google"), true);
assert.equal(message.text.includes("Time: Dec 24, 9:00 AM PT"), true);
assert.equal(message.html.includes("Estimate failed"), true);
assert.equal(message.html.includes("1377 malony st san marcos ca"), true);
assert.equal(formatEstimateAlertTime(now), "Dec 24, 9:00 AM PT");
assert.equal(estimateAlertDevice(input.userAgent), "mobile");
assert.equal(isEstimateAlertBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
assert.equal(isEstimateAlertBot(input.userAgent), false);

assert.equal(planEstimateFailedAlert(input).send, true);
assert.equal(planEstimateFailedAlert({ ...input, hfTest: true }).send, false);
assert.equal(planEstimateFailedAlert({ ...input, userAgent: "Googlebot/2.1" }).send, false);
assert.equal(planEstimateFailedAlert({ ...input, vercelEnv: "preview" }).send, false);
assert.equal(planEstimateFailedAlert({ ...input, addressTyped: "4657 Silent Knoll Dr, Fallbrook, CA 92028" }).send, false);
assert.equal(planEstimateFailedAlert({ ...input, userAgent: "Mozilla/5.0 HeadlessChrome/120.0" }).send, false);

resetEstimateFailedAlertCache();
assert.equal(claimEstimateFailedAlert(input.sessionId, input.addressTyped, input.leadId, now), true);
assert.equal(claimEstimateFailedAlert(input.sessionId, input.addressTyped, input.leadId, now + 1000), false);
assert.equal(claimEstimateFailedAlert(input.sessionId, "999 Other St, Fallbrook, CA", input.leadId, now + 1000), true);

const source = readFileSync(new URL("./estimateFailedAlert.ts", import.meta.url), "utf8");
assert.equal(source.includes("NTFY_TOPIC"), true);
assert.equal(/console\.(log|error|warn)\([^)]*NTFY_TOPIC/.test(source), false);
const clientForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(clientForm.includes("NTFY_TOPIC"), false);
assert.equal(clientForm.includes("ntfy"), false);

async function runDeliverAndHandlerTests() {
	const calls: { url: string; body: string }[] = [];
	await deliverEstimateFailedAlert(
		message,
		{
			VERCEL_ENV: "production",
			NTFY_TOPIC: "hfexampletopic",
			RESEND_API_KEY: "re_example",
			RESEND_FROM: "HomeFront <alerts@thehomefront.ai>",
		},
		async (url, init) => {
			calls.push({ url: String(url), body: String(init?.body || "") });
			return new Response("ok", { status: 200 });
		},
	);
	assert.equal(calls.some((call) => call.url.includes("ntfy") && call.body.includes("Address typed:")), true);
	assert.equal(calls.some((call) => call.url.includes("api.resend.com") && call.body.includes("Estimate failed:")), true);
	assert.equal(JSON.stringify(calls).includes("hfexampletopic") || calls.some((call) => call.url.includes("hfexampletopic")), true);

	const previewCalls: string[] = [];
	await deliverEstimateFailedAlert(
		message,
		{ VERCEL_ENV: "preview", NTFY_TOPIC: "hfexampletopic", RESEND_API_KEY: "re_example" },
		async (url) => {
			previewCalls.push(String(url));
			return new Response("ok", { status: 200 });
		},
	);
	assert.equal(previewCalls.some((url) => url.includes("ntfy") || url.includes("hfexampletopic")), false);
	assert.equal(previewCalls.some((url) => url.includes("api.resend.com")), false);

	resetHomeValueCaptureCache();
	resetEstimateFailedAlertCache();
	const failedAlerts: string[] = [];
	const saved: unknown[] = [];
	const deps = {
		env: { VERCEL_ENV: "production", RESEND_API_KEY: "re_example", PROPERTYRADAR_API_KEY: "radar-key" },
		allowLookup: () => true,
		findLead: async (query: { session: string; address: string }) => {
			const row = saved.find((item) => {
				const lead = item as { id: string; journey: Record<string, unknown> };
				return homeValueLeadMatchesCapture(
					{ id: lead.id, lead_phone: "", lead_email: null, journey: lead.journey },
					query,
				);
			});
			return row
				? { id: (row as { id: string }).id, lead_phone: "", lead_email: null, journey: (row as { journey: Record<string, unknown> }).journey }
				: null;
		},
		saveLead: async (row: ReturnType<typeof homeValueLeadRow>) => {
			const id = `lead-${saved.length + 1}`;
			saved.push({ id, ...row });
			return { ok: true as const, id };
		},
		scheduleAlert: () => {},
		scheduleEstimateFailedAlert: (alert: { subject: string }) => {
			failedAlerts.push(alert.subject);
		},
		resolveEstimate: async () => ({
			provider: "propertyradar" as const,
			estimate: null,
			specs: null,
			specsLine: null,
			matchedAddress: "1377 Maloney St, San Marcos, CA 92069",
			failReason: "no match" as const,
		}),
		now,
	};

	const body = {
		property_address: "1377 malony st san marcos ca",
		capture_session: "visitor-session-01",
		page_url: "https://www.thehomefront.ai/consultation?offer=seller&utm_source=google",
		utm_source: "google",
	};
	const request = (payload: unknown, url = "https://www.thehomefront.ai/api/home-value") =>
		new Request(url, {
			method: "POST",
			headers: { "Content-Type": "application/json", "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" },
			body: JSON.stringify(payload),
		});

	const first = await handleHomeValueRequest(request(body), deps);
	assert.equal(first.status, 200);
	assert.equal(failedAlerts.length, 1);
	assert.equal(failedAlerts[0], "Estimate failed: 1377 malony st san marcos ca");

	const retry = await handleHomeValueRequest(request(body), deps);
	assert.equal(retry.status, 200);
	assert.equal(failedAlerts.length, 1);

	failedAlerts.length = 0;
	resetEstimateFailedAlertCache();
	const testVisit = await handleHomeValueRequest(
		request({ ...body, hf_test: "1", page_url: "https://www.thehomefront.ai/consultation?offer=seller&hf_test=1" }),
		deps,
	);
	assert.equal(testVisit.status, 200);
	assert.equal(failedAlerts.length, 0);

	const botVisit = await handleHomeValueRequest(
		new Request("https://www.thehomefront.ai/api/home-value", {
			method: "POST",
			headers: { "Content-Type": "application/json", "user-agent": "Googlebot/2.1" },
			body: JSON.stringify({ ...body, capture_session: "visitor-session-bot" }),
		}),
		deps,
	);
	assert.equal(botVisit.status, 200);
	assert.equal(failedAlerts.length, 0);

	resetHomeValueCaptureCache();
	resetEstimateFailedAlertCache();
	failedAlerts.length = 0;
	const limited = await handleHomeValueRequest(request({ ...body, capture_session: "visitor-session-limit" }), {
		...deps,
		allowLookup: () => false,
	});
	assert.equal(limited.status, 200);
	assert.equal(failedAlerts.length, 1);
}

runDeliverAndHandlerTests()
	.then(() => {
		console.log("estimateFailedAlert tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
