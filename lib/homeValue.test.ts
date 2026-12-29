import { strict as assert } from "node:assert";
import { createRateLimiter } from "./chatRateLimit";
import {
	HOME_VALUE_PREVIEW_LABEL,
	HOME_VALUE_PRODUCTION_FALLBACK,
	PROPERTYRADAR_LOOKUP_URL,
	allowHomeValueLookup,
	buildHomeValueAlertMessage,
	clearHomeValueLookupCache,
	fetchPropertyRadarEstimate,
	fetchPropertyRadarLookup,
	formatPropertySpecs,
	homeValueLeadRow,
	homeValueResponse,
	parseHomeValueRequest,
	parsePropertyRadarAvm,
	parsePropertyRadarSpecs,
	parsePropertyRadarSuggestion,
	extractSellerStreet,
	fetchPropertyRadarSuggestions,
	cityFromAddress,
	normalizeSellerAddress,
	pagePathFromUrl,
	propertyRadarCriteria,
	propertyRadarPropertyUrl,
	propertyRadarStreetInput,
	propertyRadarSuggestionCriteria,
	propertyRadarSuggestionUrl,
	planHomeValueAlert,
	previewSampleEstimate,
	previewSampleSpecs,
	rangeFromAvm,
	resolveHomeValueEstimate,
	selectHomeValueProvider,
	shouldWriteHomeValueLead,
	usStateFromAddress,
} from "./homeValue";
import { sellerAddressOk } from "./sellerLanding";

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

assert.deepEqual(rangeFromAvm(900000), { low: 916650, mid: 945000, high: 1011150 });
assert.equal(rangeFromAvm(12), null);
assert.equal(parsePropertyRadarAvm({ results: [{ AVM: 910000 }] }), 910000);
assert.equal(parsePropertyRadarAvm({ results: [{ AVM: "$905,000" }] }), 905000);
assert.equal(parsePropertyRadarAvm({ results: [{ EstValue: 880000 }] }), 880000);
assert.equal(parsePropertyRadarAvm({ results: [{}] }), null);
assert.equal(PROPERTYRADAR_LOOKUP_URL.includes("Purchase=1"), true);
assert.equal(PROPERTYRADAR_LOOKUP_URL.includes("Purchase=0"), false);
assert.equal(PROPERTYRADAR_LOOKUP_URL.includes("Limit=1"), true);
assert.equal(PROPERTYRADAR_LOOKUP_URL.includes("Fields=Overview"), true);

