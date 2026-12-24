import { strict as assert } from "node:assert";
import {
	claimStep,
	consultationStepToken,
	deviceKind,
	funnelMetadata,
	offerFromSearch,
	reachedScrollDepths,
	readOrCreateVisitId,
	scrollDepthPercent,
} from "./funnelEvent";

const visit = "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83";

assert.equal(deviceKind(390, "Mozilla/5.0"), "mobile");
assert.equal(deviceKind(1280, "Mozilla/5.0 (Macintosh)"), "desktop");
assert.equal(deviceKind(1024, "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "mobile");
assert.equal(offerFromSearch("?offer=buyer&gclid=abc"), "buyer");
assert.equal(offerFromSearch("?offer=other"), null);

assert.equal(scrollDepthPercent(0, 2000, 800), 0);
assert.equal(scrollDepthPercent(600, 2000, 800), 50);
assert.equal(scrollDepthPercent(0, 700, 800), 100);
assert.deepEqual(reachedScrollDepths(50), [25, 50]);
assert.deepEqual(reachedScrollDepths(24), []);

assert.equal(consultationStepToken("/consultation", "?offer=buyer", "page_view"), "/consultation|buyer|page_view");
assert.equal(consultationStepToken("/consultation", "?offer=seller", "scroll_depth", { scroll_depth: 75 }), null);
assert.equal(consultationStepToken("/consultation", "?offer=buyer", "page_exit", { time_on_page_seconds: 12 }), null);
assert.equal(consultationStepToken("/consultation", "?offer=buyer", "text_tap"), null);
assert.equal(consultationStepToken("/consultation", "?offer=seller", "area_selected"), null);
assert.equal(consultationStepToken("/contact", "?offer=buyer", "page_view"), null);
assert.equal(consultationStepToken("/consultation", "", "page_view"), null);

const meta = funnelMetadata({
	eventType: "page_view",
	search: "?offer=buyer&gclid=abc",
	sessionId: visit,
	width: 390,
	userAgent: "Mozilla/5.0",
});
assert.equal(meta.session_id, visit);
assert.equal(meta.offer, "buyer");
assert.equal(meta.device, "mobile");
assert.equal("area" in meta, false);

const tap = funnelMetadata({
	eventType: "text_tap",
	search: "?offer=seller",
	sessionId: visit,
	width: 390,
	userAgent: "Mozilla/5.0",
});
assert.equal(tap.session_id, visit);
assert.equal(tap.offer, "seller");
assert.equal("device" in tap, false);
assert.equal(JSON.stringify(tap).includes("name"), false);

const exit = funnelMetadata({
	eventType: "page_exit",
	search: "?offer=buyer",
	sessionId: visit,
	width: 1280,
	userAgent: "Mozilla/5.0 (Macintosh)",
	details: { time_on_page_seconds: 12, scroll_depth: 75 },
});
assert.equal(exit.session_id, visit);
assert.equal(exit.time_on_page_seconds, 12);
assert.equal(exit.scroll_depth, 75);

const estimateFailed = funnelMetadata({
	eventType: "estimate_failed",
	search: "?offer=seller",
	sessionId: visit,
	width: 390,
	userAgent: "Mozilla/5.0",
	details: { error: "lookup" },
});
assert.equal(estimateFailed.session_id, visit);
assert.equal(estimateFailed.offer, "seller");
assert.equal(estimateFailed.error, "lookup");
assert.equal("address" in estimateFailed, false);

const memory = new Map<string, string>();
const storage = {
	getItem: (key: string) => memory.get(key) ?? null,
	setItem: (key: string, value: string) => {
		memory.set(key, value);
	},
} as unknown as Storage;
assert.equal(readOrCreateVisitId(storage, () => visit), visit);
assert.equal(readOrCreateVisitId(storage, () => "not-used"), visit);

const claims = new Set<string>();
const token = "/consultation|buyer|name_entered";
assert.equal(claimStep(storage, token, claims), true);
assert.equal(claimStep(storage, token, claims), false);
assert.equal(claimStep(storage, token, new Set()), false);

console.log("funnelEvent tests passed");
