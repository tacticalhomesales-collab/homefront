import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	SELLING_CONTACT_LABEL,
	SELLING_HEADLINE,
	SELLING_HERO_LINE_ONE,
	SELLING_HERO_LINE_TWO,
	SELLING_META_DESCRIPTION,
	SELLING_PAGE_TITLE,
	SELLING_SEND_DISCLOSURE,
	SELLING_SUBMIT_LABEL,
	SELLING_THANKS,
	SELLING_WHAT_YOU_GET,
	SELLING_WHAT_YOU_GET_POINTS,
	sellingLeadName,
	sellingPageHref,
	sellingTapConsent,
} from "./sellingPage";
import { TCPA_DISCLOSURE_VERSION } from "./tcpaDisclosure";
import { indexableSitemapPaths } from "./siteSitemap";
import { isAllowedOneTapPath } from "./googleOneTap";
import { isPublicChatPath, isCompactAdLandingPage } from "./chatPill";

assert.equal(SELLING_HEADLINE, "Selling Your Home Made Simple.");
assert.equal(SELLING_HERO_LINE_ONE, "Selling Your Home");
assert.equal(SELLING_HERO_LINE_TWO, "Made Simple.");
assert.equal(SELLING_PAGE_TITLE, "Selling Your Home Made Simple | HomeFront Realty Group");
assert.equal(SELLING_SUBMIT_LABEL, "Talk to our team");
assert.equal(SELLING_CONTACT_LABEL, "Phone or email");
assert.equal(SELLING_WHAT_YOU_GET, "Here's what you'll get");
assert.deepEqual([...SELLING_WHAT_YOU_GET_POINTS], [
	"A local look at what your home could sell for",
	"A selling plan from our team",
	"Help from HomeFront Realty Group and access to our resources",
]);
assert.equal(SELLING_THANKS, "Got it. We'll be in touch soon.");
assert.equal(sellingLeadName(""), "Homeowner");
assert.equal(sellingLeadName(" Ada "), "Ada");
assert.equal(SELLING_SEND_DISCLOSURE, sellingTapConsent("2026-12-27T00:00:00.000Z").consent_text);
assert.equal(sellingTapConsent("2026-12-27T00:00:00.000Z").disclosure_version, TCPA_DISCLOSURE_VERSION);
assert.equal(SELLING_SEND_DISCLOSURE.includes("call or text"), true);
assert.equal(sellingPageHref(""), "/selling");
assert.equal(sellingPageHref("?utm_source=google&gclid=abc&offer=buyer"), "/selling?utm_source=google&gclid=abc");
assert.equal(sellingPageHref("?hf_test=1"), "/selling?hf_test=1");

const sellingCopy = [
	SELLING_HEADLINE,
	SELLING_HERO_LINE_ONE,
	SELLING_HERO_LINE_TWO,
	SELLING_PAGE_TITLE,
	SELLING_META_DESCRIPTION,
	SELLING_SUBMIT_LABEL,
	SELLING_THANKS,
	SELLING_WHAT_YOU_GET,
	...SELLING_WHAT_YOU_GET_POINTS,
].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|\bmortgage\b|\bloan\b|\brate\b|\bva\b|gunnery|gunny|gysgt|contractor|\blien\b|local realtor/i.test(sellingCopy), false);

const sellingPage = readFileSync(new URL("../app/selling/page.tsx", import.meta.url), "utf8");
const sellingLanding = readFileSync(new URL("../components/site/SellingLanding.tsx", import.meta.url), "utf8");
const heroActions = readFileSync(new URL("../components/site/HeroActions.tsx", import.meta.url), "utf8");
const sellPage = readFileSync(new URL("../app/sell/page.tsx", import.meta.url), "utf8");
assert.equal(sellingPage.includes('path: "/selling"'), true);
assert.equal(sellingPage.includes("SellingLanding"), true);
assert.equal(sellingLanding.includes("/api/lead"), true);
assert.equal(sellingLanding.includes('offer: "seller"'), true);
assert.equal(sellingLanding.includes("property_address: null"), true);
assert.equal(sellingLanding.includes('trackContactAction("lead")'), true);
assert.equal(sellingLanding.includes("SELLER_VIDEO_SRC"), true);
assert.equal(sellingLanding.includes("compact"), true);
assert.equal(sellingLanding.includes('data-partial-managed="selling"'), true);
assert.equal(sellingLanding.includes("prefillFromCapturedIdentity"), true);
assert.equal(sellingLanding.includes("BuyerConsentLine"), true);
assert.equal(sellingLanding.indexOf('{saving ? "Sending…" : SELLING_SUBMIT_LABEL}') < sellingLanding.indexOf('id="selling-lead-consent"'), true);
assert.equal(sellingLanding.indexOf('id="selling-lead-consent"') < sellingLanding.indexOf("<BuyerContactButtons"), true);
assert.equal(heroActions.includes("sellingPageHref"), true);
assert.equal(heroActions.includes("Get your free instant home estimate"), true);
assert.equal(heroActions.includes('href="/consultation?offer=seller"'), true);
assert.equal(sellPage.includes('path: "/sell"'), true);
assert.equal(indexableSitemapPaths().includes("/selling"), true);
assert.equal(isAllowedOneTapPath("/selling"), true);
assert.equal(isPublicChatPath("/selling"), true);
assert.equal(isCompactAdLandingPage("/selling", ""), false);
assert.equal(/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt/i.test(sellingLanding), false);

console.log("selling page tests passed");
