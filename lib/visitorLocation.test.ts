import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	buyingServingBadge,
	decodeGeoHeader,
	isSearchCrawler,
	formatVisitorPlace,
	isMarketReportCity,
	sanitizePreviewPlace,
	sellerLookupNoteFor,
	titleCasePlace,
	visitorLocationFromHeaders,
	visitorLocationFromRequest,
} from "./visitorLocation";

assert.equal(decodeGeoHeader("San%20Diego"), "San Diego");
assert.equal(decodeGeoHeader("San Diego"), "San Diego");
assert.equal(decodeGeoHeader("San+Diego"), "San Diego");
assert.equal(decodeGeoHeader("  Oceanside  "), "Oceanside");
assert.equal(decodeGeoHeader(""), null);
assert.equal(decodeGeoHeader(null), null);

assert.equal(sanitizePreviewPlace("Vista"), "Vista");
assert.equal(sanitizePreviewPlace("  bozeman  "), "bozeman");
assert.equal(sanitizePreviewPlace("San Diego"), "San Diego");
assert.equal(sanitizePreviewPlace("Winston-Salem"), "Winston-Salem");
assert.equal(sanitizePreviewPlace("Vista!!!"), "Vista");
assert.equal(sanitizePreviewPlace("<script>alert(1)</script>"), "scriptalertscript");
assert.equal(sanitizePreviewPlace("a".repeat(80))?.length, 40);
assert.equal(sanitizePreviewPlace("123"), null);
assert.equal(sanitizePreviewPlace(""), null);
assert.equal(sanitizePreviewPlace(["Vista", "ignored"]), "Vista");
assert.equal(titleCasePlace("vista"), "Vista");
assert.equal(titleCasePlace("san diego"), "San Diego");
assert.equal(titleCasePlace("winston-salem"), "Winston-Salem");

assert.deepEqual(
	visitorLocationFromRequest({
		cityHeader: "San%20Diego",
		regionHeader: "CA",
		countryHeader: "US",
	}),
	{ city: "San Diego", state: "CA" },
);
assert.deepEqual(
	visitorLocationFromRequest({
		cityHeader: "Fallbrook",
		regionHeader: "ca",
		countryHeader: "us",
	}),
	{ city: "Fallbrook", state: "CA" },
);
assert.equal(visitorLocationFromRequest({ cityHeader: "Toronto", regionHeader: "ON", countryHeader: "CA" }), null);
assert.equal(visitorLocationFromRequest({ cityHeader: "Vista", regionHeader: "CA" }), null);
assert.equal(visitorLocationFromRequest({}), null);
assert.equal(
	visitorLocationFromRequest({
		cityHeader: "Vista",
		regionHeader: "California",
		countryHeader: "US",
	}),
	null,
);

assert.deepEqual(
	visitorLocationFromRequest({
		previewCity: "vista",
		previewState: "ca",
	}),
	{ city: "Vista", state: "CA" },
);
assert.deepEqual(
	visitorLocationFromRequest({
		cityHeader: "Fallbrook",
		regionHeader: "CA",
		countryHeader: "US",
		previewCity: "Bozeman",
		previewState: "MT",
	}),
	{ city: "Bozeman", state: "MT" },
);
assert.equal(
	visitorLocationFromRequest({
		previewCity: "Vista",
		previewState: "California",
	}),
	null,
);
assert.deepEqual(
	visitorLocationFromHeaders(
		{
			get(name: string) {
				if (name === "x-vercel-ip-city") return "Oceanside";
				if (name === "x-vercel-ip-country-region") return "CA";
				if (name === "x-vercel-ip-country") return "US";
				return null;
			},
		},
		{},
	),
	{ city: "Oceanside", state: "CA" },
);

assert.equal(formatVisitorPlace({ city: "Vista", state: "CA" }), "Vista, CA");
assert.equal(isMarketReportCity("Fallbrook"), true);
assert.equal(isMarketReportCity("temecula"), true);
assert.equal(isMarketReportCity("Oceanside"), true);
assert.equal(isMarketReportCity("Vista"), false);
assert.equal(buyingServingBadge(null), null);
assert.equal(buyingServingBadge({ city: "Vista", state: "CA" }), "Serving buyers in Vista, CA & nationwide");
assert.equal(sellerLookupNoteFor(null, "Nationwide data · Takes 5 seconds"), "Nationwide data · Takes 5 seconds");
assert.equal(
	sellerLookupNoteFor({ city: "Bozeman", state: "MT" }, "Nationwide data · Takes 5 seconds"),
	"Instant estimates for Bozeman, MT & nationwide",
);
assert.equal(isSearchCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
assert.equal(isSearchCrawler("Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
assert.equal(isSearchCrawler("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), false);
assert.equal(isSearchCrawler(null), false);

const helper = readFileSync(new URL("./visitorLocation.ts", import.meta.url), "utf8");
assert.equal(helper.includes("x-vercel-ip-city"), true);
assert.equal(helper.includes("x-vercel-ip-country-region"), true);
assert.equal(helper.includes("x-vercel-ip-country"), true);
assert.equal(/gunnery|gunny|gysgt/i.test(helper), false);

console.log("visitor location tests passed");
