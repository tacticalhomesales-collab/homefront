import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	MARKET_REPORT_CITIES,
	MARKET_REPORT_COMMENTARY,
	MARKET_REPORT_COMMENTARY_TITLE,
	MARKET_REPORT_CUSTOM_SOURCE,
	MARKET_REPORT_CUSTOM_SUBMIT,
	MARKET_REPORT_ESTIMATE_LABEL,
	MARKET_REPORT_PERIOD,
	MARKET_REPORT_SNAPSHOT_NOTE,
	MARKET_REPORT_SOURCE_NOTE,
	MARKET_REPORT_TITLE,
	MARKET_REPORT_YOUR_AREA,
	marketReportCopy,
	orderedMarketReportCities,
} from "./marketReport";

assert.equal(MARKET_REPORT_PERIOD, "November 2026");
assert.equal(MARKET_REPORT_TITLE, "North County Market Update");
assert.equal(MARKET_REPORT_COMMENTARY_TITLE, "What's happening in North County");
assert.equal(MARKET_REPORT_ESTIMATE_LABEL, "Get your free instant home estimate");
assert.equal(MARKET_REPORT_YOUR_AREA, "Your area");
assert.equal(MARKET_REPORT_CUSTOM_SUBMIT, "Get my report");
assert.equal(MARKET_REPORT_SNAPSHOT_NOTE, "View our verified North County snapshot");
assert.equal(MARKET_REPORT_CUSTOM_SOURCE, "market_report_custom");
assert.deepEqual(
	orderedMarketReportCities("Temecula").map((city) => city.name),
	["Temecula", "Fallbrook", "Oceanside"],
);
assert.deepEqual(
	orderedMarketReportCities("oceanside").map((city) => city.name),
	["Oceanside", "Fallbrook", "Temecula"],
);
assert.deepEqual(
	orderedMarketReportCities("Vista").map((city) => city.name),
	["Fallbrook", "Temecula", "Oceanside"],
);
assert.deepEqual(
	orderedMarketReportCities(null).map((city) => city.name),
	["Fallbrook", "Temecula", "Oceanside"],
);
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
assert.equal(copy.includes("Vista"), false);
assert.equal(copy.includes("Bozeman"), false);
assert.equal(/redfin/i.test(copy), false);

const marketView = readFileSync(new URL("../components/site/MarketReportView.tsx", import.meta.url), "utf8");
const customForm = readFileSync(new URL("../components/site/CustomMarketReportForm.tsx", import.meta.url), "utf8");
assert.equal(marketView.includes("MARKET_REPORT_YOUR_AREA"), true);
assert.equal(marketView.includes("customMarketReportHeading"), true);
assert.equal(marketView.includes("#101c2e"), true);
assert.equal(marketView.includes("#172840"), true);
assert.equal(marketView.includes("#38bdf8"), true);
assert.equal(customForm.includes("market_report_custom") || customForm.includes("MARKET_REPORT_CUSTOM_SOURCE"), true);
assert.equal(customForm.includes("type=\"checkbox\""), false);
assert.equal(customForm.includes("Phone or email"), true);
assert.equal(/redfin/i.test(marketView + customForm), false);
assert.equal(/gunnery|gunny|gysgt/i.test(marketView + customForm), false);

console.log("market report tests passed");
