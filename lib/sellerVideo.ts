export const SELLER_VIDEO_SRC = "/seller-video/seller-video-v4m-720.mp4";
export const SELLER_VIDEO_POSTER = "/seller-video/seller-video-v4m-poster.jpg";
export const SELLER_VIDEO_POSTER_WIDTH = 720;
export const SELLER_VIDEO_POSTER_HEIGHT = 1280;
export const SELLER_VIDEO_TAP_FOR_SOUND = "Tap for sound";
export const SELLER_VIDEO_MUTE = "Mute";
export const SELLER_VIDEO_UNMUTE = "Unmute";
export const SELLER_VIDEO_REPLAY = "Replay";
export const SELLER_VIDEO_PLAY = "Play video";
export const SELLER_VIDEO_PLAY_EVENT = "seller_video_play";
export const SELLER_VIDEO_UNMUTE_EVENT = "seller_video_unmute";
export const SELLER_VIDEO_COMPLETE_EVENT = "seller_video_complete";
export const SELLER_VIDEO_AUTOPLAY_SOUND_EVENT = "seller_video_autoplay_sound";
export const SELLER_VIDEO_AUTOPLAY_MUTED_EVENT = "seller_video_autoplay_muted";
export const SELLER_VIDEO_PROGRESS_EVENT = "seller_video_progress";

export const SELLER_VIDEO_SITE_EVENTS = [
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_UNMUTE_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_PROGRESS_EVENT,
] as const;

export type SellerVideoSiteEvent = (typeof SELLER_VIDEO_SITE_EVENTS)[number];

/** Ignore jumps larger than this; timeupdate is ~4Hz, so a seek is not watch time. */
export const SELLER_VIDEO_WATCH_DELTA_MAX = 1.25;

export type SellerVideoWatchClock = {
	watched: number;
	lastMediaTime: number | null;
};

export type SellerVideoWatchSnapshot = {
	watch_seconds: number;
	video_duration?: number;
	muted: boolean;
	autoplay: boolean;
};

export function emptySellerVideoWatchClock(): SellerVideoWatchClock {
	return { watched: 0, lastMediaTime: null };
}

/** Add forward playback only. Seeks reset the cursor and do not count as watched time. */
export function noteSellerVideoWatch(clock: SellerVideoWatchClock, currentTime: number): SellerVideoWatchClock {
	if (!Number.isFinite(currentTime) || currentTime < 0) return clock;
	if (clock.lastMediaTime == null) return { watched: clock.watched, lastMediaTime: currentTime };
	const delta = currentTime - clock.lastMediaTime;
	if (delta > 0 && delta <= SELLER_VIDEO_WATCH_DELTA_MAX) {
		return { watched: clock.watched + delta, lastMediaTime: currentTime };
	}
	return { watched: clock.watched, lastMediaTime: currentTime };
}

export function roundedSellerVideoSeconds(value: number): number {
	if (!Number.isFinite(value) || value < 0) return 0;
	return Math.min(86400, Math.round(value));
}

/** Keep one decimal so the 30.5s v4m cut is not rounded to 31. */
export function roundedSellerVideoDuration(duration: number): number | undefined {
	if (!Number.isFinite(duration) || duration <= 0) return undefined;
	return Math.min(86400, Math.round(duration * 10) / 10);
}

export function sellerVideoWatchSnapshot(input: {
	watched: number;
	duration: number;
	muted: boolean;
	autoplay: boolean;
}): SellerVideoWatchSnapshot {
	const snapshot: SellerVideoWatchSnapshot = {
		watch_seconds: roundedSellerVideoSeconds(input.watched),
		muted: input.muted,
		autoplay: input.autoplay,
	};
	const duration = roundedSellerVideoDuration(input.duration);
	if (duration != null) snapshot.video_duration = duration;
	return snapshot;
}

/** Send a progress row only when watched time moved forward. Zero means the video never played. */
export function shouldSendSellerVideoProgress(lastSentSeconds: number | null, watchSeconds: number): boolean {
	const whole = roundedSellerVideoSeconds(watchSeconds);
	if (whole <= 0) return false;
	if (lastSentSeconds == null) return true;
	return whole > lastSentSeconds;
}
