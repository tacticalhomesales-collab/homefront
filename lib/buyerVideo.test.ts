import { existsSync, readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BUYER_VIDEO_FALLBACK_POSTER,
	BUYER_VIDEO_METADATA,
	BUYER_VIDEO_POSTER,
	BUYER_VIDEO_SRC,
} from "./buyerVideo";
import { buyerVideoAssets } from "./buyerVideoReady";

assert.equal(BUYER_VIDEO_SRC, "/buyer-video/buyer-video-720-v2.mp4");
assert.equal(BUYER_VIDEO_POSTER, "/buyer-video/buyer-video-poster.jpg");
assert.equal(BUYER_VIDEO_FALLBACK_POSTER, "/photos/team-four-1080.jpg");
assert.equal(BUYER_VIDEO_METADATA, "buyer");

const publicRoot = new URL("../public/", import.meta.url);
assert.equal(existsSync(new URL(`.${BUYER_VIDEO_FALLBACK_POSTER}`, publicRoot)), true);
assert.equal(existsSync(new URL(`.${BUYER_VIDEO_SRC}`, publicRoot)), true);
assert.equal(existsSync(new URL(`.${BUYER_VIDEO_POSTER}`, publicRoot)), true);

const assets = buyerVideoAssets();
assert.equal(assets.ready, true);
assert.equal(assets.src, BUYER_VIDEO_SRC);
assert.equal(assets.poster, BUYER_VIDEO_POSTER);
assert.equal(assets.posterWidth, 720);
assert.equal(assets.posterHeight, 1280);

const buyerVideo = readFileSync(new URL("../components/site/BuyerVideo.tsx", import.meta.url), "utf8");
const landingVideo = readFileSync(new URL("../components/site/SellerVideo.tsx", import.meta.url), "utf8");
const consultPage = readFileSync(new URL("../app/consultation/page.tsx", import.meta.url), "utf8");
const buyingPage = readFileSync(new URL("../app/buying/page.tsx", import.meta.url), "utf8");
assert.equal(buyerVideo.includes('variant="buyer"'), true);
assert.equal(buyerVideo.includes("ready ? src"), true);
assert.equal(landingVideo.includes("config.src ?"), true);
assert.equal(landingVideo.includes("BUYER_VIDEO_METADATA"), true);
assert.equal(landingVideo.includes("SELLER_VIDEO_TAP_FOR_SOUND"), true);
assert.equal(landingVideo.includes("bg-[#fbbf24]"), true);
assert.equal(landingVideo.includes("bottom-1"), true);
assert.equal(landingVideo.includes('variant === "buyer"'), true);
assert.equal(landingVideo.includes("w-[min(100%,210px)]"), true);
assert.equal(landingVideo.includes("aspect-[9/16]"), true);
assert.equal(buyerVideo.includes("compact"), false);
assert.equal(landingVideo.includes("Turn sound on"), false);
assert.equal(landingVideo.includes("<track"), false);
assert.equal(landingVideo.includes("text/vtt"), false);
assert.equal(consultPage.includes("buyerVideoAssets"), true);
assert.equal(buyingPage.includes("buyerVideoAssets"), true);
assert.equal(/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt/i.test(buyerVideo), false);

console.log("buyerVideo tests passed");
