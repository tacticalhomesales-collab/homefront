import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { prefillFromCapturedIdentity } from "./leadIdentityPrefill";

assert.deepEqual(prefillFromCapturedIdentity("", "", { name: "Ada Lovelace", email: "ada@example.com" }), {
	name: "Ada Lovelace",
	contact: "ada@example.com",
});
assert.deepEqual(prefillFromCapturedIdentity("Typed", "555", { name: "Ada Lovelace", email: "ada@example.com" }), {
	name: "Typed",
	contact: "555",
});
assert.deepEqual(prefillFromCapturedIdentity("", "kept", null), { name: "", contact: "kept" });

const buyerForm = readFileSync(new URL("../components/site/BuyerTextLanding.tsx", import.meta.url), "utf8");
const buyingForm = readFileSync(new URL("../components/site/BuyingLanding.tsx", import.meta.url), "utf8");
const oneTap = readFileSync(new URL("../components/site/GoogleOneTap.tsx", import.meta.url), "utf8");
assert.equal(buyerForm.includes("prefillFromCapturedIdentity"), true);
assert.equal(buyingForm.includes("prefillFromCapturedIdentity"), true);
assert.equal(oneTap.includes("hf-lead-identity"), true);
assert.equal(buyerForm.includes("BUYER_MOBILE_OR_EMAIL_LABEL"), true);
assert.equal(buyingForm.includes("BUYING_CONTACT_LABEL"), true);

console.log("leadIdentityPrefill tests passed");
