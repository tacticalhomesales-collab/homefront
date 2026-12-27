import { strict as assert } from "node:assert";
import { BUYER_ADDRESS_DRAFT, BUYER_CHECK_LINES, BUYER_HEADLINE, BUYER_HERO_LINE_ONE, BUYER_HERO_LINE_TWO, BUYER_META_DESCRIPTION, BUYER_NAME_FALLBACK, BUYER_PAGE_TITLE, BUYER_SEND_DISCLOSURE, BUYER_SUBMIT_LABEL, BUYER_TALK_PROMPT, BUYER_THANKS, BUYER_WHAT_YOU_GET, BUYER_WHAT_YOU_GET_POINTS, buyerHeadline, buyerInitialAreas, buyerLeadName, buyerPageHeadline, buyerPlaceName, buyerRequestNotes, buyerSmsDraft, buyerTapConsent } from "./buyerLanding";
import { TCPA_DISCLOSURE_VERSION, tcpaClickToAgreeText } from "./tcpaDisclosure";
import { areaFromNotes, budgetFromNotes } from "./leadAlert";

assert.equal(buyerPlaceName(undefined), "North County");
assert.equal(buyerPlaceName("temecula"), "Temecula");
assert.equal(buyerPlaceName("oceanside"), "Oceanside");
assert.equal(buyerPlaceName("fallbrook"), "Fallbrook");
assert.equal(buyerPlaceName("san marcos"), "San Marcos");
assert.equal(buyerPlaceName("fall-brook"), "Fall-Brook");
assert.equal(buyerPlaceName("Temecula123!!!"), "Temecula");
assert.equal(buyerPlaceName("a".repeat(80)).length <= 30, true);
assert.equal(buyerHeadline("Temecula"), "Found a home in Temecula?");
assert.equal(buyerHeadline("North County"), "Found a home in North County?");
assert.equal(BUYER_HEADLINE, "Buying a Home Made Simple.");
assert.equal(BUYER_HERO_LINE_ONE, "Buying a Home");
assert.equal(BUYER_HERO_LINE_TWO, "Made Simple.");
assert.equal(BUYER_HEADLINE.includes("Fallbrook"), false);
assert.equal(BUYER_HEADLINE.includes("Oceanside"), false);
assert.equal(BUYER_PAGE_TITLE, "Buying a Home Made Simple | HomeFront Realty Group");
assert.deepEqual([...BUYER_CHECK_LINES], [
	"Tell us how to reach you",
	"We find homes that fit",
	"Talk with our team by call or text",
]);
assert.equal(BUYER_WHAT_YOU_GET, "Here's what you'll get");
assert.equal(BUYER_WHAT_YOU_GET_POINTS.length, 3);
assert.equal(BUYER_WHAT_YOU_GET_POINTS[2], "Help from HomeFront Realty Group and access to our resources");
assert.equal(BUYER_TALK_PROMPT, "Prefer to talk with our team directly?");
assert.equal(buyerPageHeadline(undefined), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("oceanside"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("fallbrook"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("FALLBROOK"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(" Fallbrook "), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(["temecula", "fallbrook"]), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("fallbrook homes"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(undefined, "oceanside homes for sale"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(undefined, undefined, "bonsall homes for sale"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("fallbrook", "realtor"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(undefined, "Fallbrook Homes For Sale"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline(undefined, "<script>alert(1)</script>"), BUYER_HEADLINE);
assert.equal(buyerPageHeadline("fallbrook", "not a keyword", "realtor"), BUYER_HEADLINE);
const buyerCopy = [BUYER_HEADLINE, BUYER_HERO_LINE_ONE, BUYER_HERO_LINE_TWO, BUYER_PAGE_TITLE, BUYER_META_DESCRIPTION, BUYER_SEND_DISCLOSURE, BUYER_SUBMIT_LABEL, BUYER_THANKS, BUYER_TALK_PROMPT, BUYER_WHAT_YOU_GET, ...BUYER_CHECK_LINES, ...BUYER_WHAT_YOU_GET_POINTS].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\bva\b|gunnery|gunny|gysgt|local realtor/i.test(buyerCopy), false);
assert.equal(/\brate\b|\blien\b|contractor/i.test(buyerCopy), false);
assert.equal(BUYER_THANKS, "Got it. We'll be in touch soon.");
assert.equal(BUYER_SUBMIT_LABEL, "Connect with HomeFront");
assert.equal(BUYER_SEND_DISCLOSURE, tcpaClickToAgreeText(BUYER_SUBMIT_LABEL));
assert.equal(BUYER_SEND_DISCLOSURE.includes(`By tapping ${BUYER_SUBMIT_LABEL},`), true);
const consent = buyerTapConsent("2026-12-14T22:30:00.000Z");
assert.equal(consent.sms_consent, true);
assert.equal(consent.consent_text, BUYER_SEND_DISCLOSURE);
assert.equal(consent.consented_at, "2026-12-14T22:30:00.000Z");
assert.equal(consent.disclosure_version, TCPA_DISCLOSURE_VERSION);
assert.equal(BUYER_ADDRESS_DRAFT, "Hi, I'd like homes that match my area and budget.");
assert.equal(/\b(homefront|kienan|wubs)\b/i.test(BUYER_ADDRESS_DRAFT), false);
assert.equal(BUYER_ADDRESS_DRAFT.startsWith("Hi HomeFront"), false);
assert.equal(buyerLeadName(""), BUYER_NAME_FALLBACK);
assert.equal(buyerLeadName("  "), BUYER_NAME_FALLBACK);
assert.equal(buyerLeadName(" Ada "), "Ada");
assert.equal(buyerSmsDraft([], ""), BUYER_ADDRESS_DRAFT);
assert.equal(
	buyerSmsDraft(["Fallbrook"], "$700K–$900K"),
	"Hi, I'm looking for homes in Fallbrook ($700K–$900K). Can you text me a few options?",
);
assert.equal(buyerSmsDraft(["Fallbrook"], ""), "Hi, I'm looking for homes in Fallbrook. Can you text me a few options?");
assert.equal(buyerSmsDraft([], "$700K–$900K"), "Hi, I'm looking for homes around $700K–$900K. Can you text me a few options?");
assert.equal(
	buyerSmsDraft(["Fallbrook", "Oceanside"], "$500K–$700K"),
	"Hi, I'm looking for homes in Fallbrook and Oceanside ($500K–$700K). Can you text me a few options?",
);
for (const draft of [
	buyerSmsDraft(["Fallbrook"], "$700K–$900K"),
	buyerSmsDraft(["Camp Pendleton area", "Vista", "Bonsall"], "Under $500K"),
]) {
	assert.equal(/\b(homefront|kienan|wubs)\b/i.test(draft), false);
	assert.equal(draft.startsWith("Hi HomeFront"), false);
}
const notes = buyerRequestNotes(["Fallbrook", "Oceanside"], "$500K–$700K");
assert.equal(areaFromNotes(notes), "Fallbrook, Oceanside");
assert.equal(budgetFromNotes(notes), "$500K–$700K");
assert.deepEqual(buyerInitialAreas(undefined, "pcs_camp_pendleton"), ["Camp Pendleton area"]);
assert.deepEqual(buyerInitialAreas("temecula", undefined), ["Temecula"]);
assert.deepEqual(buyerInitialAreas(undefined, "sitelink_text"), []);
assert.deepEqual(buyerInitialAreas(undefined, undefined, "fallbrook"), ["Fallbrook"]);
assert.deepEqual(buyerInitialAreas(undefined, undefined, "Fallbrook"), ["Fallbrook"]);
assert.deepEqual(buyerInitialAreas("temecula", undefined, "FALLBROOK"), ["Fallbrook", "Temecula"]);
assert.deepEqual(buyerInitialAreas(undefined, undefined, "oceanside"), []);
assert.deepEqual(buyerInitialAreas("fallbrook", undefined, "fallbrook"), ["Fallbrook"]);

console.log("buyerLanding tests passed");
