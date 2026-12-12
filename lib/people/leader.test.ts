import { strict as assert } from "node:assert";
import { LEADER_PARAGRAPHS, MLO_ACTIVE, leaderMortgageLine, mloActiveForBuild } from "./leader";

const bio = LEADER_PARAGRAPHS.join(" ");
assert.equal(LEADER_PARAGRAPHS.length, 1);
assert.equal(bio.startsWith("Kienan Wubs is a retired Marine Corps engineer"), true);
assert.equal(bio.includes("he's helped clients since 2016"), true);
assert.equal(bio.endsWith("Southwest Riverside County."), true);
assert.equal(/clearance/i.test(bio), false);
assert.equal(/NMLS|Mortgage Loan Originator/i.test(bio), false);
assert.equal(MLO_ACTIVE, false);
assert.equal(mloActiveForBuild(false), false);
assert.equal(leaderMortgageLine(mloActiveForBuild(false)), "Mortgage services, coming in 2027");
assert.equal(mloActiveForBuild(true), true);
assert.equal(leaderMortgageLine(mloActiveForBuild(true)), "Mortgage Loan Originator · NMLS #2903501");

console.log("leader profile checks passed");
