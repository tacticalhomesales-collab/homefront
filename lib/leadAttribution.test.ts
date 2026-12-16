import { strict as assert } from "node:assert";
import { LEAD_ATTRIBUTION_KEYS, attributionFromSearch, attributionWithLanding } from "./leadAttribution";

const search = "?utm_source=google&utm_medium=cpc&utm_campaign=fallbrook&utm_content=buyer&utm_term=citro%20fallbrook&gclid=GCLID-SECRET-99&gbraid=gb&wbraid=wb&gad_campaignid=1&gad_source=1&hf_test=1&name=Ada";
const attribution = attributionFromSearch(search);

for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid"]) {
	assert.equal(LEAD_ATTRIBUTION_KEYS.includes(key as (typeof LEAD_ATTRIBUTION_KEYS)[number]), true);
	assert.ok(attribution[key], key);
}
assert.equal(attribution.gclid, "GCLID-SECRET-99");
assert.equal(attribution.utm_term, "citro fallbrook");
assert.equal(attribution.hf_test, "1");
assert.equal("name" in attribution, false);
assert.equal(attributionFromSearch("?gclid=abc").hf_test, undefined);

const carried = attributionWithLanding("?offer=seller", {
	utm_source: "email",
	utm_medium: "email",
	utm_campaign: "seller_day4",
	gclid: "CLICK",
	lid: "HF-TEST1",
});
assert.equal(carried.utm_campaign, "seller_day4");
assert.equal(carried.gclid, "CLICK");
assert.equal("lid" in carried, false);
assert.equal(carried.hf_test, undefined);
const liveWins = attributionWithLanding("?utm_campaign=live&hf_test=1", { utm_campaign: "stored", utm_source: "email" });
assert.equal(liveWins.utm_campaign, "live");
assert.equal(liveWins.utm_source, "email");
assert.equal(liveWins.hf_test, "1");

console.log("leadAttribution tests passed");
