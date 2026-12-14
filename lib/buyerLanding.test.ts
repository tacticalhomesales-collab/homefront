import { strict as assert } from "node:assert";
import { BUYER_ADDRESS_DRAFT, buyerHeadline, buyerPlaceName } from "./buyerLanding";

assert.equal(buyerPlaceName(undefined), "North County");
assert.equal(buyerPlaceName("temecula"), "Temecula");
assert.equal(buyerPlaceName("oceanside"), "Oceanside");
assert.equal(buyerPlaceName("fallbrook"), "Fallbrook");
assert.equal(buyerPlaceName("san marcos"), "San Marcos");
assert.equal(buyerPlaceName("fall-brook"), "Fall-Brook");
assert.equal(buyerPlaceName("Temecula123!!!"), "Temecula");
assert.equal(buyerPlaceName("a".repeat(80)).length <= 30, true);
assert.equal(buyerHeadline("Temecula"), "Found a home in Temecula?");
assert.equal(buyerHeadline("North County"), "Found a home in North County?");
assert.equal(BUYER_ADDRESS_DRAFT, "Hi, I found a home I'd like to see.");
assert.equal(/\b(homefront|kienan|wubs)\b/i.test(BUYER_ADDRESS_DRAFT), false);
assert.equal(BUYER_ADDRESS_DRAFT.startsWith("Hi HomeFront"), false);

console.log("buyerLanding tests passed");
