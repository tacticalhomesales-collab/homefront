import { strict as assert } from "node:assert";
import { LANDING_ATTR_KEY } from "./landingAttribution";
import { parseSiteEvent } from "./siteEvent";
import { planSellerVideoSiteEvent } from "./sellerVideoEvents";
import {
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_PROGRESS_EVENT,
	SELLER_VIDEO_UNMUTE_EVENT,
} from "./sellerVideo";

const visit = "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83";
const memory = new Map<string, string>();
Object.defineProperty(globalThis, "sessionStorage", {
	value: {
		getItem: (key: string) => memory.get(key) ?? null,
		setItem: (key: string, value: string) => {
			memory.set(key, value);
		},
		removeItem: (key: string) => {
			memory.delete(key);
		},
	},
	configurable: true,
});

memory.set(
	LANDING_ATTR_KEY,
	JSON.stringify({
		gclid: "GCLID-VIDEO",
		utm_source: "google",
		utm_medium: "cpc",
		utm_campaign: "seller",
		utm_term: "fallbrook realtor",
	}),
);

const snapshot = { watch_seconds: 7, video_duration: 30.5, muted: true, autoplay: true };
const href = "https://www.thehomefront.ai/consultation?offer=seller&hf_test=1";
const events = [
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_UNMUTE_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_PROGRESS_EVENT,
] as const;

for (const eventType of events) {
	const body = planSellerVideoSiteEvent(
		eventType,
		href,
		"https://google.example/search?q=fallbrook",
		snapshot,
		visit,
		390,
		"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
		true,
	);
	assert.ok(body);
	assert.equal(body?.event_type, eventType);
	assert.equal(body?.path, "/consultation");
	assert.equal(body?.gclid, "GCLID-VIDEO");
	assert.equal(body?.utm_source, "google");
	assert.equal(body?.utm_term, "fallbrook realtor");
	assert.equal(body?.hf_test, "1");
	assert.equal(body?.metadata.session_id, visit);
	assert.equal(body?.metadata.watch_seconds, 7);
	assert.equal(body?.metadata.video_duration, 30.5);
	assert.equal(body?.metadata.muted, true);
	assert.equal(body?.metadata.autoplay, true);
	assert.equal(body?.metadata.offer, "seller");
	assert.equal(body?.metadata.device, "mobile");
	assert.equal("name" in (body?.metadata || {}), false);
	assert.equal("phone" in (body?.metadata || {}), false);
	assert.equal("email" in (body?.metadata || {}), false);
	assert.equal("address" in (body?.metadata || {}), false);
	assert.equal("notes" in (body?.metadata || {}), false);
	assert.equal("lead_name" in (body?.metadata || {}), false);
	assert.equal("lead_phone" in (body?.metadata || {}), false);
	assert.equal("lead_email" in (body?.metadata || {}), false);

	const skipped = parseSiteEvent(body);
	assert.equal(skipped.ok && skipped.skipped, true);

	const stored = parseSiteEvent({ ...body, hf_test: undefined });
	assert.equal(stored.ok && !stored.skipped && stored.row.event_type, eventType);
	assert.equal(stored.ok && !stored.skipped && stored.row.metadata.watch_seconds, 7);
	assert.equal(stored.ok && !stored.skipped && stored.row.metadata.video_duration, 30.5);
	assert.equal(stored.ok && !stored.skipped && stored.row.metadata.session_id, visit);
}

const live = planSellerVideoSiteEvent(
	SELLER_VIDEO_PLAY_EVENT,
	"https://www.thehomefront.ai/consultation?offer=seller&gclid=GCLID-LIVE",
	null,
	{ watch_seconds: 0, muted: false, autoplay: true },
	visit,
	1280,
	"Mozilla/5.0 (Macintosh)",
	false,
);
assert.equal(live?.hf_test, undefined);
assert.equal(live?.gclid, "GCLID-LIVE");
assert.equal(live?.metadata.watch_seconds, 0);
assert.equal(live?.metadata.device, "desktop");
assert.equal("video_duration" in (live?.metadata || {}), false);

const sellVideo = planSellerVideoSiteEvent(
	SELLER_VIDEO_PLAY_EVENT,
	"https://www.thehomefront.ai/sell?hf_test=1",
	null,
	{ watch_seconds: 3, muted: true, autoplay: true },
	visit,
	390,
	"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
	true,
);
assert.equal(sellVideo?.path, "/sell");
assert.equal(sellVideo?.hf_test, "1");

const buyerPlay = planSellerVideoSiteEvent(
	SELLER_VIDEO_PLAY_EVENT,
	"https://www.thehomefront.ai/buying?hf_test=1",
	null,
	{ watch_seconds: 2, muted: true, autoplay: true },
	visit,
	390,
	"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
	true,
	"buyer",
);
assert.equal(buyerPlay?.event_type, "seller_video_play");
assert.equal(buyerPlay?.path, "/buying");
assert.equal(buyerPlay?.metadata.video, "buyer");
assert.equal(buyerPlay?.metadata.offer, "buyer");
assert.equal(buyerPlay?.hf_test, "1");

console.log("sellerVideoEvents tests passed");
