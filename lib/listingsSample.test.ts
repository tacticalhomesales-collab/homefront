import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { CONVERSION_SEND_TO } from "./contactTracking";
import {
	LISTING_ASK_LABEL,
	LISTING_ASK_NOTE,
	LISTING_BROKERAGE,
	LISTING_MLS_DISCLAIMER,
	SAMPLE_LISTINGS_BADGE,
	filterListings,
	getBuyerListingsProvider,
	getSampleListingsProvider,
	listingAskDraft,
	listingSourceLine,
	sampleListingsEnabled,
} from "./listingsSample";
import { smsHref } from "./smsLink";

assert.equal(sampleListingsEnabled({ VERCEL_ENV: "production" }), false);
assert.equal(sampleListingsEnabled({ VERCEL_ENV: "production", NEXT_PUBLIC_LISTINGS_SAMPLE: "1" }), false);
assert.equal(sampleListingsEnabled({ VERCEL_ENV: "preview" }), true);
assert.equal(sampleListingsEnabled({ VERCEL_ENV: "development" }), true);
assert.equal(sampleListingsEnabled({}), true);
assert.equal(sampleListingsEnabled({ NEXT_PUBLIC_LISTINGS_SAMPLE: "1" }), true);
assert.equal(getBuyerListingsProvider({ VERCEL_ENV: "production", NEXT_PUBLIC_LISTINGS_SAMPLE: "1" }), null);
assert.equal(getBuyerListingsProvider({ VERCEL_ENV: "preview" })?.kind, "sample");

const provider = getSampleListingsProvider();
assert.equal(provider.kind, "sample");
assert.equal(provider.listings.length >= 3, true);
assert.deepEqual(
	[...new Set(provider.listings.map((listing) => listing.city))].sort(),
	["Bonsall", "Fallbrook", "Oceanside"],
);
for (const listing of provider.listings) {
	assert.equal(listing.sample, true);
	assert.equal(/^Sample (Home|Cottage), /.test(listing.addressLabel), true);
	assert.equal(/\d{2,}/.test(listing.addressLabel), false);
	assert.equal(listing.priceLabel, "Sample price");
	assert.equal(listing.listedByFirm, "Sample Firm");
	const draft = listingAskDraft(listing);
	assert.equal(/\b(homefront|kienan|wubs)\b/i.test(draft), false);
	assert.equal(smsHref(draft).startsWith("sms:+14424368161"), true);
}
assert.equal(filterListings(provider.listings, "Fallbrook").every((listing) => listing.city === "Fallbrook"), true);
assert.equal(filterListings(provider.listings, "All").length, provider.listings.length);

const copy = [
	SAMPLE_LISTINGS_BADGE,
	LISTING_ASK_LABEL,
	LISTING_ASK_NOTE,
	LISTING_BROKERAGE,
	LISTING_MLS_DISCLAIMER,
	listingSourceLine(provider.updatedLabel),
	...provider.listings.flatMap((listing) => [
		listing.addressLabel,
		listing.priceLabel,
		listingAskDraft(listing),
		listing.listedByFirm,
		listing.listedByAgent,
	]),
].join("\n");
assert.equal(SAMPLE_LISTINGS_BADGE, "SAMPLE LISTINGS: preview only, not real homes");
assert.equal(LISTING_ASK_LABEL, "Ask about this home");
assert.equal(LISTING_ASK_NOTE.includes("our team"), true);
assert.equal(LISTING_BROKERAGE, "Stemmerman Realty Group, CA DRE #02160224");
assert.equal(listingSourceLine("SAMPLE preview"), "Listing data source: San Diego MLS, updated SAMPLE preview");
assert.equal(/\bfree\b|no[- ]obligation|local realtor|\bloan\b|\brate\b|\bpayment\b|gunnery|gunny|gysgt|marine/i.test(copy), false);

assert.equal(CONVERSION_SEND_TO.sms, "AW-18483340182/DcFGCNTeusodEJbHxe1E");
assert.equal(CONVERSION_SEND_TO.call, "AW-18483340182/d9xZCNfeusodEJbHxe1E");
assert.equal(CONVERSION_SEND_TO.lead, "AW-18483340182/zyRmCNbUuJMdEJbHxe1E");

const buyerPage = readFileSync(new URL("../components/site/BuyerTextLanding.tsx", import.meta.url), "utf8");
const consultPage = readFileSync(new URL("../app/consultation/page.tsx", import.meta.url), "utf8");
const strip = readFileSync(new URL("../components/listings/ListingsStrip.tsx", import.meta.url), "utf8");
assert.equal(consultPage.includes("getBuyerListingsProvider"), true);
assert.equal(consultPage.includes("listingsProvider={getBuyerListingsProvider()}"), true);
assert.equal(buyerPage.includes("<ListingsStrip"), true);
assert.equal(buyerPage.indexOf("<ListingsStrip") < buyerPage.indexOf("<ContactTiles"), true);
assert.equal(strip.includes("SAMPLE"), true);
assert.equal(strip.includes("overflow-x-auto"), true);
assert.equal(strip.includes("7pt"), true);
assert.equal(/\bfree\b|no[- ]obligation|local realtor/i.test(strip), false);

console.log("listings sample tests passed");