const overview = {
	results: [
		{
			AVM: 900000,
			Beds: 3,
			Baths: 2,
			SqFt: 1850,
			LotSizeAcres: 0.25,
			YearBuilt: 1978,
			LastTransferRecDate: "2018-06-12",
			LastTransferValue: 520000,
			TotalLoanBalance: 210000,
			AvailableEquity: 400000,
			FirstRate: 3.5,
			PropertyHasOpenLiens: 1,
		},
	],
};
assert.deepEqual(parsePropertyRadarSpecs(overview), {
	beds: 3,
	baths: 2,
	sqft: 1850,
	lotAcres: 0.25,
	yearBuilt: 1978,
	lastSoldYear: 2018,
	lastSoldValue: 520000,
});
assert.equal(
	formatPropertySpecs(parsePropertyRadarSpecs(overview)),
	"3 bed · 2 bath · 1,850 sq ft · Built 1978 · 0.25 ac lot · Last sold 2018 ($520K)",
);
assert.equal(parsePropertyRadarSpecs({ results: [{ Beds: 0, Baths: null, SqFt: 0 }] }), null);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|\blien\b/i.test(formatPropertySpecs(parsePropertyRadarSpecs(overview)) || ""), false);
assert.equal(JSON.stringify(parsePropertyRadarSpecs(overview)).includes("TotalLoanBalance"), false);
assert.equal(JSON.stringify(parsePropertyRadarSpecs(overview)).includes("AvailableEquity"), false);
assert.deepEqual(propertyRadarCriteria("123 Main Street, Fallbrook, CA 92028"), [
	{ name: "Address", value: ["123 Main Street"] },
	{ name: "City", value: ["Fallbrook"] },
	{ name: "State", value: ["CA"] },
	{ name: "ZipFive", value: ["92028"] },
]);
assert.equal(propertyRadarCriteria("123 Main Street, Fallbrook, CA 92028").some((item) => item.name === "SiteAddress"), false);
assert.equal(propertyRadarSuggestionUrl("420 E Fig St, Fallbrook, CA 92028").includes("/v1/suggestions/SiteAddress"), true);
assert.equal(propertyRadarSuggestionUrl("420 E Fig St, Fallbrook, CA 92028").includes("SuggestionInput="), true);
assert.equal(propertyRadarStreetInput("420 E Fig St, Fallbrook, CA 92028"), "420 E Fig St");
assert.equal(normalizeSellerAddress("4655 silent knoll drive falbrook ca"), "4655 Silent Knoll Dr Fallbrook CA");
assert.deepEqual(extractSellerStreet("4655 silent knoll drive falbrook ca"), {
	withSuffix: "4655 Silent Knoll Dr",
	withoutSuffix: "4655 Silent Knoll",
});
assert.equal(propertyRadarStreetInput("4655 silent knoll drive falbrook ca"), "4655 Silent Knoll Dr");
assert.deepEqual(extractSellerStreet("350 Congress Ave, Austin, TX 78701"), {
	withSuffix: "350 Congress Ave",
	withoutSuffix: "350 Congress",
});
assert.equal(usStateFromAddress("4657 Silent Knoll Dr, Fallbrook, CA 92028"), "CA");
assert.equal(usStateFromAddress("350 Congress Ave, Austin, TX 78701"), "TX");
assert.equal(usStateFromAddress("420 E Fig St, Fallbrook"), null);
assert.equal(usStateFromAddress("123 Main St"), null);
assert.equal(usStateFromAddress("1377 malony st san marcos ca"), "CA");
assert.equal(usStateFromAddress("1377 Maloney St, San Marcos, California"), "CA");
assert.equal(cityFromAddress("1377 malony st san marcos ca"), "San Marcos");
assert.deepEqual(propertyRadarSuggestionCriteria("420 E Fig St, Fallbrook, CA 92028"), [{ name: "State", value: ["CA"] }]);
assert.deepEqual(propertyRadarSuggestionCriteria("420 E Fig St, Fallbrook"), []);
assert.deepEqual(propertyRadarSuggestionCriteria("350 Congress Ave, Austin, TX 78701"), [{ name: "State", value: ["TX"] }]);
assert.deepEqual(propertyRadarCriteria("350 Congress Ave, Austin, TX 78701"), [
	{ name: "Address", value: ["350 Congress Ave"] },
	{ name: "City", value: ["Austin"] },
	{ name: "State", value: ["TX"] },
	{ name: "ZipFive", value: ["78701"] },
]);
assert.equal(sellerAddressOk("4657 Silent Knoll Dr, Fallbrook, CA 92028"), true);
assert.equal(sellerAddressOk("350 Congress Ave, Austin, TX 78701"), true);
assert.equal(parseHomeValueRequest({ property_address: "4657 Silent Knoll Dr, Fallbrook, CA 92028" }).ok, true);
assert.equal(parseHomeValueRequest({ property_address: "350 Congress Ave, Austin, TX 78701" }).ok, true);
assert.equal(propertyRadarPropertyUrl("P8A0E18D"), "https://api.propertyradar.com/v1/properties/P8A0E18D?Fields=Overview&Purchase=1");
assert.deepEqual(
	parsePropertyRadarSuggestion(
		{
			results: [
				{ Label: "420 E FIG ST, FALLBROOK, CA 92028", RadarIDs: ["PFIG420"], Criteria: [{ name: "City", value: ["FALLBROOK"] }] },
			],
		},
		"420 E Fig St, Fallbrook, CA 92028",
	),
	{ radarId: "PFIG420", criteria: [{ name: "City", value: ["FALLBROOK"] }], label: "420 E FIG ST, FALLBROOK, CA 92028" },
);
assert.equal(parsePropertyRadarSuggestion({ results: [] }, "420 E Fig St, Fallbrook, CA 92028"), null);

