import { existsSync } from "node:fs";
import { join } from "node:path";
import {
	BUYER_VIDEO_FALLBACK_POSTER,
	BUYER_VIDEO_FALLBACK_POSTER_HEIGHT,
	BUYER_VIDEO_FALLBACK_POSTER_WIDTH,
	BUYER_VIDEO_POSTER,
	BUYER_VIDEO_POSTER_HEIGHT,
	BUYER_VIDEO_POSTER_WIDTH,
	BUYER_VIDEO_SRC,
} from "@/lib/buyerVideo";

export type BuyerVideoAssets = {
	ready: boolean;
	src: string;
	poster: string;
	posterWidth: number;
	posterHeight: number;
};

function publicFileExists(href: string): boolean {
	const relative = href.replace(/^\//, "");
	return existsSync(join(process.cwd(), "public", relative));
}

/** Server-only. Skip the video element until the mp4 is actually on disk. */
export function buyerVideoAssets(): BuyerVideoAssets {
	const ready = publicFileExists(BUYER_VIDEO_SRC);
	const posterReady = publicFileExists(BUYER_VIDEO_POSTER);
	if (ready && posterReady) {
		return {
			ready: true,
			src: BUYER_VIDEO_SRC,
			poster: BUYER_VIDEO_POSTER,
			posterWidth: BUYER_VIDEO_POSTER_WIDTH,
			posterHeight: BUYER_VIDEO_POSTER_HEIGHT,
		};
	}
	return {
		ready,
		src: BUYER_VIDEO_SRC,
		poster: BUYER_VIDEO_FALLBACK_POSTER,
		posterWidth: BUYER_VIDEO_FALLBACK_POSTER_WIDTH,
		posterHeight: BUYER_VIDEO_FALLBACK_POSTER_HEIGHT,
	};
}
