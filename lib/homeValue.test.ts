import { strict as assert } from "node:assert";
import {
	HOME_VALUE_PREVIEW_LABEL,
	HOME_VALUE_PRODUCTION_FALLBACK,
	buildHomeValueAlertMessage,
	fetchPropertyRadarEstimate,
	homeValueLeadRow,
	homeValueResponse,
	parseHomeValueRequest,
	parsePropertyRadarAvm,
	propertyRadarCriteria,
	planHomeValueAlert,
	previewSampleEstimate,
	rangeFromAvm,
	resolveHomeValueEstimate,
	selectHomeValueProvider,
	shouldWriteHomeValueLead,
} from "./homeValue";

const empty = parseHomeValueRequest({ property_address: "   " });
assert.equal(empty.ok, false);
if (!empty.ok) assert.equal(empty.error, "missing_address");

const missing = parseHomeValueRequest({});
assert.equal(missing.ok, false);

const short = parseHomeValueRequest({ property_address: "1 St" });
assert.equal(short.ok, false);

const honeypot = parseHomeValueRequest({ property_address: "123 Main Street, Fallbrook, CA", company: "bot" });
assert.equal(honeypot.ok && honeypot.honeypot, true);

const parsed = parseHomeValueRequest({
	property_address: "  123 Main Street, Fallbrook, CA 92028 ",
	gclid: "GCLID-SECRET-99",
	gbraid: "gb",
	wbraid: "wb",
	utm_source: "google",
	utm_medium: "cpc",
	utm_campaign: "fallbrook",
	utm_content: "ad",
	utm_term: "home value",
	page_url: "https://www.thehomefront.ai/consultation?offer=seller&gclid=GCLID-SECRET-99",
});
assert.equal(parsed.ok && !parsed.honeypot && parsed.address, "123 Main Street, Fallbrook, CA 92028");
assert.equal(parsed.ok && !parsed.honeypot && parsed.attribution.gclid, "GCLID-SECRET-99");
assert.equal(parsed.ok && !parsed.honeypot && parsed.attribution.gbraid, "gb");
assert.equal(parsed.ok && !parsed.honeypot && parsed.attribution.utm_term, "home value");

assert.equal(selectHomeValueProvider({ PROPERTYRADAR_API_KEY: "radar-key", VERCEL_ENV: "production" }), "propertyradar");
assert.equal(selectHomeValueProvider({ PROPERTYRADAR_API_KEY: "radar-key", VERCEL_ENV: "preview" }), "propertyradar");
assert.equal(selectHomeValueProvider({ VERCEL_ENV: "preview" }), "preview");
assert.equal(selectHomeValueProvider({ VERCEL_ENV: "development" }), "preview");
assert.equal(selectHomeValueProvider({}), "preview");
assert.equal(selectHomeValueProvider({ VERCEL_ENV: "production" }), "none");
assert.equal(selectHomeValueProvider({ PROPERTYRADAR_API_KEY: "  ", VERCEL_ENV: "production" }), "none");

const preview = homeValueResponse({
	address: "123 Main Street, Fallbrook, CA",
	provider: "preview",
	estimate: previewSampleEstimate(),
});
assert.equal(preview.preview, true);
assert.equal(preview.label, HOME_VALUE_PREVIEW_LABEL);
assert.equal(preview.estimate?.mid, 875000);
assert.equal(preview.fallback, null);

const productionMissing = homeValueResponse({
	address: "123 Main Street, Fallbrook, CA",
	provider: "none",
	estimate: null,
});
assert.equal(productionMissing.estimate, null);
assert.equal(productionMissing.preview, false);
assert.equal(productionMissing.label, null);
assert.equal(productionMissing.fallback, HOME_VALUE_PRODUCTION_FALLBACK);
assert.equal(JSON.stringify(productionMissing).includes("875000"), false);
assert.equal(JSON.stringify(productionMissing).includes("820000"), false);

const radarMiss = homeValueResponse({
	address: "123 Main Street, Fallbrook, CA",
	provider: "propertyradar",
	estimate: null,
});
assert.equal(radarMiss.estimate, null);
assert.equal(radarMiss.fallback, HOME_VALUE_PRODUCTION_FALLBACK);
assert.equal(radarMiss.label, null);

assert.deepEqual(rangeFromAvm(900000), { low: 837000, mid: 900000, high: 963000 });
assert.equal(rangeFromAvm(12), null);
assert.equal(parsePropertyRadarAvm({ results: [{ AVM: 910000 }] }), 910000);
assert.equal(parsePropertyRadarAvm({ results: [{ AVM: "$905,000" }] }), 905000);
assert.equal(parsePropertyRadarAvm({ results: [{}] }), null);
assert.deepEqual(propertyRadarCriteria("123 Main Street, Fallbrook, CA 92028"), [
	{ name: "Address", value: ["123 Main Street"] },
	{ name: "City", value: ["Fallbrook"] },
	{ name: "State", value: ["CA"] },
	{ name: "ZipFive", value: ["92028"] },
]);
assert.equal(propertyRadarCriteria("123 Main Street, Fallbrook, CA 92028").some((item) => item.name === "SiteAddress"), false);

