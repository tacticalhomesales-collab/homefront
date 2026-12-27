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
const sellerPage = readFileSync(new URL("../components/site/SellerTextLanding.tsx", import.meta.url), "utf8");
const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
const nextConfig = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
const heroActions = readFileSync(new URL("../components/site/HeroActions.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");

assert.equal(sellPage.includes("SellLanding"), true);
assert.equal(sellPage.includes("QuickLeadForm"), false);
assert.equal(sellPage.includes('path: "/sell"'), true);
assert.equal(sellPage.includes("redirect"), false);
assert.equal(sellPage.includes("sellerPageHeadline"), true);
assert.equal(sellPage.includes("visitorLocationFromHeaders"), true);
assert.equal(sellLanding.includes("SellerTextLanding"), true);
assert.equal(sellLanding.includes("SellForm"), false);
assert.equal(sellerPage.includes("SellerLeadForm"), true);
assert.equal(sellerPage.includes("data-hf-seller-page"), true);
assert.equal(sellerPage.includes("pb-28"), true);
assert.equal(sellerPage.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(sellerForm.includes("page_path: window.location.pathname"), true);
assert.equal(sellerForm.includes("/api/home-value"), true);
assert.equal(sellerForm.includes('autoComplete="street-address"'), true);
assert.equal(nextConfig.includes('source: "/sell"'), false);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|\blien\b|gunnery|gunny|gysgt/i.test(sellLanding + sellerPage), false);

assert.equal(heroActions.includes('href="/sell"'), true);
assert.equal(heroActions.includes("Sell with us"), true);
assert.equal(heroActions.includes("Get your free instant home estimate"), true);
assert.equal(heroActions.includes('href="/consultation?offer=seller"'), true);
assert.equal(homeScreen.includes('label="Free home estimate"'), true);
assert.equal(homeScreen.includes('href="/consultation?offer=seller"'), true);
assert.equal(homeScreen.includes('href="/buying"'), true);

console.log("sell page tests passed");
