import { strict as assert } from "node:assert";
import { parseSiteEvent, siteEventFromLocation } from "./siteEvent";

const row = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/real-estate/fallbrook?gclid=GCLID-SECRET-99&utm_source=google&utm_medium=cpc&utm_campaign=fallbrook&utm_content=ad&utm_term=citro&name=Ada&phone=4425550100",
	"https://google.example/search?email=a@b.com&q=fallbrook",
);
assert.ok(row);
assert.equal(row?.event_type, "page_view");
assert.equal(row?.path, "/real-estate/fallbrook");
assert.equal(row?.gclid, "GCLID-SECRET-99");
assert.equal(row?.utm_source, "google");
assert.equal(row?.utm_term, "citro");
assert.equal(row?.referrer?.includes("email"), false);
assert.equal(row?.referrer?.includes("a@b.com"), false);
assert.equal(JSON.stringify(row).includes("Ada"), false);
assert.equal(JSON.stringify(row).includes("4425550100"), false);
assert.deepEqual(Object.keys(row || {}).sort(), [
	"event_type",
	"gclid",
	"path",
	"referrer",
	"utm_campaign",
	"utm_content",
	"utm_medium",
	"utm_source",
	"utm_term",
].sort());

assert.equal(
	siteEventFromLocation("text_tap", "https://www.thehomefront.ai/real-estate/fallbrook?hf_test=1", null),
	null,
);

const tap = parseSiteEvent({ event_type: "text_tap", path: "/real-estate/oceanside" });
assert.equal(tap.ok && !tap.skipped && tap.row.event_type, "text_tap");

const skipped = parseSiteEvent({ event_type: "form_start", path: "/consultation", hf_test: "1" });
assert.equal(skipped.ok && skipped.skipped, true);

const rejected = parseSiteEvent({ event_type: "purchase", path: "/" });
assert.equal(rejected.ok, false);
if (!rejected.ok) assert.equal(rejected.error, "invalid_event");

const longPath = parseSiteEvent({ event_type: "page_view", path: `/${"a".repeat(400)}` });
assert.equal(longPath.ok, false);
if (!longPath.ok) assert.equal(longPath.error, "over_length");

const emailPath = parseSiteEvent({ event_type: "page_view", path: "/a@b.com" });
assert.equal(emailPath.ok, false);

const phoneUtm = parseSiteEvent({
	event_type: "call_tap",
	path: "/contact",
	utm_term: "442-436-8161",
	gclid: "click-id",
});
assert.equal(phoneUtm.ok && !phoneUtm.skipped && phoneUtm.row.utm_term, null);
assert.equal(phoneUtm.ok && !phoneUtm.skipped && phoneUtm.row.gclid, "click-id");

const numericClick = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/consultation?offer=buyer&gclid=1234567890123&utm_source=google",
	null,
);
assert.equal(numericClick?.gclid, "1234567890123");
assert.equal(numericClick?.utm_source, "google");

console.log("siteEvent tests passed");