assert.equal(parsed.ok && !parsed.honeypot, true);
if (parsed.ok && !parsed.honeypot) {
	const row = homeValueLeadRow(parsed.address, parsed.attribution);
	assert.equal(row.journey.property_address, parsed.address);
	assert.equal(row.journey.source, "home_value");
	assert.equal(row.journey.page_path, "/consultation");
	assert.equal(pagePathFromUrl("https://www.thehomefront.ai/sell?hf_test=1"), "/sell");
	assert.equal(pagePathFromUrl("https://www.thehomefront.ai/consultation?offer=seller"), "/consultation");
	assert.equal(row.journey.gclid, "GCLID-SECRET-99");
	assert.equal(row.journey.gbraid, "gb");
	assert.equal(row.journey.wbraid, "wb");
	assert.equal(row.journey.utm_source, "google");
	assert.equal(row.lead_phone, "");
	assert.equal(row.NAME, "Home value request");
}

assert.equal(shouldWriteHomeValueLead({ vercelEnv: "production", hfTest: false }), true);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "preview", hfTest: false }), false);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "preview", hfTest: true }), false);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "production", hfTest: true }), true);
assert.equal(shouldWriteHomeValueLead({ vercelEnv: "production", hfDemo: "1", hfTest: false }), false);

const limiter = createRateLimiter();
const started = 1_700_000_000_000;
for (let i = 0; i < 5; i += 1) assert.equal(allowHomeValueLookup("203.0.113.9", started + i, limiter), true);
assert.equal(allowHomeValueLookup("203.0.113.9", started + 6, limiter), false);
assert.equal(allowHomeValueLookup("203.0.113.10", started + 6, limiter), true);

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
	assert.equal(queued.message?.subject, "Address-only seller lookup (PropertyRadar ready): 123 Main Street, Fallbrook, CA");
	assert.equal(queued.message?.text.includes("123 Main Street, Fallbrook, CA"), true);
	assert.equal(queued.message?.text.includes("Page: /consultation"), true);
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
assert.equal(message.subject, "Address-only seller lookup (PropertyRadar ready): 123 Main Street, Fallbrook, CA");
assert.equal(message.text.includes("Ad source: google"), true);
assert.equal(message.text.includes("Page: /consultation"), true);
assert.equal(message.html.includes("GCLID-SECRET-99"), false);

const selectParsed = parseHomeValueRequest({
	property_address: "123 Main Street, Fallbrook, CA",
	capture_only: true,
	capture_session: "session-abc-123",
	lead_id: "lead_99",
});
assert.equal(selectParsed.ok && !selectParsed.honeypot && selectParsed.captureOnly, true);
assert.equal(selectParsed.ok && !selectParsed.honeypot && selectParsed.captureSession, "session-abc-123");
assert.equal(selectParsed.ok && !selectParsed.honeypot && selectParsed.leadId, "lead_99");
assert.equal(selectParsed.ok && !selectParsed.honeypot && selectParsed.captureTrigger, "autocomplete");

