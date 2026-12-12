import { strict as assert } from "node:assert";
import { educationQuizStillShown, fitsFor, FIT_FOLLOW_UP } from "./eligibility";
import { mloActiveForBuild } from "../people/leader";

const base = {
  paths: [] as const,
  veteran: false,
  age62: false,
  primaryResidence: false,
  meaningfulEquity: false,
};

const reverse = fitsFor({
  ...base,
  paths: ["reverse"],
  age62: true,
  primaryResidence: true,
  meaningfulEquity: true,
});
assert.equal(reverse.some((fit) => fit.name === "Reverse mortgage (HECM)"), true);

const tooYoung = fitsFor({ ...base, paths: ["reverse"], age62: false, primaryResidence: true, meaningfulEquity: true });
assert.equal(tooYoung.length, 0);

const va = fitsFor({ ...base, paths: ["va"], veteran: true });
assert.equal(va[0]?.because.includes("VA loans may allow no down payment for eligible buyers."), true);

const text = [...reverse, ...va].map((fit) => fit.because).join(" ") + FIT_FOLLOW_UP;
assert.equal(/\$\d|\bAPR\b|monthly payment|loan amount|pre-approval|loan application/i.test(text), false);
assert.equal(educationQuizStillShown(true, null), true);
assert.equal(educationQuizStillShown(true, "lender-1"), false);
assert.equal(mloActiveForBuild(false), false);

console.log("eligibility checks passed");
