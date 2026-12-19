import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	LOCAL_LISTINGS_CHANGE_CITY,
	LOCAL_LISTINGS_CONSENT,
	LOCAL_LISTINGS_CTA,
	LOCAL_LISTINGS_NOTE,
	LOCAL_LISTINGS_REVALIDATE_SECONDS,
	LOCAL_LISTINGS_SWIPE,
	PROPERTYRADAR_LISTINGS_URL,
	customMarketReportHeading,
	decodeGeoHeader,
	fetchLocalListings,
	formatListingPrice,
	formatListingSpecs,
	listingInquiryPrompt,
	listingsNearHeading,
	localListingsCacheKey,
	parsePropertyRadarListings,
	propertyRadarListingsCriteria,
	publicListingsJson,
	requestListingsPrompt,
	resolveLocalListingsPlace,
	sanitizePublicListing,
} from "./localListings";

assert.equal(LOCAL_LISTINGS_REVALIDATE_SECONDS, 259200);
assert.equal(PROPERTYRADAR_LISTINGS_URL.includes("Purchase=1"), true);
assert.equal(PROPERTYRADAR_LISTINGS_URL.includes("Limit=12"), true);
assert.equal(
	PROPERTYRADAR_LISTINGS_URL.includes("Fields=RadarID,Address,City,State,ZipFive,ListingPrice,Beds,Baths,SqFt,DaysOnMarket,PType"),
	true,
);
assert.equal(PROPERTYRADAR_LISTINGS_URL.includes("Owner"), false);
assert.equal(listingsNearHeading("Fallbrook", "CA"), "Listings near Fallbrook, CA");
assert.equal(LOCAL_LISTINGS_CHANGE_CITY, "Change city ▾");
assert.equal(LOCAL_LISTINGS_SWIPE, "Swipe →");
assert.equal(LOCAL_LISTINGS_CTA, "Get photos & tour times →");
assert.equal(
	LOCAL_LISTINGS_NOTE,
	"Listing details subject to change. Kienan Wubs, DRE #02044387, Stemmerman Realty Group.",
);
assert.equal(requestListingsPrompt("Temecula"), "Request active listings in Temecula");
assert.equal(
	listingInquiryPrompt("123 Main St"),
	"Ask about 123 Main St — get full MLS photos, disclosures, and tour times",
);
assert.equal(
	customMarketReportHeading("San Diego", "CA"),
	"Visiting from San Diego, CA? Get a Custom San Diego Market Report",
);
assert.equal(LOCAL_LISTINGS_CONSENT.includes("By submitting"), true);

assert.equal(decodeGeoHeader("San%20Diego"), "San Diego");
assert.equal(decodeGeoHeader("Fallbrook"), "Fallbrook");
assert.deepEqual(resolveLocalListingsPlace({}), { city: "Fallbrook", state: "CA", source: "fallback" });
assert.deepEqual(resolveLocalListingsPlace({ ipCity: "San%20Diego", ipState: "ca" }), {
	city: "San Diego",
	state: "CA",
	source: "ip",
});
assert.deepEqual(resolveLocalListingsPlace({ queryCity: "oceanside", queryState: "CA", ipCity: "Austin", ipState: "TX" }), {
	city: "Oceanside",
	state: "CA",
	source: "query",
});
assert.equal(resolveLocalListingsPlace({ fallback: false }), null);
assert.equal(localListingsCacheKey("San Diego", "ca"), "san diego|CA");
assert.deepEqual(propertyRadarListingsCriteria("Fallbrook", "CA"), [
	{ name: "City", value: ["Fallbrook"] },
	{ name: "State", value: ["CA"] },
	{ name: "isListedForSale", value: [1] },
]);

