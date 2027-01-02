import { strict as assert } from "node:assert";
import { isUsMobilePhone, normalizeMobilePhone, normalizeUsMobilePhone } from "./phone";

assert.equal(normalizeMobilePhone("(442) 436-8161"), "4424368161");
assert.equal(normalizeMobilePhone("14424368161"), "4424368161");
assert.equal(normalizeMobilePhone("555-010-0199"), "5550100199");
assert.equal(normalizeMobilePhone("123"), null);
assert.equal(normalizeMobilePhone(""), null);
assert.equal(normalizeMobilePhone("555010019"), null);

assert.equal(normalizeUsMobilePhone("(442) 436-8161"), "4424368161");
assert.equal(normalizeUsMobilePhone("14424368161"), "4424368161");
assert.equal(normalizeUsMobilePhone("442.436.8161"), "4424368161");
assert.equal(normalizeUsMobilePhone("555-010-0199"), null);
assert.equal(normalizeUsMobilePhone("5552100199"), "5552100199");
assert.equal(normalizeUsMobilePhone("123"), null);
assert.equal(normalizeUsMobilePhone(""), null);
assert.equal(normalizeUsMobilePhone("555010019"), null);
assert.equal(normalizeUsMobilePhone("0424368161"), null);
assert.equal(normalizeUsMobilePhone("1424368161"), null);
assert.equal(normalizeUsMobilePhone("4420368161"), null);
assert.equal(normalizeUsMobilePhone("4421368161"), null);
assert.equal(normalizeUsMobilePhone("44243681610"), null);
assert.equal(isUsMobilePhone("(442) 436-8161"), true);
assert.equal(isUsMobilePhone("123-456"), false);

console.log("phone tests passed");
