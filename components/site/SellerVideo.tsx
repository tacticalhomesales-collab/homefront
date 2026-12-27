"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackGa4Event } from "@/lib/contactTracking";
import {
	BUYER_VIDEO_METADATA,
	BUYER_VIDEO_POSTER_ALT,
} from "@/lib/buyerVideo";
import {
	SELLER_VIDEO_AUTOPLAY_MUTED_EVENT,
	SELLER_VIDEO_AUTOPLAY_SOUND_EVENT,
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_MUTE,
	SELLER_VIDEO_PLAY,
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_POSTER,
	SELLER_VIDEO_POSTER_HEIGHT,
	SELLER_VIDEO_POSTER_WIDTH,
	SELLER_VIDEO_PROGRESS_EVENT,
	SELLER_VIDEO_REPLAY,
	SELLER_VIDEO_SRC,
	SELLER_VIDEO_TAP_FOR_SOUND,
	SELLER_VIDEO_UNMUTE_EVENT,
	emptySellerVideoWatchClock,
	noteSellerVideoWatch,
	shouldSendSellerVideoProgress,
	type SellerVideoSiteEvent,
} from "@/lib/sellerVideo";
import { logSellerVideoSiteEvent, snapshotFromVideo } from "@/lib/sellerVideoEvents";

const RESTART_UNDER_SECONDS = 3;

