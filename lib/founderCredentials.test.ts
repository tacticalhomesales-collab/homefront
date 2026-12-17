import { strict as assert } from "node:assert";
import { FOUNDER_CREDENTIALS_PUBLIC, FOUNDER_MLO_CREDENTIAL, founderCredentialLines } from "./founderCredentials";

const preview = founderCredentialLines("preview");
const local = founderCredentialLines(undefined);
const production = founderCredentialLines("production");

assert.deepEqual(production, [...FOUNDER_CREDENTIALS_PUBLIC]);
assert.equal(production.includes(FOUNDER_MLO_CREDENTIAL), false);
assert.deepEqual(preview, [...FOUNDER_CREDENTIALS_PUBLIC, FOUNDER_MLO_CREDENTIAL]);
assert.deepEqual(local, preview);
assert.equal(production.includes("MBA"), true);
assert.equal(production.includes("Licensed General Contractor (CSLB #1105949)"), true);
assert.equal(/gunnery|gunny|gysgt/i.test([...preview, ...production].join(" ")), false);

console.log("founder credential tests passed");
