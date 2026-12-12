import { strict as assert } from "node:assert";
import { HOUSING_TOPICS } from "./housingTopics";

const text = HOUSING_TOPICS.map((topic) => `${topic.title}\n${topic.body}`).join("\n");
assert.equal(/\$\d/.test(text), false);
assert.equal(/\bAPR\b|\bNMLS\b|loan officer|interest rate/i.test(text), false);
assert.equal(text.includes("VA loans may allow no down payment for eligible buyers."), true);
assert.equal(text.includes("Coming in 2027: mortgage services."), true);
console.log("housing topic checks passed");
