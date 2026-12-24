import { existsSync, readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_POSTER,
	SELLER_VIDEO_SRC,
	SELLER_VIDEO_TAP_FOR_SOUND,
	SELLER_VIDEO_UNMUTE_EVENT,
} from "./sellerVideo";

assert.equal(SELLER_VIDEO_SRC, "/seller-video/seller-video-v4m-720.mp4");
assert.equal(SELLER_VIDEO_POSTER, "/seller-video/seller-video-v4m-poster.jpg");
assert.equal(SELLER_VIDEO_TAP_FOR_SOUND, "Tap for sound");
assert.equal(SELLER_VIDEO_PLAY_EVENT, "seller_video_play");
assert.equal(SELLER_VIDEO_UNMUTE_EVENT, "seller_video_unmute");
assert.equal(SELLER_VIDEO_COMPLETE_EVENT, "seller_video_complete");
assert.equal(SELLER_VIDEO_AUTOPLAY_SOUND_EVENT, "seller_video_autoplay_sound");
assert.equal(SELLER_VIDEO_AUTOPLAY_MUTED_EVENT, "seller_video_autoplay_muted");

const publicRoot = new URL("../public/", import.meta.url);
assert.equal(existsSync(new URL(`.${SELLER_VIDEO_SRC}`, publicRoot)), true);
assert.equal(existsSync(new URL(`.${SELLER_VIDEO_POSTER}`, publicRoot)), true);

const video = readFileSync(new URL("../components/site/SellerVideo.tsx", import.meta.url), "utf8");
assert.equal(video.includes('preload="metadata"'), true);
assert.equal(video.includes("playsInline"), true);
assert.equal(video.includes("loop"), false);
assert.equal(video.includes("prefers-reduced-motion"), true);
assert.equal(video.includes("SELLER_VIDEO_TAP_FOR_SOUND"), true);
assert.equal(video.includes("NotAllowedError"), true);
assert.equal(video.includes("pointerdown"), true);
assert.equal(video.includes("touchend"), true);
assert.equal(video.includes("keydown"), true);
assert.equal(video.includes("scroll"), false);
assert.equal(video.includes("SELLER_VIDEO_AUTOPLAY_SOUND_EVENT"), true);
assert.equal(video.includes("SELLER_VIDEO_AUTOPLAY_MUTED_EVENT"), true);
assert.equal(video.includes("priority"), true);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|\bpayment\b|gunnery|gunny|gysgt/i.test(video), false);

console.log("sellerVideo tests passed");
