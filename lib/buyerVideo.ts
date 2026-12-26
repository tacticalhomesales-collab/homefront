import {
	BUYER_TEAM_PHOTO_HEIGHT,
	BUYER_TEAM_PHOTO_JPEG,
	BUYER_TEAM_PHOTO_WIDTH,
} from "@/lib/buyerLanding";

/** Drop the cut at this path when the buyer video is ready. Missing files use the team photo. */
export const BUYER_VIDEO_SRC = "/buyer-video/buyer-video-720.mp4";
export const BUYER_VIDEO_POSTER = "/buyer-video/buyer-video-poster.jpg";
export const BUYER_VIDEO_POSTER_WIDTH = 720;
export const BUYER_VIDEO_POSTER_HEIGHT = 1280;
export const BUYER_VIDEO_FALLBACK_POSTER = BUYER_TEAM_PHOTO_JPEG;
export const BUYER_VIDEO_FALLBACK_POSTER_WIDTH = BUYER_TEAM_PHOTO_WIDTH;
export const BUYER_VIDEO_FALLBACK_POSTER_HEIGHT = BUYER_TEAM_PHOTO_HEIGHT;
export const BUYER_VIDEO_POSTER_ALT = "The HomeFront team, ready to help you buy a home";
export const BUYER_VIDEO_METADATA = "buyer";