assert.equal(parsed.ok && !parsed.honeypot, true);
if (parsed.ok && !parsed.honeypot) {
	const row = homeValueLeadRow(parsed.address, parsed.attribution);
	assert.equal(row.journey.property_address, parsed.address);
	assert.equal(row.journey.source, "home_value");
	assert.equal(row.journey.gclid, "GCLID-SECRET-99");
	assert.equal(row.journey.gbraid, "gb");
	assert.equal(row.journey.wbraid, "wb");
	assert.equal(row.journey.utm_source, "google");
	assert.equal(row.lead_phone, "");
	assert.equal(row.NAME, "Home value request");
}

assert.equal(shouldWriteHomeValueLead({ vercelEnv: "production", hfTest: false }), true);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "preview", hfTest: false }), false);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "preview", hfTest: true }), true);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "production", hfDemo: "1", hfTest: false }), false);

const alertParsed = parseHomeValueRequest({
	property_address: "123 Main Street, Fallbrook, CA",
	page_url: "https://www.thehomefront.ai/consultation?offer=seller",
	gclid: "GCLID-SECRET-99",
});
assert.equal(alertParsed.ok && !alertParsed.honeypot, true);
if (alertParsed.ok && !alertParsed.honeypot) {
	const queued = planHomeValueAlert(
		{ address: alertParsed.address, attribution: alertParsed.attribution, requestUrl: "https://www.thehomefront.ai/api/home-value" },
		{ RESEND_API_KEY: "re_example" },
	);
	assert.equal(queued.status, "queued");
	assert.equal(queued.message?.text.includes("123 Main Street, Fallbrook, CA"), true);
	assert.equal(queued.message?.text.includes("GCLID-SECRET-99"), false);
	assert.equal(queued.message?.text.includes("gclid: yes"), true);

	const skipped = planHomeValueAlert(
		{ address: alertParsed.address, attribution: alertParsed.attribution, requestUrl: "https://www.thehomefront.ai/api/home-value" },
		{},
	);
	assert.equal(skipped.status, "skipped");
}

const testParsed = parseHomeValueRequest({
	property_address: "123 Main Street, Fallbrook, CA",
	page_url: "https://preview.example/consultation?offer=seller&hf_test=1",
	hf_test: "1",
});
assert.equal(testParsed.ok && !testParsed.honeypot, true);
if (testParsed.ok && !testParsed.honeypot) {
	assert.equal(
		planHomeValueAlert(
			{ address: testParsed.address, attribution: testParsed.attribution, requestUrl: "https://preview.example/api/home-value" },
			{ RESEND_API_KEY: "re_example" },
		).status,
		"suppressed",
	);
}

const message = buildHomeValueAlertMessage("123 Main Street, Fallbrook, CA", {
	gclid: "GCLID-SECRET-99",
	gbraid: null,
	wbraid: null,
	utm_source: "google",
	utm_medium: null,
	utm_campaign: null,
	utm_content: null,
	utm_term: null,
	gad_source: null,
	gad_campaignid: null,
	page_url: "https://www.thehomefront.ai/consultation?offer=seller",
	hf_test: false,
});
assert.equal(message.subject.startsWith("Seller address:"), true);
assert.equal(message.html.includes("GCLID-SECRET-99"), false);

async function assertProviders() {
	const previewResolved = await resolveHomeValueEstimate("123 Main Street, Fallbrook, CA", { VERCEL_ENV: "preview" });
	assert.equal(previewResolved.provider, "preview");
	assert.equal(previewResolved.estimate?.mid, 875000);

	const productionResolved = await resolveHomeValueEstimate("123 Main Street, Fallbrook, CA", { VERCEL_ENV: "production" });
	assert.equal(productionResolved.provider, "none");
	assert.equal(productionResolved.estimate, null);

	let called = "";
	const radar = await resolveHomeValueEstimate(
		"123 Main Street, Fallbrook, CA",
		{ PROPERTYRADAR_API_KEY: "radar-key", VERCEL_ENV: "production" },
		async (input) => {
			called = String(input);
			return new Response(JSON.stringify({ results: [{ AVM: 900000 }] }), { status: 200 });
		},
	);
	assert.equal(called.includes("api.propertyradar.com"), true);
	assert.equal(called.includes("rentcast"), false);
	assert.equal(radar.provider, "propertyradar");
	assert.deepEqual(radar.estimate, { low: 837000, mid: 900000, high: 963000 });

	const failed = await fetchPropertyRadarEstimate("123 Main Street, Fallbrook, CA", "radar-key", async () => {
		return new Response("nope", { status: 500 });
	});
	assert.equal(failed, null);

	const source = await import("node:fs").then((fs) => fs.readFileSync(new URL("./homeValue.ts", import.meta.url), "utf8"));
	assert.equal(source.includes("RENTCAST"), false);
	assert.equal(source.toLowerCase().includes("rentcast"), false);
	assert.equal(source.toLowerCase().includes("redfin"), false);
}

assertProviders()
	.then(() => {
		console.log("homeValue tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
