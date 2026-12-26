import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	SELL_ADDRESS_LABEL,
	SELL_CONSENT,
	SELL_CONTACT_LABEL,
	SELL_ESTIMATE_HREF,
	SELL_ESTIMATE_LINK,
	SELL_HEADLINE,
	SELL_META_DESCRIPTION,
	SELL_NAME_LABEL,
	SELL_NOTES_LABEL,
	SELL_PAGE_TITLE,
	SELL_SUBHEAD,
	SELL_SUBMIT_LABEL,
	SELL_THANKS,
	sellLeadName,
	sellLeadNotes,
} from "./sellPage";

assert.equal(SELL_HEADLINE, "Tell us about your home.");
assert.equal(SELL_NAME_LABEL, "Name");
assert.equal(SELL_CONTACT_LABEL, "Phone or email");
assert.equal(SELL_ADDRESS_LABEL, "Property address");
assert.equal(SELL_NOTES_LABEL, "Timeline or notes");
assert.equal(SELL_SUBMIT_LABEL, "Send my details");
assert.equal(SELL_CONSENT, "By submitting, you agree HomeFront Realty Group may call, text, or email you. Reply STOP anytime.");
assert.equal(SELL_THANKS, "Got it. We'll be in touch soon.");
assert.equal(SELL_ESTIMATE_LINK, "Want an instant home estimate first? →");
assert.equal(SELL_ESTIMATE_HREF, "/consultation?offer=seller");
assert.equal(sellLeadName(""), "Homeowner");
assert.equal(sellLeadName(" Ada "), "Ada");
assert.equal(sellLeadNotes("123 Main St", "Spring"), "Property: 123 Main St; notes: Spring");
assert.equal(sellLeadNotes("123 Main St", ""), "Property: 123 Main St");
assert.equal(sellLeadNotes("", "Spring"), "Spring");

const sellCopy = [
	SELL_HEADLINE,
	SELL_SUBHEAD,
	SELL_PAGE_TITLE,
	SELL_META_DESCRIPTION,
	SELL_SUBMIT_LABEL,
	SELL_CONSENT,
	SELL_THANKS,
	SELL_CONTACT_LABEL,
	SELL_ADDRESS_LABEL,
	SELL_NOTES_LABEL,
	SELL_ESTIMATE_LINK,
].join("\n");
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|\bva\b|gunnery|gunny|gysgt|contractor|\blien\b|local realtor/i.test(sellCopy), false);

const sellPage = readFileSync(new URL("../app/sell/page.tsx", import.meta.url), "utf8");
const sellLanding = readFileSync(new URL("../components/site/SellLanding.tsx", import.meta.url), "utf8");
const heroActions = readFileSync(new URL("../components/site/HeroActions.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");

assert.equal(sellPage.includes("SellLanding"), true);
assert.equal(sellPage.includes("QuickLeadForm"), false);
assert.equal(sellLanding.includes("#101c2e"), true);
assert.equal(sellLanding.includes("#172840"), true);
assert.equal(sellLanding.includes("#2b4568"), true);
assert.equal(sellLanding.includes("#0f1b2d"), true);
assert.equal(sellLanding.includes("#38bdf8"), true);
assert.equal(sellLanding.includes("homeLink"), true);
assert.equal(sellLanding.includes("type=\"checkbox\""), false);
assert.equal(sellLanding.includes("SELL_CONSENT"), true);
assert.equal(sellLanding.includes("LeadConsentShort"), true);
assert.equal(sellLanding.includes('about="your home"'), true);
assert.equal(sellLanding.includes("consent_text: SELL_CONSENT"), true);
assert.equal(sellLanding.indexOf('id="sell-lead-consent"') < sellLanding.indexOf('{saving ? "Sending…" : SELL_SUBMIT_LABEL}'), true);
assert.equal(sellLanding.indexOf("SELL_ESTIMATE_LINK") < sellLanding.indexOf('id="sell-full-terms"'), true);
assert.equal(sellLanding.includes("sms_consent: true"), true);
assert.equal(sellLanding.includes("source: \"sell_page\""), true);
assert.equal(sellLanding.includes("offer: \"seller\""), true);
assert.equal(sellLanding.includes("trackContactAction(\"lead\")"), true);
assert.equal(sellLanding.includes("/api/lead"), true);
assert.equal(sellLanding.includes("SELL_ESTIMATE_LINK"), true);
assert.equal(sellLanding.includes("<ContactTiles"), true);
assert.equal(sellLanding.includes('offer="seller"'), true);
assert.equal(sellLanding.includes('layout="row"'), true);
assert.equal(sellLanding.indexOf("SELL_SUBHEAD") < sellLanding.indexOf("<ContactTiles"), true);
assert.equal(sellLanding.indexOf("<ContactTiles") < sellLanding.indexOf("<SellForm"), true);
assert.equal(sellLanding.includes("pb-28"), true);
assert.equal(sellLanding.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|\blien\b|gunnery|gunny|gysgt/i.test(sellLanding), false);

assert.equal(heroActions.includes('href="/sell"'), true);
assert.equal(heroActions.includes("Sell with us"), true);
assert.equal(heroActions.includes("Get your free instant home estimate"), true);
assert.equal(heroActions.includes('href="/consultation?offer=seller"'), true);
assert.equal(homeScreen.includes('label="Free home estimate"'), true);
assert.equal(homeScreen.includes('href="/consultation?offer=seller"'), true);
assert.equal(homeScreen.includes('href="/buying"'), true);

console.log("sell page tests passed");
