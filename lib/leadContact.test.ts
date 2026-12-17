import { strict as assert } from "node:assert";
import { CONTACT_EITHER_MESSAGE, EITHER_CHANNEL_CONSENT, resolveLeadContact } from "./leadContact";

assert.equal(resolveLeadContact("", "").ok, false);
const missing = resolveLeadContact("   ", "  ");
assert.equal(missing.ok, false);
if (!missing.ok) assert.equal(missing.message, CONTACT_EITHER_MESSAGE);

const emailOnly = resolveLeadContact("", " test@example.com ");
assert.equal(emailOnly.ok, true);
if (emailOnly.ok) {
	assert.equal(emailOnly.phone, "");
	assert.equal(emailOnly.email, "test@example.com");
}

const phoneOnly = resolveLeadContact("(442) 555-0100", "");
assert.equal(phoneOnly.ok, true);
if (phoneOnly.ok) assert.equal(phoneOnly.phone, "4425550100");

const badEmail = resolveLeadContact("", "not-an-email");
assert.equal(badEmail.ok, false);
const badPhone = resolveLeadContact("123", "test@example.com");
assert.equal(badPhone.ok, false);

assert.equal(
	EITHER_CHANNEL_CONSENT,
	"By tapping Send, you agree HomeFront Realty Group may text, call or email you about homes. Msg & data rates may apply. Reply STOP anytime.",
);
assert.equal(EITHER_CHANNEL_CONSENT.includes("this number"), false);

console.log("leadContact tests passed");
