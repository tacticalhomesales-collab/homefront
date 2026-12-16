import { strict as assert } from "node:assert";
import { HERO_DRAFTS, heroDraftFromSearch } from "./heroDrafts";
import { HOME_TRUST } from "./homeIntro";

assert.equal(heroDraftFromSearch(""), null);
assert.equal(heroDraftFromSearch("?hf_test=1"), null);
assert.equal(heroDraftFromSearch("?draft=a"), "a");
assert.equal(heroDraftFromSearch("draft=b"), "b");
assert.equal(heroDraftFromSearch("?draft=nope"), null);

const banned = /gunnery|gunny|gysgt|no contract|no pressure|mortgage|\bloan\b|\bnmls\b|testimonial|hurry|limited time|act now/i;
const yearRange = /\b20\d\d\s*[-–]\s*20\d\d/;

for (const draft of Object.values(HERO_DRAFTS)) {
	const copy = `${draft.headline}\n${draft.subtext}\n${draft.trust}`;
	assert.equal(banned.test(copy), false, draft.id);
	assert.equal(yearRange.test(copy), false, draft.id);
	assert.equal(draft.trust, HOME_TRUST);
	assert.equal(draft.image.startsWith("/photos/hero-draft-"), true);
	assert.equal(draft.source.startsWith("https://www.pexels.com/photo/"), true);
}

console.log("hero draft tests passed");
