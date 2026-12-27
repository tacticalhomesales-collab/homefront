import { existsSync, readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_POSTER,
	SELLER_VIDEO_PROGRESS_EVENT,
	SELLER_VIDEO_SRC,
	SELLER_VIDEO_TAP_FOR_SOUND,
	SELLER_VIDEO_UNMUTE_EVENT,
	emptySellerVideoWatchClock,
	noteSellerVideoWatch,
	sellerVideoWatchSnapshot,
	shouldSendSellerVideoProgress,
} from "./sellerVideo";

assert.equal(SELLER_VIDEO_SRC, "/seller-video/seller-video-v4m-720.mp4");
assert.equal(SELLER_VIDEO_POSTER, "/seller-video/seller-video-v4m-poster.jpg");
assert.equal(SELLER_VIDEO_TAP_FOR_SOUND, "Tap for sound");
assert.equal(SELLER_VIDEO_PLAY_EVENT, "seller_video_play");
assert.equal(SELLER_VIDEO_UNMUTE_EVENT, "seller_video_unmute");
assert.equal(SELLER_VIDEO_COMPLETE_EVENT, "seller_video_complete");
assert.equal(SELLER_VIDEO_AUTOPLAY_SOUND_EVENT, "seller_video_autoplay_sound");
assert.equal(SELLER_VIDEO_AUTOPLAY_MUTED_EVENT, "seller_video_autoplay_muted");
assert.equal(SELLER_VIDEO_PROGRESS_EVENT, "seller_video_progress");

const publicRoot = new URL("../public/", import.meta.url);
assert.equal(existsSync(new URL(`.${SELLER_VIDEO_SRC}`, publicRoot)), true);
assert.equal(existsSync(new URL(`.${SELLER_VIDEO_POSTER}`, publicRoot)), true);

const video = readFileSync(new URL("../components/site/SellerVideo.tsx", import.meta.url), "utf8");
assert.equal(video.includes('preload="metadata"'), true);
assert.equal(video.includes("playsInline"), true);
assert.equal(video.includes("loop"), false);
assert.equal(video.includes("prefers-reduced-motion"), true);
assert.equal(video.includes("SELLER_VIDEO_TAP_FOR_SOUND"), true);
assert.equal(video.includes("bg-[#fbbf24]"), true);
assert.equal(video.includes("bottom-1"), true);
assert.equal(video.includes("w-[min(100%,210px)]"), true);
assert.equal(video.includes("aspect-[9/16]"), true);
assert.equal(video.includes("--hf-seller-video-h"), true);
assert.equal(video.includes('variant !== "buyer"'), true);
assert.equal(video.includes("max-h-[min(26vh,188px)]"), false);
assert.equal(video.includes("Turn sound on"), false);
assert.equal(video.includes("NotAllowedError"), true);
assert.equal(video.includes("pointerdown"), true);
assert.equal(video.includes("touchend"), true);
assert.equal(video.includes("keydown"), true);
assert.equal(video.includes("scroll"), false);
assert.equal(video.includes("SELLER_VIDEO_AUTOPLAY_SOUND_EVENT"), true);
assert.equal(video.includes("SELLER_VIDEO_AUTOPLAY_MUTED_EVENT"), true);
assert.equal(video.includes("SELLER_VIDEO_PROGRESS_EVENT"), true);
assert.equal(video.includes("logSellerVideoSiteEvent"), true);
assert.equal(video.includes("trackGa4Event(SELLER_VIDEO_PLAY_EVENT"), true);
assert.equal(video.includes("trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT"), true);
assert.equal(video.includes("trackGa4Event(SELLER_VIDEO_COMPLETE_EVENT"), true);
assert.equal(video.includes('variant?: LandingVideoVariant') || video.includes('variant = "seller"'), true);
assert.equal(video.includes("pagehide"), true);
assert.equal(video.includes("priority"), true);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|\bpayment\b|gunnery|gunny|gysgt/i.test(video), false);

let clock = emptySellerVideoWatchClock();
clock = noteSellerVideoWatch(clock, 0);
clock = noteSellerVideoWatch(clock, 0.4);
clock = noteSellerVideoWatch(clock, 0.9);
assert.equal(Math.round(clock.watched * 10) / 10, 0.9);
clock = noteSellerVideoWatch(clock, 12);
assert.equal(Math.round(clock.watched * 10) / 10, 0.9);
clock = noteSellerVideoWatch(clock, 12.3);
assert.equal(Math.round(clock.watched * 10) / 10, 1.2);

const snapshot = sellerVideoWatchSnapshot({ watched: 12.4, duration: 30.546009, muted: true, autoplay: true });
assert.deepEqual(snapshot, { watch_seconds: 12, video_duration: 30.5, muted: true, autoplay: true });
assert.equal(shouldSendSellerVideoProgress(null, 0), false);
assert.equal(shouldSendSellerVideoProgress(null, 4), true);
assert.equal(shouldSendSellerVideoProgress(4, 4), false);
assert.equal(shouldSendSellerVideoProgress(4, 9), true);

const migration = readFileSync(new URL("../supabase/migrations/20261224162053_site_events_seller_video.sql", import.meta.url), "utf8");
assert.match(migration, /seller_video_play/);
assert.match(migration, /seller_video_unmute/);
assert.match(migration, /seller_video_complete/);
assert.match(migration, /seller_video_autoplay_sound/);
assert.match(migration, /seller_video_autoplay_muted/);
assert.match(migration, /seller_video_progress/);
assert.match(migration, /report_engagement/);
assert.equal(/grant /i.test(migration), false);
assert.equal(/alter table public\."Leads"/i.test(migration), false);

console.log("sellerVideo tests passed");