async function assertProviders() {
	clearHomeValueLookupCache();
	const previewResolved = await resolveHomeValueEstimate("123 Main Street, Fallbrook, CA", { VERCEL_ENV: "preview" });
	assert.equal(previewResolved.provider, "preview");
	assert.equal(previewResolved.estimate?.mid, 875000);
	assert.equal(previewResolved.specsLine, formatPropertySpecs(previewSampleSpecs()));

	const productionResolved = await resolveHomeValueEstimate("123 Main Street, Fallbrook, CA", { VERCEL_ENV: "production" });
	assert.equal(productionResolved.provider, "none");
	assert.equal(productionResolved.estimate, null);

	const called: string[] = [];
	const radar = await resolveHomeValueEstimate(
		"123 Main Street, Fallbrook, CA",
		{ PROPERTYRADAR_API_KEY: "radar-key", VERCEL_ENV: "production" },
		async (input) => {
			called.push(String(input));
			if (String(input).includes("/suggestions/SiteAddress")) {
				return new Response(
					JSON.stringify({
						results: [{ Label: "123 MAIN STREET, FALLBROOK, CA 92028", RadarIDs: ["PTEST123"], Criteria: [{ name: "City", value: ["FALLBROOK"] }] }],
					}),
					{ status: 200 },
				);
			}
			return new Response(JSON.stringify(overview), { status: 200 });
		},
	);
	assert.equal(called.some((url) => url.includes("/suggestions/SiteAddress")), true);
	assert.equal(called.some((url) => url.includes("/v1/properties/PTEST123") && url.includes("Purchase=1") && url.includes("Fields=Overview")), true);
	assert.equal(called.some((url) => url.includes("rentcast")), false);
	assert.equal(radar.provider, "propertyradar");
	assert.deepEqual(radar.estimate, { low: 916650, mid: 945000, high: 1011150 });
	assert.equal(radar.specsLine, "3 bed · 2 bath · 1,850 sq ft · Built 1978 · 0.25 ac lot · Last sold 2018 ($520K)");
	const publicJson = JSON.stringify(homeValueResponse({ address: "123 Main Street, Fallbrook, CA", ...radar }));
	assert.equal(publicJson.includes("TotalLoanBalance"), false);
	assert.equal(publicJson.includes("AvailableEquity"), false);
	assert.equal(/\bmortgage\b|\bloan\b|\blien\b/i.test(publicJson), false);

	let purchases = 0;
	const cached = await fetchPropertyRadarLookup("123 Main Street, Fallbrook, CA", "radar-key", async () => {
		purchases += 1;
		return new Response(JSON.stringify(overview), { status: 200 });
	});
	assert.equal(purchases, 0);
	assert.equal(cached.estimate?.mid, 945000);

	clearHomeValueLookupCache();
	const criteriaCalls: string[] = [];
	const byCriteria = await fetchPropertyRadarLookup("55 Oak Street, Fallbrook, CA", "radar-key", async (input, init) => {
		criteriaCalls.push(String(input));
		if (String(input).includes("/suggestions/SiteAddress")) {
			return new Response(
				JSON.stringify({
					results: [{ Label: "55 OAK STREET, FALLBROOK, CA", RadarIDs: [], Criteria: [{ name: "Address", value: ["55 OAK ST"] }, { name: "City", value: ["FALLBROOK"] }] }],
				}),
				{ status: 200 },
			);
		}
		const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: { name: string }[] };
		assert.equal(body.Criteria?.some((item) => item.name === "Address"), true);
		return new Response(JSON.stringify(overview), { status: 200 });
	});
	assert.equal(criteriaCalls.some((url) => url.includes("Limit=1") && url.includes("Purchase=1")), true);
	assert.equal(byCriteria.estimate?.mid, 945000);

	clearHomeValueLookupCache();
	const streetRetry: string[] = [];
	const streetHit = await fetchPropertyRadarLookup("88 Cedar Street, Fallbrook, CA 92028", "radar-key", async (input) => {
		streetRetry.push(String(input));
		if (String(input).includes("/suggestions/SiteAddress")) {
			if (!String(input).includes("SuggestionInput=88+Cedar&")) {
				return new Response(JSON.stringify({ results: [] }), { status: 200 });
			}
			return new Response(
				JSON.stringify({ results: [{ Label: "88 CEDAR STREET, FALLBROOK, CA 92028", RadarIDs: ["PCEDAR88"] }] }),
				{ status: 200 },
			);
		}
		return new Response(JSON.stringify(overview), { status: 200 });
	});
	assert.equal(streetRetry.some((url) => url.includes("SuggestionInput=88+Cedar&") || url.includes("SuggestionInput=88+Cedar+Street&")), true);
	assert.equal(streetRetry.some((url) => url.includes("/v1/properties/PCEDAR88")), true);
	assert.equal(streetHit.estimate?.mid, 945000);

	clearHomeValueLookupCache();
	const fallbackCalls: string[] = [];
	const fallback = await fetchPropertyRadarLookup("77 Pine Street, Fallbrook, CA 92028", "radar-key", async (input, init) => {
		fallbackCalls.push(String(input));
		if (String(input).includes("/suggestions/SiteAddress")) {
			return new Response(JSON.stringify({ results: [] }), { status: 200 });
		}
		const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: { name: string; value: string[] }[] };
		assert.deepEqual(body.Criteria, propertyRadarCriteria("77 Pine Street, Fallbrook, CA 92028"));
		return new Response(JSON.stringify(overview), { status: 200 });
	});
	assert.equal(fallbackCalls.some((url) => url.includes("/v1/properties?")), true);
	assert.equal(fallback.estimate?.mid, 945000);

	clearHomeValueLookupCache();
	const failed = await fetchPropertyRadarEstimate("123 Main Street, Fallbrook, CA", "radar-key", async (input) => {
		if (String(input).includes("/suggestions/SiteAddress")) {
			return new Response(JSON.stringify({ results: [{ Label: "123 MAIN STREET, FALLBROOK, CA", RadarIDs: ["PTEST123"] }] }), { status: 200 });
		}
		return new Response("nope", { status: 500 });
	});
	assert.equal(failed, null);

	clearHomeValueLookupCache();
	const caSuggest = await fetchPropertyRadarSuggestions(
		"4657 Silent Knoll Dr, Fallbrook, CA 92028",
		"radar-key",
		async (input, init) => {
			assert.equal(String(input).includes("/v1/suggestions/SiteAddress"), true);
			const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: { name: string; value: string[] }[] };
			assert.deepEqual(body.Criteria, [{ name: "State", value: ["CA"] }]);
			return new Response(
				JSON.stringify({
					results: [{ Label: "4657 SILENT KNOLL DR, FALLBROOK, CA 92028", RadarIDs: ["PSILENT57"], Criteria: [{ name: "City", value: ["FALLBROOK"] }] }],
				}),
				{ status: 200 },
			);
		},
	);
	assert.equal(caSuggest[0]?.address, "4657 Silent Knoll Dr, Fallbrook, CA 92028");
	assert.equal(caSuggest[0]?.radarId, "PSILENT57");

	const txSuggest = await fetchPropertyRadarSuggestions(
		"350 Congress Ave, Austin, TX 78701",
		"radar-key",
		async (input, init) => {
			assert.equal(String(input).includes("/v1/suggestions/SiteAddress"), true);
			const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: { name: string; value: string[] }[] };
			assert.deepEqual(body.Criteria, [{ name: "State", value: ["TX"] }]);
			assert.equal(JSON.stringify(body).includes('"CA"'), false);
			return new Response(
				JSON.stringify({
					results: [{ Label: "350 CONGRESS AVE, AUSTIN, TX 78701", RadarIDs: ["PAUSTIN350"], Criteria: [{ name: "State", value: ["TX"] }] }],
				}),
				{ status: 200 },
			);
		},
	);
	assert.equal(txSuggest[0]?.address.includes("Austin"), true);
	assert.equal(txSuggest[0]?.address.includes("TX"), true);
	assert.equal(txSuggest[0]?.radarId, "PAUSTIN350");

	const nationwideSuggest = await fetchPropertyRadarSuggestions("4657 Silent Knoll", "radar-key", async (_input, init) => {
		const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: unknown };
		assert.equal(body.Criteria, undefined);
		return new Response(
			JSON.stringify({
				results: [
					{ Label: "4657 SILENT KNOLL DR, FALLBROOK, CA 92028", RadarIDs: ["PSILENT57"] },
					{ Label: "4657 SILENT KNOLL DR, AUSTIN, TX 78701", RadarIDs: ["PTXKNOLL"] },
				],
			}),
			{ status: 200 },
		);
	});
	assert.equal(nationwideSuggest.some((item) => item.radarId === "PSILENT57"), true);
	assert.equal(nationwideSuggest.some((item) => item.radarId === "PTXKNOLL"), true);

	clearHomeValueLookupCache();
	const caLookup = await fetchPropertyRadarLookup(
		"4657 Silent Knoll Dr, Fallbrook, CA 92028",
		"radar-key",
		async (input) => {
			if (String(input).includes("/suggestions/SiteAddress")) {
				return new Response(
					JSON.stringify({ results: [{ Label: "4657 SILENT KNOLL DR, FALLBROOK, CA 92028", RadarIDs: ["PSILENT57"] }] }),
					{ status: 200 },
				);
			}
			assert.equal(String(input).includes("/v1/properties/PSILENT57"), true);
			return new Response(JSON.stringify({ results: [{ AVM: 910000, Beds: 3, Baths: 2, SqFt: 1850 }] }), { status: 200 });
		},
	);
	assert.equal(caLookup.estimate?.mid, 955500);

	clearHomeValueLookupCache();
	const txLookup = await fetchPropertyRadarLookup(
		"350 Congress Ave, Austin, TX 78701",
		"radar-key",
		async (input) => {
			if (String(input).includes("/suggestions/SiteAddress")) {
				return new Response(
					JSON.stringify({ results: [{ Label: "350 CONGRESS AVE, AUSTIN, TX 78701", RadarIDs: ["PAUSTIN350"] }] }),
					{ status: 200 },
				);
			}
			assert.equal(String(input).includes("/v1/properties/PAUSTIN350"), true);
			return new Response(JSON.stringify({ results: [{ AVM: 640000, Beds: 2, Baths: 2, SqFt: 1100 }] }), { status: 200 });
		},
	);
	assert.equal(txLookup.estimate?.mid, 672000);

	const malonyCalls: string[] = [];
	const malonySuggest = await fetchPropertyRadarSuggestions(
		"1377 malony st san marcos ca",
		"radar-key",
		async (input, init) => {
			malonyCalls.push(String(input));
			const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: { name: string; value: string[] }[] };
			assert.deepEqual(body.Criteria, [{ name: "State", value: ["CA"] }]);
			const decoded = decodeURIComponent(String(input).replace(/\+/g, " "));
			if (decoded.includes("Maloney") || decoded.includes("1377 San Marcos")) {
				return new Response(
					JSON.stringify({
						results: [{
							Label: "1377 MALONEY ST, SAN MARCOS, CA 92069",
							RadarIDs: ["P161CE70"],
							Criteria: [
								{ name: "City", value: ["SAN MARCOS"] },
								{ name: "State", value: ["CA"] },
							],
						}],
					}),
					{ status: 200 },
				);
			}
			return new Response(
				JSON.stringify({
					results: [
						{ Label: "123 MALONY ST, PITTSBURG, TX 75686", RadarIDs: ["PD05605E"], Criteria: [{ name: "State", value: ["TX"] }] },
						{ Label: "MALONY RD, DELAWARE, OH 43015", RadarIDs: ["PB98C8CD"], Criteria: [{ name: "State", value: ["OH"] }] },
					],
				}),
				{ status: 200 },
			);
		},
	);
	assert.equal(malonySuggest[0]?.address, "1377 Maloney St, San Marcos, CA 92069");
	assert.equal(malonySuggest[0]?.radarId, "P161CE70");
	assert.equal(malonySuggest.some((item) => /TX|OH/.test(item.address)), false);
	assert.equal(malonyCalls.length <= 6, true);
	assert.equal(malonyCalls.some((url) => decodeURIComponent(url.replace(/\+/g, " ")).includes("Maloney") || decodeURIComponent(url.replace(/\+/g, " ")).includes("1377 San Marcos")), true);

	clearHomeValueLookupCache();
	const malonyLookup = await fetchPropertyRadarLookup(
		"1377 malony st san marcos ca",
		"radar-key",
		async (input) => {
			const decoded = decodeURIComponent(String(input).replace(/\+/g, " "));
			if (String(input).includes("/suggestions/SiteAddress")) {
				if (decoded.includes("Maloney") || decoded.includes("1377 San Marcos")) {
					return new Response(
						JSON.stringify({
							results: [{ Label: "1377 MALONEY ST, SAN MARCOS, CA 92069", RadarIDs: ["P161CE70"], Criteria: [{ name: "State", value: ["CA"] }, { name: "City", value: ["SAN MARCOS"] }] }],
						}),
						{ status: 200 },
					);
				}
				return new Response(
					JSON.stringify({
						results: [{ Label: "123 MALONY ST, PITTSBURG, TX 75686", RadarIDs: ["PD05605E"], Criteria: [{ name: "State", value: ["TX"] }] }],
					}),
					{ status: 200 },
				);
			}
			assert.equal(String(input).includes("/v1/properties/P161CE70"), true);
			return new Response(JSON.stringify({ results: [{ AVM: 875000, Beds: 3, Baths: 2, SqFt: 1600 }] }), { status: 200 });
		},
	);
	assert.equal(malonyLookup.estimate?.mid, 918750);

	const source = await import("node:fs").then((fs) => fs.readFileSync(new URL("./homeValue.ts", import.meta.url), "utf8"));
	assert.equal(source.includes("RENTCAST"), false);
	assert.equal(source.toLowerCase().includes("rentcast"), false);
	assert.equal(source.toLowerCase().includes("redfin"), false);
	assert.equal(source.includes("Purchase=0"), false);
	assert.equal(source.includes("Purchase=1"), true);
	assert.equal(source.includes("/v1/suggestions/SiteAddress"), true);
	assert.equal(source.includes('state ? state[1] : "CA"'), false);
	assert.equal(source.includes("californiaSuggestions"), false);
}

assertProviders()
	.then(() => {
		console.log("homeValue tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
