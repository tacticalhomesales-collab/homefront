import {
	BUYER_TEAM_PHOTO_HEIGHT,
	BUYER_TEAM_PHOTO_JPEG,
	BUYER_TEAM_PHOTO_WIDTH,
} from "@/lib/buyerLanding";

/** Buyer landing video. Missing files still fall back to the team photo. */
export const BUYER_VIDEO_SRC = "/buyer-video/buyer-video-720-v2.mp4";
export const BUYER_VIDEO_POSTER = "/buyer-video/buyer-video-poster.jpg";
export const BUYER_VIDEO_POSTER_WIDTH = 720;
export const BUYER_VIDEO_POSTER_HEIGHT = 1280;
export const BUYER_VIDEO_FALLBACK_POSTER = BUYER_TEAM_PHOTO_JPEG;
export const BUYER_VIDEO_FALLBACK_POSTER_WIDTH = BUYER_TEAM_PHOTO_WIDTH;
export const BUYER_VIDEO_FALLBACK_POSTER_HEIGHT = BUYER_TEAM_PHOTO_HEIGHT;
export const BUYER_VIDEO_POSTER_ALT = "HomeFront presenter introducing a simpler way to buy a home";
export const BUYER_VIDEO_METADATA = "buyer";
