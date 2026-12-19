import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	MARKET_REPORT_CITIES,
	MARKET_REPORT_COMMENTARY,
	MARKET_REPORT_COMMENTARY_TITLE,
	MARKET_REPORT_ESTIMATE_LABEL,
	MARKET_REPORT_PERIOD,
	MARKET_REPORT_SOURCE_NOTE,
	MARKET_REPORT_TITLE,
	marketReportCopy,
} from "./marketReport";
import { customMarketReportHeading } from "./localListings";

assert.equal(MARKET_REPORT_PERIOD, "November 2026");
assert.equal(MARKET_REPORT_TITLE, "North County Market Update");
assert.equal(MARKET_REPORT_COMMENTARY_TITLE, "What's happening in North County");
assert.equal(MARKET_REPORT_ESTIMATE_LABEL, "Get your free instant home estimate");
assert.deepEqual(
	MARKET_REPORT_CITIES.map((city) => [city.name, city.medianSalePrice, city.homesSold]),
	[
		["Fallbrook", "$922,500", 32],
		["Temecula", "$716,500", 74],
		["Oceanside", "$835,000", 101],
	],
);
assert.equal(MARKET_REPORT_CITIES.length, 3);
assert.equal(MARKET_REPORT_COMMENTARY.length, 3);
assert.equal(MARKET_REPORT_SOURCE_NOTE.includes("November 2026"), true);
assert.equal(MARKET_REPORT_SOURCE_NOTE.includes("city-wide"), true);

const copy = marketReportCopy();
assert.equal(copy.includes("$922,500"), true);
assert.equal(copy.includes("$716,500"), true);
assert.equal(copy.includes("$835,000"), true);
assert.equal(/\b(mortgage|loan|rate|contractor|lien)\b/i.test(copy), false);
assert.equal(/gunnery|gunny|gysgt|sergeant|corporal|private first class/i.test(copy), false);
assert.equal(/year[- ]over[- ]year|\byoy\b|days on market|\bdom\b|inventory/i.test(copy), false);
assert.equal(/%/.test(copy), false);
assert.equal(
	customMarketReportHeading("San Diego", "CA"),
	"Visiting from San Diego, CA? Get a Custom San Diego Market Report",
);

const marketView = readFileSync(new URL("../components/site/MarketReportView.tsx", import.meta.url), "utf8");
assert.equal(marketView.includes("MARKET_REPORT_CITIES"), true);
assert.equal(marketView.includes("CustomMarketReportCard"), true);
assert.equal(marketView.includes("redfin") || marketView.includes("Redfin"), false);

console.log("market report tests passed");
