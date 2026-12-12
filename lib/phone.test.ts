import { strict as assert } from "node:assert";
import { normalizeMobilePhone } from "./phone";

assert.equal(normalizeMobilePhone("(442) 436-8161"), "4424368161");
assert.equal(normalizeMobilePhone("14424368161"), "4424368161");
assert.equal(normalizeMobilePhone("555-010-0199"), "5550100199");
assert.equal(normalizeMobilePhone("123"), null);
assert.equal(normalizeMobilePhone(""), null);
assert.equal(normalizeMobilePhone("555010019"), null);

console.log("phone tests passed");
