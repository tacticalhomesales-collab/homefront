import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { homeValueLeadRow, parseHomeValueRequest } from "./homeValue";
import { handleHomeValueRequest, resetHomeValueCaptureCache } from "./homeValueApi";
import { resetEstimateFailedAlertCache } from "./estimateFailedAlert";
import {
	canEnrichHomeValueLead,
	homeValueLeadMatchesCapture,
	mergeHomeValueStepTwoJourney,
	planHomeValueCapture,
} from "./homeValueCapture";
import { clientAddressKey, parseCaptureState } from "./homeValueCaptureClient";

const session = "visitor-session-01";
const address = "123 Main Street, Fallbrook, CA";
const attribution = {
	gclid: "GCLID-SECRET-99",
	gbraid: null,
	wbraid: null,
	utm_source: "google",
	utm_medium: "cpc",
	utm_campaign: "fallbrook",
	utm_content: "ad",
	utm_term: "home value",
	gad_source: null,
	gad_campaignid: null,
	page_url: "https://www.thehomefront.ai/consultation?offer=seller&utm_source=google",
	hf_test: false,
};

const step1 = homeValueLeadRow(address, attribution, { session, trigger: "autocomplete" });
assert.equal(step1.journey.capture_session, session);
assert.equal(step1.journey.capture_trigger, "autocomplete");
assert.equal(step1.journey.utm_source, "google");
assert.equal(step1.lead_phone, "");

const existing = {
	id: "lead-1",
	NAME: step1.NAME,
	lead_phone: "",
	lead_email: null,
	journey: step1.journey,
};

assert.equal(homeValueLeadMatchesCapture(existing, { session, address }), true);
assert.equal(homeValueLeadMatchesCapture(existing, { session, address: "123 Main St, Fallbrook, CA" }), true);
assert.equal(homeValueLeadMatchesCapture(existing, { session: "other-session", address }), false);
assert.equal(homeValueLeadMatchesCapture(existing, { session, address, leadId: "lead-1" }), true);
assert.equal(homeValueLeadMatchesCapture(existing, { session, address, leadId: "lead-2" }), false);
assert.equal(canEnrichHomeValueLead(existing, { session, address, leadId: "lead-1" }), true);
assert.equal(
	canEnrichHomeValueLead({ ...existing, lead_phone: "4425550100", lead_email: "ada@example.com" }, { session, address }),
	false,
);

assert.deepEqual(planHomeValueCapture({ write: true, hfTest: false, existing: null, savedOk: true }), {
	insert: true,
	alert: true,
	duplicate: false,
});
assert.deepEqual(planHomeValueCapture({ write: true, hfTest: false, existing, savedOk: true }), {
	insert: false,
	alert: false,
	duplicate: true,
});
assert.deepEqual(planHomeValueCapture({ write: false, hfTest: true, existing: null, savedOk: false }), {
	insert: false,
	alert: false,
	duplicate: false,
});
assert.deepEqual(planHomeValueCapture({ write: true, hfTest: true, existing: null, savedOk: true }), {
	insert: true,
	alert: false,
	duplicate: false,
});

const merged = mergeHomeValueStepTwoJourney(step1.journey, {
	source: "seller_consultation",
	offer: "seller",
	property_address: address,
	page_path: "/consultation",
	sms_consent: true,
});
assert.equal(merged.utm_source, "google");
assert.equal(merged.utm_campaign, "fallbrook");
assert.equal(merged.gclid, "GCLID-SECRET-99");
assert.equal(merged.page_url, attribution.page_url);
assert.equal(merged.capture_session, session);
assert.equal(merged.source, "seller_consultation");
assert.equal(merged.home_value_step1, true);
assert.equal(merged.sms_consent, true);

assert.equal(clientAddressKey("  123 Main Street, Fallbrook, CA  "), "123 main street, fallbrook, ca");
assert.equal(parseCaptureState(JSON.stringify({ session, byAddress: { [clientAddressKey(address)]: { leadId: "lead-1", savedAt: 1 } } }))?.session, session);

