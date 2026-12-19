import { strict as assert } from "node:assert";
import { createRateLimiter } from "./chatRateLimit";
import { allowAddressSuggest, parseAddressSuggestQuery, resolveAddressSuggestions } from "./addressSuggest";
import {
	fetchPropertyRadarLookup,
	formatSuggestionAddress,
	listPropertyRadarSuggestions,
	parseHomeValueRequest,
	parseRadarId,
	clearHomeValueLookupCache,
} from "./homeValue";

assert.equal(parseAddressSuggestQuery("220").ok, false);
assert.equal(parseAddressSuggestQuery("220 ").ok, false);
const parsedQuery = parseAddressSuggestQuery("  220 E Fig  ");
assert.equal(parsedQuery.ok && parsedQuery.query, "220 E Fig");

assert.equal(parseRadarId("PFIG220"), "PFIG220");
assert.equal(parseRadarId("bad id"), null);
assert.equal(parseRadarId("x"), null);

const home = parseHomeValueRequest({
	property_address: "220 E Fig St, Fallbrook, CA 92028",
	radar_id: "PFIG220",
});
assert.equal(home.ok && !home.honeypot && home.radarId, "PFIG220");
const ignored = parseHomeValueRequest({
	property_address: "220 E Fig St, Fallbrook, CA 92028",
	radar_id: "not a radar id",
});
assert.equal(ignored.ok && !ignored.honeypot && ignored.radarId, null);

assert.equal(formatSuggestionAddress("220 E FIG ST, FALLBROOK, CA 92028"), "220 E Fig St, Fallbrook, CA 92028");
assert.equal(formatSuggestionAddress("4651 SILENT KNOLL DR, FALLBROOK, CA 92028"), "4651 Silent Knoll Dr, Fallbrook, CA 92028");

const listed = listPropertyRadarSuggestions({
	results: [
		{
			Label: "220 E FIG ST, FALLBROOK, CA 92028",
			RadarIDs: ["PFIG220"],
			Criteria: [
				{ name: "SiteAddress", value: ["220 E FIG ST"] },
				{ name: "City", value: ["FALLBROOK"] },
			],
		},
		{ Label: "222 E FIG ST, FALLBROOK, CA 92028", RadarIDs: ["PFIG222"] },
	],
});
assert.equal(listed.length, 2);
assert.equal(listed[0]?.address, "220 E Fig St, Fallbrook, CA 92028");
	assert.equal(listed[0]?.radarId, "PFIG220");
	assert.equal(listed[1]?.radarId, "PFIG222");
assert.equal(listed[0]?.criteria?.some((item) => item.name === "SiteAddress"), false);
assert.equal(listed[0]?.criteria?.some((item) => item.name === "City"), true);

const limiter = createRateLimiter();
const started = 1_700_000_000_000;
for (let i = 0; i < 40; i += 1) assert.equal(allowAddressSuggest("203.0.113.20", started + i, limiter), true);
assert.equal(allowAddressSuggest("203.0.113.20", started + 41, limiter), false);

async function assertSuggestAndRadarLookup() {
	const suggestions = await resolveAddressSuggestions("220 E Fig", "radar-key", async (input) => {
		assert.equal(String(input).includes("/v1/suggestions/SiteAddress"), true);
		assert.equal(String(input).includes("Purchase="), false);
		return new Response(
			JSON.stringify({
				results: [{ Label: "220 E FIG ST, FALLBROOK, CA 92028", RadarIDs: ["PFIG220"], Criteria: [{ name: "City", value: ["FALLBROOK"] }] }],
			}),
			{ status: 200 },
		);
	});
	assert.equal(suggestions[0]?.radarId, "PFIG220");

	clearHomeValueLookupCache();
	const called: string[] = [];
	const lookup = await fetchPropertyRadarLookup(
		"220 E Fig St, Fallbrook, CA 92028",
		"radar-key",
		async (input) => {
			called.push(String(input));
			return new Response(JSON.stringify({ results: [{ AVM: 715838, Beds: 3, Baths: 2, SqFt: 1349 }] }), { status: 200 });
		},
		"PFIG220",
	);
	assert.equal(called.length, 1);
	assert.equal(called[0]?.includes("/v1/properties/PFIG220"), true);
	assert.equal(called[0]?.includes("Purchase=1"), true);
	assert.equal(called.some((url) => url.includes("/suggestions/")), false);
	assert.equal(lookup.estimate?.mid, 715838);
	assert.equal(lookup.specsLine?.includes("3 bed"), true);
}

assertSuggestAndRadarLookup()
	.then(() => {
		console.log("address suggest tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
