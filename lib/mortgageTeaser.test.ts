import { strict as assert } from "node:assert";
import { MORTGAGE_TEASER_LINE, mortgageTeaserText } from "./mortgageTeaser";

assert.equal(mortgageTeaserText(false, undefined), MORTGAGE_TEASER_LINE);
assert.equal(mortgageTeaserText(true, undefined), "Mortgage services coming in 2027 · Kienan Wubs, NMLS #2903501");
assert.equal(mortgageTeaserText(true, "0"), null);
assert.equal(mortgageTeaserText(false, "off"), null);
assert.equal(/rate|loan|VA/i.test(mortgageTeaserText(true, undefined) ?? ""), false);

console.log("mortgageTeaser tests passed");
