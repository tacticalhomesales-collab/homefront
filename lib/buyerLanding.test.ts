import { strict as assert } from "node:assert";
import { BUYER_ADDRESS_DRAFT, buyerHeadline, buyerInitialAreas, buyerPlaceName, buyerRequestNotes } from "./buyerLanding";
import { areaFromNotes, budgetFromNotes } from "./leadAlert";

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
assert.equal(BUYER_ADDRESS_DRAFT, "Hi, I'd like 3 homes that fit my area and budget.");
assert.equal(/\b(homefront|kienan|wubs)\b/i.test(BUYER_ADDRESS_DRAFT), false);
assert.equal(BUYER_ADDRESS_DRAFT.startsWith("Hi HomeFront"), false);
const notes = buyerRequestNotes(["Fallbrook", "Oceanside"], "$500K–$700K");
assert.equal(areaFromNotes(notes), "Fallbrook, Oceanside");
assert.equal(budgetFromNotes(notes), "$500K–$700K");
assert.deepEqual(buyerInitialAreas(undefined, "pcs_camp_pendleton"), ["Camp Pendleton area"]);
assert.deepEqual(buyerInitialAreas("temecula", undefined), ["Temecula"]);
assert.deepEqual(buyerInitialAreas(undefined, "sitelink_text"), []);

console.log("buyerLanding tests passed");
