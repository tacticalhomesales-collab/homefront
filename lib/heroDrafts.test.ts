import { strict as assert } from "node:assert";
import { HERO_DRAFTS, heroDraftFromSearch } from "./heroDrafts";
import { HOME_TRUST } from "./homeIntro";

assert.equal(heroDraftFromSearch(""), null);
assert.equal(heroDraftFromSearch("?hf_test=1"), null);
assert.equal(heroDraftFromSearch("?draft=a"), "a");
assert.equal(heroDraftFromSearch("draft=b"), "b");
assert.equal(heroDraftFromSearch("?draft=d"), "d");
assert.equal(heroDraftFromSearch("?draft=e&hf_test=1"), "e");
assert.equal(heroDraftFromSearch("?draft=f"), "f");
assert.equal(heroDraftFromSearch("?draft=nope"), null);
assert.equal(HERO_DRAFTS.d.headline, "Sell with confidence.\nBuy with a plan.");
assert.equal(HERO_DRAFTS.e.headline, HERO_DRAFTS.d.headline);
assert.equal(HERO_DRAFTS.f.headline, "Your North County home plan starts here.");
assert.equal(HERO_DRAFTS.d.image, "/photos/hero-d3.jpg");

const banned = /gunnery|gunny|gysgt|no contract|no pressure|mortgage|\bloan\b|\bnmls\b|testimonial|hurry|limited time|act now/i;
const yearRange = /\b20\d\d\s*[-–]\s*20\d\d/;

for (const draft of Object.values(HERO_DRAFTS)) {
	const copy = `${draft.headline}\n${draft.subtext}\n${draft.trust}`;
	assert.equal(banned.test(copy), false, draft.id);
	assert.equal(yearRange.test(copy), false, draft.id);
	assert.equal(draft.trust, HOME_TRUST);
	assert.equal(draft.image.startsWith("/photos/"), true);
	assert.equal(
		draft.source.startsWith("https://www.pexels.com/photo/") || draft.source.startsWith("https://unsplash.com/") || draft.source === "repo:/photos/hero-d3.jpg",
		true,
	);
	assert.equal(/5,000|billion|award|best |#1/i.test(copy), false, draft.id);
}

console.log("hero draft tests passed");