function BuyerSoundButton({ muted, onClick }: { muted: boolean; onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-label={muted ? "Turn sound on" : "Mute"}
			className="absolute bottom-1.5 right-1.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(16,28,46,0.7)] text-white ring-1 ring-[#fbbf24]"
		>
			<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
				<path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
				{muted ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M16 9.5a4 4 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10" />}
			</svg>
		</button>
	);
}

export type LandingVideoVariant = "seller" | "buyer";

export type LandingVideoConfig = {
	variant: LandingVideoVariant;
	src: string;
	poster: string;
	posterWidth: number;
	posterHeight: number;
	posterAlt: string;
};

const SELLER_VIDEO_CONFIG: LandingVideoConfig = {
	variant: "seller",
	src: SELLER_VIDEO_SRC,
	poster: SELLER_VIDEO_POSTER,
	posterWidth: SELLER_VIDEO_POSTER_WIDTH,
	posterHeight: SELLER_VIDEO_POSTER_HEIGHT,
	posterAlt: "Kienan Wubs of HomeFront Realty Group introducing a free market analysis",
};

function subscribeReducedMotion(onStoreChange: () => void) {
	const media = window.matchMedia("(prefers-reduced-motion: reduce)");
	media.addEventListener("change", onStoreChange);
	return () => media.removeEventListener("change", onStoreChange);
}

function reducedMotionSnapshot() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function SellerVideo({
	variant = "seller",
	src,
	poster,
	posterWidth,
	posterHeight,
	posterAlt,
	compact = false,
}: {
	variant?: LandingVideoVariant;
	src?: string;
	poster?: string;
	posterWidth?: number;
	posterHeight?: number;
	posterAlt?: string;
	compact?: boolean;
}) {
	const config: LandingVideoConfig = {
		variant,
		src: src || (variant === "buyer" ? "" : SELLER_VIDEO_CONFIG.src),
		poster: poster || (variant === "buyer" ? "" : SELLER_VIDEO_CONFIG.poster),
		posterWidth: posterWidth || (variant === "buyer" ? 1080 : SELLER_VIDEO_CONFIG.posterWidth),
		posterHeight: posterHeight || (variant === "buyer" ? 810 : SELLER_VIDEO_CONFIG.posterHeight),
		posterAlt: posterAlt || (variant === "buyer" ? BUYER_VIDEO_POSTER_ALT : SELLER_VIDEO_CONFIG.posterAlt),
	};
	const videoTag = variant === "buyer" ? BUYER_VIDEO_METADATA : undefined;
	const gaExtra = videoTag ? { video: videoTag } : undefined;
	const videoRef = useRef<HTMLVideoElement>(null);
	const playSent = useRef(false);
	const completeSent = useRef(false);
	const autoplayPathSent = useRef(false);
	const soundLocked = useRef(false);
	const autoplayStarted = useRef(false);
	const watchClock = useRef(emptySellerVideoWatchClock());
	const lastProgressSent = useRef<number | null>(null);
	const reducedMotion = useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, () => false);
	const [started, setStarted] = useState(false);
	const [muted, setMuted] = useState(false);
	const [ended, setEnded] = useState(false);
	const [needsSoundTap, setNeedsSoundTap] = useState(false);
	const [autoplayFailed, setAutoplayFailed] = useState(false);

	function sampleWatch() {
		const video = videoRef.current;
		if (!video) return;
		watchClock.current = noteSellerVideoWatch(watchClock.current, video.currentTime);
	}

	function currentSnapshot() {
		sampleWatch();
		return snapshotFromVideo(videoRef.current, watchClock.current.watched, autoplayStarted.current);
	}

	function logVideoEvent(eventType: SellerVideoSiteEvent) {
		logSellerVideoSiteEvent(eventType, currentSnapshot(), videoTag);
	}

	function flushWatchProgress() {
		const snapshot = currentSnapshot();
		if (!shouldSendSellerVideoProgress(lastProgressSent.current, snapshot.watch_seconds)) return;
		lastProgressSent.current = snapshot.watch_seconds;
		logSellerVideoSiteEvent(SELLER_VIDEO_PROGRESS_EVENT, snapshot, videoTag);
	}

	function markPlay() {
		setStarted(true);
		setEnded(false);
		if (!playSent.current) {
			playSent.current = true;
			trackGa4Event(SELLER_VIDEO_PLAY_EVENT, gaExtra);
			logVideoEvent(SELLER_VIDEO_PLAY_EVENT);
		}
	}

	function trackAutoplayPath(withSound: boolean) {
		if (autoplayPathSent.current) return;
		autoplayPathSent.current = true;
		autoplayStarted.current = true;
		trackGa4Event(withSound ? SELLER_VIDEO_AUTOPLAY_SOUND_EVENT : SELLER_VIDEO_AUTOPLAY_MUTED_EVENT, gaExtra);
		logVideoEvent(withSound ? SELLER_VIDEO_AUTOPLAY_SOUND_EVENT : SELLER_VIDEO_AUTOPLAY_MUTED_EVENT);
	}

	async function playMutedFallback(video: HTMLVideoElement) {
		video.muted = true;
		setMuted(true);
		setNeedsSoundTap(true);
		try {
			await video.play();
			markPlay();
			trackAutoplayPath(false);
		} catch {
			setStarted(false);
			setAutoplayFailed(true);
			trackAutoplayPath(false);
		}
	}

	useEffect(() => {
		const video = videoRef.current;
		if (!video || !config.src) return;
		if (reducedMotion) {
			video.pause();
			return;
		}
		let cancelled = false;
		autoplayStarted.current = true;
		video.muted = false;
		setMuted(false);
		const attempt = video.play();
		if (!attempt) return;
		void attempt
			.then(() => {
				if (cancelled) return;
				soundLocked.current = true;
				setNeedsSoundTap(false);
				setMuted(false);
				markPlay();
				trackAutoplayPath(true);
			})
			.catch((error: unknown) => {
				if (cancelled) return;
				if (error instanceof DOMException && error.name === "AbortError") return;
				if (error instanceof DOMException && error.name !== "NotAllowedError") {
					setStarted(false);
					setAutoplayFailed(true);
					return;
				}
				void playMutedFallback(video);
			});
		return () => {
			cancelled = true;
			flushWatchProgress();
		};
		// Autoplay is started once per motion preference. Play helpers close over refs.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [reducedMotion, config.src]);

	useEffect(() => {
		if (!needsSoundTap || soundLocked.current) return;

		function unlockFromGesture() {
			const video = videoRef.current;
			if (!video || soundLocked.current) return;
			soundLocked.current = true;
			if (video.currentTime < RESTART_UNDER_SECONDS) video.currentTime = 0;
			video.muted = false;
			setMuted(false);
			setNeedsSoundTap(false);
			trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT, gaExtra);
			logVideoEvent(SELLER_VIDEO_UNMUTE_EVENT);
			void video
				.play()
				.then(() => markPlay())
				.catch(() => {
					// A later tap on the video controls can start playback again.
				});
		}

		window.addEventListener("pointerdown", unlockFromGesture);
		window.addEventListener("touchend", unlockFromGesture);
		window.addEventListener("keydown", unlockFromGesture);
		return () => {
			window.removeEventListener("pointerdown", unlockFromGesture);
			window.removeEventListener("touchend", unlockFromGesture);
			window.removeEventListener("keydown", unlockFromGesture);
		};
		// Unlock helpers close over refs. Rebind only when the sound tap is showing.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [needsSoundTap]);

	useEffect(() => {
		const flushIfHidden = () => {
			if (document.visibilityState === "hidden") flushWatchProgress();
		};
		window.addEventListener("pagehide", flushWatchProgress);
		document.addEventListener("visibilitychange", flushIfHidden);
		return () => {
			window.removeEventListener("pagehide", flushWatchProgress);
			document.removeEventListener("visibilitychange", flushIfHidden);
			flushWatchProgress();
		};
		// Flush helpers read refs. Bind once for this video mount.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	async function playFromStart(withSound: boolean) {
		const video = videoRef.current;
		if (!video) return;
		video.currentTime = 0;
		video.muted = !withSound;
		setMuted(!withSound);
		if (withSound) {
			soundLocked.current = true;
			setNeedsSoundTap(false);
		}
		try {
			await video.play();
			markPlay();
		} catch {
			setStarted(false);
		}
	}

	async function onSoundTap() {
		const video = videoRef.current;
		if (!video) return;
		if (ended || video.ended) {
			trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT, gaExtra);
			logVideoEvent(SELLER_VIDEO_UNMUTE_EVENT);
			await playFromStart(true);
			return;
		}
		if (needsSoundTap || video.muted) {
			soundLocked.current = true;
			if (video.currentTime < RESTART_UNDER_SECONDS) video.currentTime = 0;
			video.muted = false;
			setMuted(false);
			setNeedsSoundTap(false);
			trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT, gaExtra);
			logVideoEvent(SELLER_VIDEO_UNMUTE_EVENT);
			try {
				await video.play();
				markPlay();
			} catch {
				setStarted(false);
			}
			return;
		}
		video.muted = true;
		setMuted(true);
	}

	async function onPlayTap() {
		await playFromStart(true);
	}

	async function onReplay() {
		completeSent.current = false;
		await playFromStart(!muted);
	}

	const showPoster = !started;
	const showPlay = Boolean(config.src) && !started && !ended && (reducedMotion || autoplayFailed);
	const frameAttr = variant === "buyer" ? { "data-hf-buyer-video": "" } : { "data-hf-seller-video": "" };
	const mediaClass = compact
		? "mx-auto block aspect-[9/16] h-auto w-full object-cover md:max-h-[70vh]"
		: "mx-auto block h-auto max-h-[min(26vh,188px)] w-full object-contain md:max-h-[70vh]";
	const frameClass = compact
		? "mx-auto w-[min(100%,210px)] md:w-full md:max-w-[320px]"
		: "mx-auto w-[min(100%,190px)] md:w-full md:max-w-[320px]";

	return (
		<div className={frameClass} {...frameAttr} data-hf-chat-obstacle="">
			<div className="relative overflow-hidden rounded-[18px] border border-[#2b4568] bg-[#172840] shadow-xl">
				{config.src ? (
					<video
						ref={videoRef}
						className={mediaClass}
						poster={config.poster}
						muted={muted}
						playsInline
						preload="metadata"
						controls={false}
						onPlay={() => markPlay()}
						onTimeUpdate={() => sampleWatch()}
						onPause={() => flushWatchProgress()}
						onEnded={() => {
							setEnded(true);
							setStarted(true);
							if (!completeSent.current) {
								completeSent.current = true;
								trackGa4Event(SELLER_VIDEO_COMPLETE_EVENT, gaExtra);
								logVideoEvent(SELLER_VIDEO_COMPLETE_EVENT);
							}
						}}
					>
						<source src={config.src} type="video/mp4" />
					</video>
				) : (
					<Image
						src={config.poster}
						alt={config.posterAlt}
						width={config.posterWidth}
						height={config.posterHeight}
						priority
						sizes="(min-width: 768px) 320px, 190px"
						className={compact ? "mx-auto block aspect-[9/16] h-auto w-full object-cover md:max-h-[70vh]" : "mx-auto block h-auto max-h-[min(26vh,188px)] w-full object-cover md:max-h-[70vh]"}
					/>
				)}
				{config.src && showPoster ? (
					<Image
						src={config.poster}
						alt={config.posterAlt}
						width={config.posterWidth}
						height={config.posterHeight}
						priority
						sizes="(min-width: 768px) 320px, 190px"
						className="absolute inset-0 h-full w-full object-cover"
					/>
				) : null}
				{showPlay ? (
					<button
						type="button"
						onClick={() => void onPlayTap()}
						className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 text-white"
						aria-label={SELLER_VIDEO_PLAY}
					>
						<span className="rounded-full bg-[#fbbf24] px-4 py-2 text-[14px] font-extrabold text-[#101c2e]">{SELLER_VIDEO_PLAY}</span>
					</button>
				) : null}
				{ended ? (
					<button
						type="button"
						onClick={() => void onReplay()}
						className="absolute bottom-3 left-3 z-20 rounded-full bg-[#fbbf24] px-3 py-2 text-[13px] font-extrabold text-[#101c2e]"
					>
						{SELLER_VIDEO_REPLAY}
					</button>
				) : null}
				{needsSoundTap && !ended ? (
					variant === "buyer" ? (
						<BuyerSoundButton muted onClick={() => void onSoundTap()} />
					) : (
						<button
							type="button"
							onClick={() => void onSoundTap()}
							className="absolute inset-x-2 bottom-3 z-20 flex min-h-12 items-center justify-center rounded-full bg-[#fbbf24] px-3 text-[15px] font-extrabold text-[#101c2e] shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
						>
							{SELLER_VIDEO_TAP_FOR_SOUND}
						</button>
					)
				) : null}
				{!needsSoundTap && started && !ended ? (
					variant === "buyer" ? (
						muted ? <BuyerSoundButton muted onClick={() => void onSoundTap()} /> : null
					) : (
						<button
							type="button"
							onClick={() => void onSoundTap()}
							className="absolute bottom-3 left-3 z-20 rounded-full bg-[#101c2e]/90 px-3 py-2 text-[13px] font-extrabold text-white ring-1 ring-[#38bdf8]"
						>
							{muted ? SELLER_VIDEO_TAP_FOR_SOUND : SELLER_VIDEO_MUTE}
						</button>
					)
				) : null}
			</div>
		</div>
	);
}
