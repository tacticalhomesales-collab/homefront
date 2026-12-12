import { strict as assert } from "node:assert";
import { answersFromQuery, answersToQuery, matchFinderPrograms, type FinderAnswers } from "./programs";
import { isProductionRuntime } from "../demoMode";

const fallbrookVeteran: FinderAnswers = {
  goal: "buy",
  area: "fallbrook",
  timeline: "1-3",
  firstTime: "yes",
  service: "veteran",
};

const ids = (answers: FinderAnswers) => matchFinderPrograms(answers).map((program) => program.id);

assert.deepEqual(ids(fallbrookVeteran), ["va-home-loan", "calvet", "calhfa-myhome", "sd-county-dpa"]);

assert.deepEqual(
  ids({ goal: "sell", area: "oceanside", timeline: "exploring", firstTime: "no", service: "neither" }),
  ["seller-credit"]
);

assert.deepEqual(
  ids({ goal: "both", area: "temecula", timeline: "now", firstTime: "yes", service: "veteran" }).sort(),
  ["va-home-loan", "calvet", "calhfa-myhome", "riverside-dpa", "seller-credit"].sort()
);

assert.deepEqual(
  ids({ goal: "buy", area: "escondido", timeline: "3-6", firstTime: "no", service: "active" }),
  ["va-home-loan"]
);

assert.deepEqual(
  ids({ goal: "buy", area: "murrieta", timeline: "exploring", firstTime: "no", service: "neither" }),
  []
);

const roundTrip = answersFromQuery(answersToQuery(fallbrookVeteran));
assert.deepEqual(roundTrip, fallbrookVeteran);
assert.equal(answersFromQuery("goal=buy&area=nope&timeline=now&first=yes&service=veteran"), null);

for (const program of matchFinderPrograms(fallbrookVeteran)) {
  assert.equal(program.qualifier, "You may qualify");
  assert.equal(program.lastVerified, "December 12, 2026");
  assert.equal(program.officialUrl.startsWith("https://"), true);
  const blob = JSON.stringify(program);
  assert.equal(blob.includes("$"), false);
  assert.equal(/nmls/i.test(blob), false);
  assert.equal(/\bapr\b/i.test(blob), false);
  assert.equal(/referral/i.test(blob), false);
  assert.equal(/\bAI\b/.test(blob), false);
  assert.equal(/per month/i.test(blob), false);
}

const previous = {
  VERCEL_ENV: process.env.VERCEL_ENV,
  HF_DEMO: process.env.HF_DEMO,
};
delete process.env.VERCEL_ENV;
delete process.env.HF_DEMO;
assert.equal(isProductionRuntime(), false);
process.env.VERCEL_ENV = "preview";
assert.equal(isProductionRuntime(), false);
process.env.VERCEL_ENV = "production";
assert.equal(isProductionRuntime(), true);
process.env.HF_DEMO = "1";
assert.equal(isProductionRuntime(), false);
if (previous.VERCEL_ENV === undefined) delete process.env.VERCEL_ENV;
else process.env.VERCEL_ENV = previous.VERCEL_ENV;
if (previous.HF_DEMO === undefined) delete process.env.HF_DEMO;
else process.env.HF_DEMO = previous.HF_DEMO;

console.log("finder programs ok");
