import { strict as assert } from "node:assert";
import { isLeadEmail, leadContactForInsert } from "./leadContact";

assert.equal(isLeadEmail("ada@example.com"), true);
assert.equal(isLeadEmail("not-an-email"), false);
assert.equal(isLeadEmail(""), false);

const emailed = leadContactForInsert({ lead_phone: "  ", lead_email: " Ada@Example.com " });
assert.equal(emailed.ok, true);
if (emailed.ok) {
	assert.equal(emailed.lead_phone, "");
	assert.equal(emailed.lead_email, "Ada@Example.com");
	assert.equal(emailed.emailOnly, true);
}

const texted = leadContactForInsert({ lead_phone: " 4425550100 ", lead_email: "" });
assert.equal(texted.ok, true);
if (texted.ok) {
	assert.equal(texted.lead_phone, "4425550100");
	assert.equal(texted.lead_email, null);
	assert.equal(texted.emailOnly, false);
}

const missing = leadContactForInsert({ lead_phone: null, lead_email: "nope" });
assert.equal(missing.ok, false);

console.log("leadContact tests passed");
