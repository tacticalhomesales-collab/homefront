import { strict as assert } from "node:assert";
import { CMA_SAMPLE_PAGES, CMA_SAMPLE_PDF, CMA_VALUE_TEXT, HOME_VALUE_GETS, HOME_VALUE_PITCH, HOME_VALUE_TITLE, cmaPitch } from "./cma";
import { acceptMarketUpdate, listMarketUpdates, SAMPLE_MARKET_UPDATES } from "../market/updates";

const pitch = cmaPitch();
assert.equal(CMA_VALUE_TEXT, "");
assert.equal(pitch.includes("In-depth MLS competitive market analysis"), true);
assert.equal(pitch.includes("free from HomeFront"), true);
assert.equal(/\$\d/.test(pitch), false);
assert.equal(HOME_VALUE_TITLE, "Free home value report");
assert.equal(HOME_VALUE_PITCH, pitch);
assert.equal(/\bCMA\b|\$\d|\$200/.test([HOME_VALUE_TITLE, HOME_VALUE_PITCH, ...HOME_VALUE_GETS].join(" ")), false);
assert.equal(HOME_VALUE_GETS.length, 4);
assert.equal(cmaPitch("about the price of a dinner out").includes("about the price of a dinner out"), true);
assert.equal(CMA_SAMPLE_PAGES.length, 0);
assert.equal(CMA_SAMPLE_PDF, "");

assert.equal(SAMPLE_MARKET_UPDATES.every((update) => update.sample === true), true);
assert.equal(SAMPLE_MARKET_UPDATES.every((update) => update.summary.includes("not market data")), true);
assert.equal(/\$\d|\bmedian\b|\bpercent\b/i.test(SAMPLE_MARKET_UPDATES.map((update) => update.summary).join(" ")), false);
assert.equal(listMarketUpdates("Fallbrook").every((update) => update.area === "Fallbrook"), true);

const blocked = acceptMarketUpdate(
  { area: "Vista", publishedOn: "2026-12-12", source: "CRMLS", summary: "Posted by the job." },
  null,
  null
);
assert.equal(blocked.ok, false);

const accepted = acceptMarketUpdate(
  { area: "Vista", publishedOn: "2026-12-12", source: "CRMLS", summary: "Posted by the job." },
  "job-token",
  "job-token"
);
assert.equal(accepted.ok, true);
if (!accepted.ok) throw new Error("expected the update to be accepted");
assert.equal(accepted.persisted, false);
assert.equal(accepted.update.sample, false);
assert.equal(listMarketUpdates("Vista").some((update) => update.id === accepted.update.id), true);

console.log("cma and market update checks passed");
