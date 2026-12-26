import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BUYING_AREA_ERROR,
	BUYING_AREA_LABEL,
	BUYING_CONSENT,
	BUYING_CONTACT_LABEL,
	BUYING_HEADLINE,
	BUYING_LOOKING_LABEL,
	BUYING_META_DESCRIPTION,
	BUYING_PAGE_TITLE,
	BUYING_SUBHEAD,
	BUYING_SUBMIT_LABEL,
	BUYING_THANKS,
	buyingAreaOk,
	buyingLeadName,
	buyingLeadNotes,
} from "./buyingPage";

assert.equal(BUYING_HEADLINE, "Tell us what you're looking for.");
assert.equal(BUYING_SUBHEAD.includes("off-market"), true);
assert.equal(BUYING_SUBHEAD.includes("MLS"), true);
assert.equal(BUYING_PAGE_TITLE.includes("looking for"), true);
assert.equal(BUYING_SUBMIT_LABEL, "Send my search");
assert.equal(BUYING_CONTACT_LABEL, "Phone or email");
assert.equal(BUYING_AREA_LABEL, "City or area");
assert.equal(BUYING_LOOKING_LABEL, "Price range / what you're looking for");
assert.equal(BUYING_AREA_ERROR, "Enter a city or area.");
assert.equal(BUYING_CONSENT, "By submitting, you agree HomeFront Realty Group may call, text, or email you. Reply STOP anytime.");
assert.equal(BUYING_THANKS, "Got it. We'll be in touch soon.");
assert.equal(buyingAreaOk("F"), false);
assert.equal(buyingAreaOk("  "), false);
assert.equal(buyingAreaOk("Fallbrook"), true);
assert.equal(buyingLeadName(""), "Website lead");
assert.equal(buyingLeadName(" Ada "), "Ada");
assert.equal(buyingLeadNotes("Fallbrook", "$700K–$900K"), "Preferred area: Fallbrook; budget: $700K–$900K");
assert.equal(buyingLeadNotes("Fallbrook", ""), "Preferred area: Fallbrook");

const buyingCopy = [
	BUYING_HEADLINE,
	BUYING_SUBHEAD,
	BUYING_PAGE_TITLE,
	BUYING_META_DESCRIPTION,
	BUYING_SUBMIT_LABEL,
	BUYING_CONSENT,
	BUYING_THANKS,
	BUYING_CONTACT_LABEL,
	BUYING_AREA_LABEL,
	BUYING_LOOKING_LABEL,
].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\brate\b|\bva\b|gunnery|gunny|gysgt|contractor|\blien\b|local realtor/i.test(buyingCopy), false);

const buyingPage = readFileSync(new URL("../app/buying/page.tsx", import.meta.url), "utf8");
const buyingLanding = readFileSync(new URL("../components/site/BuyingLanding.tsx", import.meta.url), "utf8");
assert.equal(buyingPage.includes("BuyingLanding"), true);
assert.equal(buyingPage.includes("QuickLeadForm"), false);
assert.equal(buyingPage.includes("visitorLocationFromHeaders"), true);
assert.equal(buyingLanding.includes("buyingServingBadge"), true);
assert.equal(buyingLanding.includes("formatVisitorPlace"), true);
assert.equal(buyingLanding.includes("Serving buyers in"), false);
assert.equal(buyingLanding.includes("#101c2e"), true);
assert.equal(buyingLanding.includes("#172840"), true);
assert.equal(buyingLanding.includes("#2b4568"), true);
assert.equal(buyingLanding.includes("#0f1b2d"), true);
assert.equal(buyingLanding.includes("#38bdf8"), true);
assert.equal(buyingLanding.includes("SavingsCard"), true);
assert.equal(buyingLanding.includes("homeLink"), true);
assert.equal(buyingLanding.includes("type=\"checkbox\""), false);
assert.equal(buyingLanding.includes("BUYING_CONSENT"), true);
assert.equal(buyingLanding.includes("BUYING_LOOKING_LABEL"), true);
assert.equal(buyingLanding.includes("LeadConsentShort"), true);
assert.equal(buyingLanding.includes('about="your homes"'), true);
assert.equal(buyingLanding.includes("consent_text: BUYING_CONSENT"), true);
assert.equal(buyingLanding.indexOf('id="buying-lead-consent"') < buyingLanding.indexOf('{saving ? "Sending…" : BUYING_SUBMIT_LABEL}'), true);
assert.equal(buyingLanding.indexOf("<SavingsCard") < buyingLanding.indexOf('id="buying-full-terms"'), true);
assert.equal(buyingLanding.indexOf("<BuyingForm") < buyingLanding.indexOf("<SavingsCard"), true);
assert.equal(buyingLanding.includes("<ContactTiles"), true);
assert.equal(buyingLanding.includes('offer="buyer"'), true);
assert.equal(buyingLanding.includes('layout="row"'), true);
assert.equal(buyingLanding.indexOf("BUYING_SUBHEAD") < buyingLanding.indexOf("<ContactTiles"), true);
assert.equal(buyingLanding.indexOf("<ContactTiles") < buyingLanding.indexOf("<BuyingForm"), true);
assert.equal(buyingLanding.includes("sms_consent: true"), true);
assert.equal(buyingLanding.includes("max-md:pr-[10.75rem]"), true);
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|\blien\b|gunnery|gunny|gysgt/i.test(buyingLanding), false);

console.log("buying page tests passed");
