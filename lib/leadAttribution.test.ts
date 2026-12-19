import { strict as assert } from "node:assert";
import { LEAD_ATTRIBUTION_KEYS, attributionFromSearch, attributionWithLanding } from "./leadAttribution";

const search = "?utm_source=google&utm_medium=cpc&utm_campaign=fallbrook&utm_content=buyer&utm_term=citro%20fallbrook&gclid=GCLID-SECRET-99&gbraid=gb&wbraid=wb&gad_campaignid=1&gad_source=1&hf_test=1&name=Ada";
const attribution = attributionFromSearch(search);

for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid"]) {
	assert.equal(LEAD_ATTRIBUTION_KEYS.includes(key as (typeof LEAD_ATTRIBUTION_KEYS)[number]), true);
	assert.ok(attribution[key], key);
}
assert.equal(attribution.gclid, "GCLID-SECRET-99");
assert.equal(attribution.gbraid, "gb");
assert.equal(attribution.wbraid, "wb");
assert.equal(attribution.utm_term, "citro fallbrook");
assert.equal(attribution.hf_test, "1");
assert.equal("name" in attribution, false);
assert.equal(attributionFromSearch("?gclid=abc").hf_test, undefined);
const filled = attributionWithLanding("?offer=buyer", { gbraid: "GBRAID1", wbraid: "WBRAID1", gclid: "STORED" });
assert.equal(filled.gbraid, "GBRAID1");
assert.equal(filled.wbraid, "WBRAID1");
assert.equal(filled.gclid, "STORED");
const liveWins = attributionWithLanding("?gbraid=LIVE", { gbraid: "STORED" });
assert.equal(liveWins.gbraid, "LIVE");

console.log("leadAttribution tests passed");
