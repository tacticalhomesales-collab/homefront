import { strict as assert } from "node:assert";
import { HOUSING_TOPICS } from "./housingTopics";
import { programsYouMayQualifyFor } from "./programs";

const text = HOUSING_TOPICS.map((topic) => `${topic.title}\n${topic.body}`).join("\n");
assert.equal(/\$\d/.test(text), false);
assert.equal(/\bAPR\b|\bNMLS\b|loan officer|interest rate/i.test(text), false);
assert.equal(text.includes("VA loans may allow no down payment for eligible buyers."), true);
assert.equal(text.includes("Coming in 2027: mortgage services."), true);

const veteran = programsYouMayQualifyFor({ veteran: true, california: true, firstHome: false });
assert.equal(veteran.some((program) => program.name === "VA home loan"), true);
assert.equal(veteran.every((program) => program.summary.includes("You may qualify")), true);
assert.equal(veteran.every((program) => program.lastChecked === "2026-12-01"), true);
assert.equal(/\$\d|\bAPR\b|\bNMLS\b|loan officer|interest rate/i.test(veteran.map((program) => program.summary).join(" ")), false);
assert.equal(programsYouMayQualifyFor({ veteran: false, california: false, firstHome: false }).length, 0);

console.log("housing topic checks passed");
