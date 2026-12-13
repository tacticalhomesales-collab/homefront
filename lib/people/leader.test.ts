import { strict as assert } from "node:assert";
import { BROKERED_BY_LINE, LEADER_PARAGRAPHS, LEADER_TEAM_LINE, MLO_ACTIVE, NATIONWIDE_EDUCATION_LINE, REALTY_HOME_LINE, leaderFooter, leaderMortgageLine, leaderTitleLines, mloActiveForBuild } from "./leader";

const bio = LEADER_PARAGRAPHS.join(" ");
assert.equal(LEADER_PARAGRAPHS.length, 1);
assert.equal(bio.startsWith("Kienan Wubs is a retired Marine Corps engineer"), true);
assert.equal(bio.includes("including multiple combat deployments"), true);
assert.equal(bio.includes("he's helped clients since 2016"), true);
assert.equal(/NMLS|DRE #/i.test(bio), false);
assert.equal(bio.endsWith("Southwest Riverside County."), true);
assert.equal(/clearance/i.test(bio), false);
assert.equal(/NMLS|Mortgage Loan Originator/i.test(bio), false);
assert.equal(MLO_ACTIVE, false);
assert.equal(mloActiveForBuild(false), false);
assert.equal(leaderMortgageLine(mloActiveForBuild(false)), "Mortgage services, coming in 2027");
assert.equal(mloActiveForBuild(true), true);
assert.equal(
  leaderMortgageLine(mloActiveForBuild(true)),
  "He is also a Mortgage Loan Originator, so clients can plan their purchase and financing with one team."
);
assert.equal(/NMLS|DRE #/i.test(leaderMortgageLine(true)), false);
assert.equal(leaderFooter(false).includes("DRE #02044387"), true);
assert.equal(leaderFooter(false).includes("NMLS"), false);
assert.equal(leaderFooter(true).includes("DRE #02044387"), true);
assert.equal(leaderFooter(true).includes("NMLS"), false);
assert.equal(leaderFooter(true), "Kienan Wubs · DRE #02044387 · Brokered by Stemmerman Realty Group · Equal Housing Opportunity");
assert.deepEqual(leaderTitleLines(mloActiveForBuild(false)), [
  "Founder & CEO, TheHomeFront.ai",
  "Team Lead, HomeFront Realty Group",
]);
assert.deepEqual(leaderTitleLines(mloActiveForBuild(true)), [
  "Founder & CEO, TheHomeFront.ai",
  "Licensed Mortgage Loan Originator",
  "Team Lead, HomeFront Realty Group",
]);
assert.equal(LEADER_TEAM_LINE.includes("at Stemmerman"), false);
assert.equal(BROKERED_BY_LINE, "Brokered by Stemmerman Realty Group");
assert.equal(leaderTitleLines(true).some((line) => /NMLS|DRE #/i.test(line)), false);
assert.equal(NATIONWIDE_EDUCATION_LINE, "TheHomeFront.ai is a nationwide home buying and real estate education service.");
assert.equal(REALTY_HOME_LINE, "HomeFront Realty Group is based in Fallbrook, CA.");
assert.equal(/NMLS|DRE #|represent clients outside/i.test(NATIONWIDE_EDUCATION_LINE + REALTY_HOME_LINE), false);

console.log("leader profile checks passed");