const dirty = {
	RadarID: "P123ABC",
	Address: "123 Main St",
	City: "Fallbrook",
	State: "CA",
	ZipFive: "92028",
	ListingPrice: 849000,
	Beds: 4,
	Baths: 3,
	SqFt: 2340,
	DaysOnMarket: 12,
	PType: "SFR",
	Owner: "Private Owner",
	OwnerPhone: "7605550100",
	Email: "owner@example.com",
	TotalLoanBalance: 400000,
	AvailableEquity: 200000,
};
const clean = sanitizePublicListing(dirty, "Fallbrook", "CA");
assert.ok(clean);
assert.equal(clean?.address, "123 Main St");
assert.equal(clean?.price, 849000);
assert.equal(clean?.beds, 4);
assert.equal(clean?.baths, 3);
assert.equal(clean?.sqft, 2340);
assert.equal(clean?.daysOnMarket, 12);
assert.equal(formatListingPrice(849000), "$849,000");
assert.equal(formatListingSpecs(clean!), "4 bd · 3 ba · 2,340 sq ft · 12 days on market");
const publicJson = publicListingsJson([clean!]);
assert.equal(publicJson.includes("Private Owner"), false);
assert.equal(publicJson.includes("7605550100"), false);
assert.equal(publicJson.includes("owner@example.com"), false);
assert.equal(publicJson.includes("TotalLoanBalance"), false);
assert.equal(publicJson.includes("AvailableEquity"), false);
assert.equal(/\bowner\b|\bphone\b|\bemail\b|\bloan\b|\blien\b|\bmortgage\b/i.test(publicJson), false);

assert.equal(sanitizePublicListing({ Owner: "Nope" }, "Fallbrook", "CA"), null);
assert.deepEqual(parsePropertyRadarListings({ results: [] }, "Fallbrook", "CA"), []);
assert.equal(parsePropertyRadarListings({ results: [dirty] }, "Fallbrook", "CA").length, 1);

async function assertFetch() {
	const missingKey = await fetchLocalListings({ city: "Fallbrook", state: "CA", apiKey: "" });
	assert.deepEqual(missingKey, []);

	const emptyCity = await fetchLocalListings({
		city: "Nowhere",
		state: "CA",
		apiKey: "radar-key",
		fetchImpl: async () => new Response(JSON.stringify({ results: [], resultCount: 0 }), { status: 200 }),
	});
	assert.deepEqual(emptyCity, []);

	let failed = false;
	try {
		await fetchLocalListings({
			city: "Fallbrook",
			state: "CA",
			apiKey: "radar-key",
			fetchImpl: async () => new Response("nope", { status: 500 }),
		});
	} catch {
		failed = true;
	}
	assert.equal(failed, true);

	const live = await fetchLocalListings({
		city: "Fallbrook",
		state: "CA",
		apiKey: "radar-key",
		fetchImpl: async (input, init) => {
			assert.equal(String(input), PROPERTYRADAR_LISTINGS_URL);
			assert.equal(init?.method, "POST");
			const body = JSON.parse(String(init?.body || "{}")) as { Criteria?: unknown };
			assert.deepEqual(body.Criteria, propertyRadarListingsCriteria("Fallbrook", "CA"));
			return new Response(JSON.stringify({ results: [dirty] }), { status: 200 });
		},
	});
	assert.equal(live.length, 1);
	assert.equal(live[0]?.address, "123 Main St");
	assert.equal(JSON.stringify(live).includes("Private Owner"), false);
}

