import { strict as assert } from "node:assert";
import { FOUNDER_NAME, FOUNDER_PARAGRAPHS, FOUNDER_ROLE, HOME_HEADLINE, HOME_KIENAN_NOTE, HOME_SUBTEXT, HOME_TRUST } from "./homeIntro";
import { SMS_DRAFTS } from "./smsLink";

const copy = [HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST, FOUNDER_NAME, FOUNDER_ROLE, ...FOUNDER_PARAGRAPHS].join("\n");

assert.equal(HOME_HEADLINE, "Sell with confidence. Buy with a plan.");
assert.equal(HOME_SUBTEXT, "For buyers and sellers in North San Diego County.");
assert.equal(/veteran-led/i.test(HOME_SUBTEXT), false);
assert.equal(HOME_TRUST.startsWith("Marine veteran-led team"), true);
assert.equal(/sell without the stress/i.test(copy), false);
assert.equal(/gunnery|gunny|gysgt/i.test(copy), false);
assert.equal(/local realtor/i.test(copy), false);
assert.equal(/\bmortgage\b|\bloan\b|\bnmls\b|\brate\b/i.test(copy), false);
assert.equal(/no contract/i.test(copy), false);
assert.equal(/contractor/i.test(copy), false);
assert.equal(HOME_TRUST, "Marine veteran-led team · Serving North County since 2016");
assert.equal(HOME_TRUST.includes("Rated 5.0"), false);
assert.equal(HOME_TRUST.includes("on Google"), false);
assert.equal(HOME_TRUST.includes("since 2016"), true);
assert.equal(FOUNDER_ROLE, "Team Lead, DRE #02044387");
assert.equal(FOUNDER_PARAGRAPHS.length >= 2 && FOUNDER_PARAGRAPHS.length <= 3, true);
assert.equal(copy.includes("HomeFront Realty Group"), true);
assert.equal(copy.includes("TheHomeFront.ai"), true);
assert.equal(copy.includes("Camp Pendleton"), true);
assert.equal(
	HOME_KIENAN_NOTE,
	"Retired Marine Corps engineer who has helped clients since 2016. Leads HomeFront Realty Group in Fallbrook, is a licensed loan originator, and serves as CEO and founder of One West General Contracting.",
);
assert.equal(/gunnery|gunny|gysgt/i.test(HOME_KIENAN_NOTE), false);
assert.equal(/\bnmls\b/i.test(HOME_KIENAN_NOTE), false);

for (const draft of Object.values(SMS_DRAFTS)) {
	assert.equal(/\b(homefront|kienan|wubs)\b/i.test(draft), false);
	assert.equal(draft.startsWith("Hi HomeFront"), false);
}

console.log("home intro tests passed");
