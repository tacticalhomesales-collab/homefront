"use client";

import {
	BUYER_VIDEO_FALLBACK_POSTER,
	BUYER_VIDEO_FALLBACK_POSTER_HEIGHT,
	BUYER_VIDEO_FALLBACK_POSTER_WIDTH,
	BUYER_VIDEO_POSTER_ALT,
} from "@/lib/buyerVideo";
import SellerVideo from "./SellerVideo";

export default function BuyerVideo({
	ready = false,
	src,
	poster = BUYER_VIDEO_FALLBACK_POSTER,
	posterWidth = BUYER_VIDEO_FALLBACK_POSTER_WIDTH,
	posterHeight = BUYER_VIDEO_FALLBACK_POSTER_HEIGHT,
}: {
	ready?: boolean;
	src?: string;
	poster?: string;
	posterWidth?: number;
	posterHeight?: number;
}) {
	return (
		<SellerVideo
			variant="buyer"
			compact
			src={ready ? src : ""}
			poster={poster}
			posterWidth={posterWidth}
			posterHeight={posterHeight}
			posterAlt={BUYER_VIDEO_POSTER_ALT}
		/>
	);
}
