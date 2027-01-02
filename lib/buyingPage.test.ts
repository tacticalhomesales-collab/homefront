import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BUYING_AREA_ERROR,
	BUYING_AREA_LABEL,
	BUYING_CHECK_LINES,
	BUYING_CONSENT,
	BUYING_CONTACT_LABEL,
	BUYING_HEADLINE,
	BUYING_HERO_LINE_ONE,
	BUYING_HERO_LINE_TWO,
	BUYING_LOOKING_LABEL,
	BUYING_META_DESCRIPTION,
	BUYING_PAGE_TITLE,
	BUYING_SUBHEAD,
	BUYING_SUBMIT_LABEL,
	BUYING_TALK_PROMPT,
	BUYING_THANKS,
	BUYING_WHAT_YOU_GET,
	BUYING_WHAT_YOU_GET_POINTS,
	buyingAreaOk,
	buyingLeadName,
	buyingLeadNotes,
} from "./buyingPage";

assert.equal(BUYING_HEADLINE, "Buying a Home Made Simple.");
assert.equal(BUYING_HERO_LINE_ONE, "Buying a Home");
assert.equal(BUYING_HERO_LINE_TWO, "Made Simple.");
assert.equal(BUYING_SUBHEAD.includes("off-market"), true);
assert.equal(BUYING_SUBHEAD.includes("MLS"), true);
assert.equal(BUYING_PAGE_TITLE.includes("Buying a Home Made Simple"), true);
assert.equal(BUYING_SUBMIT_LABEL, "Start my search");
assert.equal(BUYING_CONTACT_LABEL, "Phone or email");
assert.equal(BUYING_AREA_LABEL, "Where do you want to live?");
assert.deepEqual([...BUYING_CHECK_LINES], [
	"Tell us how to reach you",
	"We find homes that fit",
	"Talk with our team by call or text",
]);
assert.equal(BUYING_WHAT_YOU_GET, "Here's what you'll get");
assert.equal(BUYING_WHAT_YOU_GET_POINTS[2], "Help from HomeFront Realty Group and access to our resources");
assert.equal(BUYING_TALK_PROMPT, "Prefer to talk with our team directly?");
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
	BUYING_HERO_LINE_ONE,
	BUYING_HERO_LINE_TWO,
	BUYING_SUBHEAD,
	BUYING_PAGE_TITLE,
	BUYING_META_DESCRIPTION,
	BUYING_SUBMIT_LABEL,
	BUYING_CONSENT,
	BUYING_THANKS,
	BUYING_CONTACT_LABEL,
	BUYING_AREA_LABEL,
	BUYING_LOOKING_LABEL,
	BUYING_TALK_PROMPT,
	BUYING_WHAT_YOU_GET,
	...BUYING_CHECK_LINES,
	...BUYING_WHAT_YOU_GET_POINTS,
].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\brate\b|\bva\b|gunnery|gunny|gysgt|contractor|\blien\b|local realtor/i.test(buyingCopy), false);

const buyingPage = readFileSync(new URL("../app/buying/page.tsx", import.meta.url), "utf8");
const buyingLanding = readFileSync(new URL("../components/site/BuyingLanding.tsx", import.meta.url), "utf8");
const buyingChrome = readFileSync(new URL("../components/site/BuyerLandingChrome.tsx", import.meta.url), "utf8");
assert.equal(buyingPage.includes("BuyingLanding"), true);
assert.equal(buyingPage.includes("QuickLeadForm"), false);
assert.equal(buyingPage.includes("visitorLocationFromHeaders"), true);
assert.equal(buyingPage.includes("buyerVideoAssets"), true);
assert.equal(buyingLanding.includes("buyingServingBadge"), true);
assert.equal(buyingLanding.includes("formatVisitorPlace"), false);
assert.equal(buyingLanding.includes("BUYING_AREA_LABEL"), false);
assert.equal(buyingLanding.includes("area: null"), true);
assert.equal(buyingLanding.includes("budget: null"), true);
assert.equal(buyingLanding.includes('data-partial-managed="buying"'), true);
assert.equal(buyingLanding.includes("Serving buyers in"), false);
assert.equal(buyingChrome.includes("#101c2e"), true);
assert.equal(buyingLanding.includes("#172840"), true);
assert.equal(buyingLanding.includes("#2b4568") || buyingChrome.includes("#2b4568"), true);
assert.equal(buyingLanding.includes("#38bdf8") || buyingChrome.includes("#38bdf8"), true);
assert.equal(buyingLanding.includes("SavingsCard"), false);
assert.equal(buyingLanding.includes("LocalListingsCarousel"), true);
assert.equal(buyingLanding.includes('pagePath="/buying"'), true);
assert.equal(buyingChrome.indexOf("{afterForm}") < buyingChrome.indexOf("{listings}"), true);
assert.equal(buyingChrome.indexOf("{listings}") < buyingChrome.indexOf("<TeamPhoto"), true);
assert.equal(buyingChrome.includes("homeLink"), true);
assert.equal(buyingLanding.includes("type=\"checkbox\""), false);
assert.equal(buyingLanding.includes("BUYING_CONSENT"), true);
assert.equal(buyingLanding.includes("BUYING_LOOKING_LABEL"), false);
assert.equal(buyingLanding.includes("BUYING_CONTACT_LABEL"), true);
assert.equal(buyingLanding.includes("BuyerConsentLine"), true);
assert.equal(buyingLanding.includes("consent_text: BUYING_CONSENT"), true);
assert.equal(buyingLanding.indexOf('{saving ? "Sending…" : BUYING_SUBMIT_LABEL}') < buyingLanding.indexOf('id="buying-lead-consent"'), true);
assert.equal(buyingLanding.indexOf('id="buying-lead-consent"') < buyingLanding.indexOf("<BuyerContactButtons"), true);
assert.equal(buyingLanding.includes("Send my search"), false);
assert.equal(buyingLanding.includes("BuyerWhatYouGet"), true);
assert.equal(buyingChrome.includes("smsHref"), true);
assert.equal(buyingChrome.includes("tel:+14424368161"), true);
assert.equal(buyingChrome.includes("Text us"), true);
assert.equal(buyingChrome.includes("Call us"), true);
assert.equal(buyingLanding.includes("sms_consent: true"), true);
assert.equal(buyingChrome.includes("pb-28"), true);
assert.equal(buyingLanding.includes("BUYING_HERO_LINE_ONE"), true);
assert.equal(buyingLanding.includes("BuyerCheckLines"), false);
assert.equal(buyingLanding.includes("#fbbf24"), true);
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|\blien\b|gunnery|gunny|gysgt/i.test(buyingLanding + buyingChrome), false);

console.log("buying page tests passed");