const route = readFileSync(new URL("../app/api/local-listings/route.ts", import.meta.url), "utf8");
const carousel = readFileSync(new URL("../components/site/LocalListingsCarousel.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");
const homeHero = readFileSync(new URL("../components/site/HomeHero.tsx", import.meta.url), "utf8");
const homePage = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const buyingLanding = readFileSync(new URL("../components/site/BuyingLanding.tsx", import.meta.url), "utf8");
const marketPage = readFileSync(new URL("../app/market-report/page.tsx", import.meta.url), "utf8");
const marketView = readFileSync(new URL("../components/site/MarketReportView.tsx", import.meta.url), "utf8");
const customForm = readFileSync(new URL("../components/site/CustomMarketReportForm.tsx", import.meta.url), "utf8");
const visitorLocation = readFileSync(new URL("./visitorLocation.ts", import.meta.url), "utf8");
const kienanNote = readFileSync(new URL("./homeIntro.ts", import.meta.url), "utf8");

assert.equal(route.includes("unstable_cache"), true);
assert.equal(route.includes("LOCAL_LISTINGS_REVALIDATE_SECONDS"), true);
assert.equal(route.includes("x-vercel-ip-city"), true);
assert.equal(route.includes("x-vercel-ip-country-region"), true);
assert.equal(route.includes("PROPERTYRADAR_API_KEY"), true);
assert.equal(carousel.includes("Listings near") || carousel.includes("listingsNearHeading"), true);
assert.equal(carousel.includes("overflow-x-auto"), true);
assert.equal(carousel.includes("snap-x"), true);
assert.equal(carousel.includes("snap-mandatory"), true);
assert.equal(carousel.includes("h-[180px]"), true);
assert.equal(carousel.includes("w-[220px]"), true);
assert.equal(carousel.includes("#172840"), true);
assert.equal(carousel.includes("#2b4568"), true);
assert.equal(carousel.includes("#38bdf8"), true);
assert.equal(carousel.includes("#fbbf24"), true);
assert.equal(carousel.includes("/api/lead"), true);
assert.equal(carousel.includes("createPortal"), true);
assert.equal(carousel.includes("z-[80]"), true);
assert.equal(carousel.includes("type=\"checkbox\""), false);
assert.equal(carousel.includes("zillow") || carousel.includes("redfin") || carousel.includes("Zillow") || carousel.includes("Redfin"), false);
assert.equal(carousel.includes("LOCAL_LISTINGS_CONSENT"), true);
assert.equal(carousel.lastIndexOf("LOCAL_LISTINGS_SUBMIT") < carousel.lastIndexOf("LOCAL_LISTINGS_CONSENT"), true);

assert.equal(homeHero.includes("/photos/team-four.jpg"), true);
assert.equal(homeHero.includes("LocalListingsCarousel"), false);
assert.equal(homePage.includes("<HomeHero />"), true);
assert.equal(homeScreen.indexOf("<SavingsCard") < homeScreen.indexOf("<LocalListingsCarousel"), true);
assert.equal(homeScreen.indexOf("<LocalListingsCarousel") < homeScreen.indexOf("<TeamSection"), true);
assert.equal(buyingLanding.includes("LocalListingsCarousel"), true);
assert.equal(buyingLanding.indexOf("<SavingsCard") < buyingLanding.indexOf("<LocalListingsCarousel"), true);
assert.equal(/\bfree\b|no[- ]obligation/i.test(buyingLanding + carousel), false);

assert.equal(marketPage.includes("visitorLocationFromHeaders"), true);
assert.equal(visitorLocation.includes("x-vercel-ip-city"), true);
assert.equal(visitorLocation.includes("x-vercel-ip-country-region"), true);
assert.equal(marketView.includes("CustomMarketReportForm"), true);
assert.equal(marketView.includes("$922,500") || marketView.includes("MARKET_REPORT_CITIES"), true);
assert.equal(customForm.includes("/api/lead"), true);
assert.equal(customForm.includes("type=\"checkbox\""), false);
assert.equal(customForm.includes("Phone or email"), true);

assert.equal(
	kienanNote.includes(
		"Retired Marine Corps engineer who has helped clients since 2016. Leads HomeFront Realty Group in Fallbrook, is a licensed loan originator, and serves as CEO and founder of One West General Contracting.",
	),
	true,
);
assert.equal(/gunnery|gunny|gysgt/i.test(carousel + customForm + marketView + homeScreen), false);

assertFetch()
	.then(() => {
		console.log("local listings tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
