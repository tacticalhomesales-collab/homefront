import { strict as assert } from "node:assert";
import { BUYER_SEND_DISCLOSURE } from "./buyerLanding";
import { smsHref } from "./smsLink";
import {
	VA_AREAS,
	VA_ASSUMABLE_OFFER,
	VA_ASSUMABLE_PATH,
	VA_ASSUMABLE_SOURCE,
	VA_PAGE,
	VA_SEND_DISCLOSURE,
	VA_SMS_DRAFT,
	isVaAssumableArea,
	optionalLeadEmail,
	vaAssumableLeadRequest,
	vaAssumableNotes,
	vaAssumableVisibleCopy,
} from "./vaAssumable";

assert.equal(VA_SEND_DISCLOSURE, BUYER_SEND_DISCLOSURE);
assert.equal(
	VA_SEND_DISCLOSURE,
	"By tapping Send, you agree HomeFront Realty Group may text, call or email you about homes. Msg & data rates may apply. Reply STOP anytime.",
);
assert.equal(VA_PAGE.formHeading, "Want to hear about North County homes with assumable VA loans?");
assert.equal(VA_PAGE.disclaimer.includes("not a loan offer"), true);
assert.equal(VA_PAGE.hook, "Take over a seller's VA loan, many locked in under 3%.");
assert.equal(VA_PAGE.pmmsHref, "https://www.freddiemac.com/pmms");
assert.equal(VA_PAGE.pmmsLink, "Freddie Mac Primary Mortgage Market Survey");
assert.deepEqual(VA_AREAS, ["Fallbrook", "Bonsall", "Oceanside", "Vista", "Temecula", "Other"]);
assert.equal(isVaAssumableArea("Oceanside"), true);
assert.equal(isVaAssumableArea("San Diego"), false);
assert.deepEqual(optionalLeadEmail("  "), { ok: true, email: null });
assert.deepEqual(optionalLeadEmail("ada@example.com"), { ok: true, email: "ada@example.com" });
assert.deepEqual(optionalLeadEmail("not-an-email"), { ok: false });

const copy = vaAssumableVisibleCopy();
assert.equal(/\bfree\b|no[- ]obligation|no contract|referral|\bnmls\b|gunnery|\bgunny\b|gysgt|\bapr\b|lowest rate|pre-?approv/i.test(copy), false);
assert.equal(/\b2\.\d+\b/.test(copy), false);
assert.equal(copy.includes("under 3%"), true);
assert.equal(/2020|2021/.test(copy), false);
assert.equal(copy.includes("Source: Freddie Mac Primary Mortgage Market Survey."), true);
assert.equal(copy.includes("0.5%"), true);
assert.equal(copy.includes("$300"), true);
assert.equal(VA_PAGE.bullets.length, 3);
assert.equal(VA_PAGE.faqs.length, 6);
assert.equal("intro" in VA_PAGE, false);
assert.equal(/\$\d{1,3},\d{3}/.test(copy), false);
assert.equal(smsHref(VA_SMS_DRAFT).startsWith("sms:+14424368161"), true);

const withEmail = vaAssumableLeadRequest({
	leadName: "Ada Lovelace",
	leadPhone: "4425550100",
	leadEmail: "ada@example.com",
	area: "Fallbrook",
	company: "",
	refCode: "abc",
	pageUrl: "https://www.thehomefront.ai/va-assumable-loans?utm_source=google&gclid=GCLID&hf_test=1",
	pagePath: VA_ASSUMABLE_PATH,
	consentedAt: "2026-12-15T00:00:00.000Z",
	attribution: { utm_source: "google", utm_medium: "cpc", gclid: "GCLID", hf_test: "1" },
});
assert.equal(withEmail.sms_consent, true);
assert.equal(withEmail.lead_email, "ada@example.com");
assert.equal(withEmail.page_url.includes("hf_test=1"), true);
assert.equal(withEmail.journey.source, VA_ASSUMABLE_SOURCE);
assert.equal(withEmail.journey.offer, VA_ASSUMABLE_OFFER);
assert.equal(withEmail.journey.area, "Fallbrook");
assert.equal(withEmail.journey.gclid, "GCLID");
assert.equal(withEmail.journey.hf_test, "1");
assert.equal(withEmail.journey.consent_text, VA_SEND_DISCLOSURE);
assert.equal(withEmail.journey.sms_consent, true);
assert.equal(withEmail.journey.notes, vaAssumableNotes("Fallbrook"));
assert.deepEqual(Object.keys(withEmail).sort(), ["company", "journey", "lead_email", "lead_name", "lead_phone", "page_url", "ref_code", "sms_consent"].sort());

const withoutEmail = vaAssumableLeadRequest({
	leadName: "Ada Lovelace",
	leadPhone: "4425550100",
	leadEmail: null,
	area: "Other",
	company: "",
	refCode: null,
	pageUrl: "https://www.thehomefront.ai/va-assumable-loans",
	pagePath: VA_ASSUMABLE_PATH,
	consentedAt: "2026-12-15T00:00:00.000Z",
	attribution: {},
});
assert.equal("lead_email" in withoutEmail, false);
assert.equal(withoutEmail.journey.offer, "va_assumable");
