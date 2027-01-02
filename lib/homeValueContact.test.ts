import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { resolveHomeValueContact } from "./homeValueContact";
import {
	SELLER_FIRST_NAME_ERROR,
	SELLER_MOBILE_ERROR,
	SELLER_VALUE_BUTTON,
	SELLER_VALUE_CONSENT,
	SELLER_VALUE_HEADLINE,
	SELLER_VALUE_SUBHEAD,
} from "./sellerLanding";

assert.deepEqual(resolveHomeValueContact("Ada", "(442) 436-8161", ""), {
	ok: true,
	name: "Ada",
	phone: "4424368161",
	email: null,
});
assert.deepEqual(resolveHomeValueContact(" Ada ", "14424368161", "ada@example.com"), {
	ok: true,
	name: "Ada",
	phone: "4424368161",
	email: "ada@example.com",
});
assert.equal(resolveHomeValueContact("", "4424368161", "").ok, false);
assert.equal((resolveHomeValueContact("", "4424368161", "") as { message: string }).message, SELLER_FIRST_NAME_ERROR);
assert.equal((resolveHomeValueContact("Ada", "123", "") as { message: string }).message, SELLER_MOBILE_ERROR);
assert.equal((resolveHomeValueContact("Ada", "0424368161", "") as { message: string }).message, SELLER_MOBILE_ERROR);
assert.equal(resolveHomeValueContact("Ada", "4424368161", "not-an-email").ok, false);

assert.equal(SELLER_VALUE_BUTTON, "Text me my home value");
assert.equal(SELLER_VALUE_HEADLINE.includes("text"), true);
assert.equal(SELLER_VALUE_SUBHEAD.includes("follow up"), true);
assert.equal(SELLER_VALUE_CONSENT.includes("call or text"), true);
assert.equal(SELLER_VALUE_CONSENT.includes("Stemmerman Realty Group"), true);
assert.equal(/\bfree\b|no[- ]obligation|local realtor/i.test([SELLER_VALUE_HEADLINE, SELLER_VALUE_SUBHEAD, SELLER_VALUE_BUTTON, SELLER_VALUE_CONSENT].join("\n")), false);

const form = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(form.includes("SELLER_VALUE_BUTTON"), true);
assert.equal(form.includes("SELLER_VALUE_HEADLINE"), true);
assert.equal(form.includes("SELLER_VALUE_CONSENT"), true);
assert.equal(form.includes('step === "contact"'), true);
assert.equal(form.includes("resolveHomeValueContact"), true);
assert.equal(form.includes("trackHomeValueLeadConversion"), true);
assert.equal(form.includes("normalizeUsMobilePhone") || form.includes("resolveHomeValueContact"), true);
const lookupFn = form.split("async function lookup(")[1]?.split("function acceptDidYouMean")[0] || "";
assert.equal(lookupFn.includes("trackHomeValueLeadConversion"), false);
assert.equal(lookupFn.includes('trackContactAction("lead")'), false);
assert.equal(lookupFn.includes('setStep("contact")'), true);
const submitFn = form.split("async function submit(")[1]?.split("useEffect(() => {\n\t\tlogSiteEvent(\"form_start\"")[0] || form.split("async function submit(")[1] || "";
assert.equal(submitFn.includes("trackHomeValueLeadConversion"), true);
assert.equal(form.includes("capture_only: true"), true);
assert.equal(form.includes('schedulePartialLeadSave("home_value"'), true);

console.log("homeValue contact tests passed");