const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(sellerForm.includes("capture_only: true"), true);
assert.equal(sellerForm.includes("captureAddress(suggestion.address"), true);
assert.equal(sellerForm.includes("home_value_lead_id"), true);
assert.equal(sellerForm.includes("capture_session"), true);

function request(body: unknown, url = "https://www.thehomefront.ai/api/home-value") {
	return new Request(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}

async function runHandlerTests() {
	resetHomeValueCaptureCache();
	resetEstimateFailedAlertCache();
	const saved: unknown[] = [];
	const alerts: string[] = [];
	let lookups = 0;
	const deps = {
		env: { VERCEL_ENV: "production", RESEND_API_KEY: "re_example" },
		allowLookup: () => true,
		findLead: async (input: { session: string; address: string }) => {
			const row = saved.find((item) => {
				const lead = item as { id: string; journey: Record<string, unknown> };
				return homeValueLeadMatchesCapture(
					{ id: lead.id, lead_phone: "", lead_email: null, journey: lead.journey },
					input,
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
		scheduleAlert: (message: { subject: string }) => {
			alerts.push(message.subject);
		},
		resolveEstimate: async () => {
			lookups += 1;
			return { provider: "preview" as const, estimate: { low: 1, mid: 2, high: 3 }, specs: null, specsLine: null };
		},
	};

	const selectBody = {
		property_address: address,
		capture_only: true,
		capture_session: session,
		page_url: attribution.page_url,
		utm_source: "google",
		gclid: "GCLID-SECRET-99",
	};
	const first = await handleHomeValueRequest(request(selectBody), deps);
	assert.equal(first.status, 200);
	const firstJson = (await first.json()) as { ok?: boolean; lead_id?: string; duplicate?: boolean; captured?: boolean };
	assert.equal(firstJson.ok, true);
	assert.equal(firstJson.captured, true);
	assert.equal(firstJson.duplicate, false);
	assert.equal(firstJson.lead_id, "lead-1");
	assert.equal(saved.length, 1);
	assert.equal(alerts.length, 1);
	assert.equal(alerts[0], "Address-only seller lookup (PropertyRadar ready): 123 Main Street, Fallbrook, CA");
	assert.equal(lookups, 0);

	const next = await handleHomeValueRequest(
		request({
			property_address: address,
			capture_session: session,
			lead_id: "lead-1",
			page_url: attribution.page_url,
			utm_source: "google",
		}),
		deps,
	);
	const nextJson = (await next.json()) as { ok?: boolean; duplicate?: boolean; lead_id?: string; estimate?: { mid?: number } };
	assert.equal(nextJson.ok, true);
	assert.equal(nextJson.duplicate, true);
	assert.equal(nextJson.lead_id, "lead-1");
	assert.equal(saved.length, 1);
	assert.equal(alerts.length, 1);
	assert.equal(lookups, 1);
	assert.equal(nextJson.estimate?.mid, 2);

	resetHomeValueCaptureCache();
	saved.length = 0;
	alerts.length = 0;
	const testVisit = await handleHomeValueRequest(
		request({
			...selectBody,
			page_url: "https://www.thehomefront.ai/consultation?offer=seller&hf_test=1",
			hf_test: "1",
		}),
		deps,
	);
	const testJson = (await testVisit.json()) as { ok?: boolean; captured?: boolean };
	assert.equal(testJson.ok, true);
	assert.equal(saved.length, 1);
	assert.equal((saved[0] as { journey?: { hf_test?: unknown; is_test?: unknown } }).journey?.is_test, true);
	assert.equal(alerts.length, 0);

	const parsed = parseHomeValueRequest(selectBody);
	assert.equal(parsed.ok && !parsed.honeypot && parsed.captureOnly, true);
}

runHandlerTests()
	.then(() => {
		console.log("homeValueCapture tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
