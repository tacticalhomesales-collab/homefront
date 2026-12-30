"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { trackGa4Event } from "@/lib/contactTracking";
import {
	BUYER_VIDEO_METADATA,
	BUYER_VIDEO_POSTER_ALT,
} from "@/lib/buyerVideo";
import {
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

function TapForSoundButton({ onClick }: { onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className="absolute inset-x-2 bottom-1 z-20 flex min-h-12 items-center justify-center rounded-full bg-[#fbbf24] px-3 text-[15px] font-extrabold text-[#101c2e] shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
		>
			{SELLER_VIDEO_TAP_FOR_SOUND}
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

export default function SellerVideo({
	variant = "seller",
	src,
	poster,
	posterWidth,
	posterHeight,
	posterAlt,
}: {
	variant?: LandingVideoVariant;
	src?: string;
	poster?: string;
	posterWidth?: number;
	posterHeight?: number;
	posterAlt?: string;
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
	const frameRef = useRef<HTMLDivElement>(null);
	const playSent = useRef(false);
	const completeSent = useRef(false);
	const watchClock = useRef(emptySellerVideoWatchClock());
	const lastProgressSent = useRef<number | null>(null);
	const [activated, setActivated] = useState(false);
	const [started, setStarted] = useState(false);
	const [playing, setPlaying] = useState(false);
	const [muted, setMuted] = useState(false);
	const [ended, setEnded] = useState(false);
	const [needsSoundTap, setNeedsSoundTap] = useState(false);

	function sampleWatch() {
		const video = videoRef.current;
		if (!video) return;
		watchClock.current = noteSellerVideoWatch(watchClock.current, video.currentTime);
	}

	function currentSnapshot() {
		sampleWatch();
		return snapshotFromVideo(videoRef.current, watchClock.current.watched, false);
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
		setPlaying(true);
		setEnded(false);
		if (!playSent.current) {
			playSent.current = true;
			trackGa4Event(SELLER_VIDEO_PLAY_EVENT, gaExtra);
			logVideoEvent(SELLER_VIDEO_PLAY_EVENT);
		}
	}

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

	useEffect(() => {
		const frame = frameRef.current;
		const video = videoRef.current;
		if (!frame || !video) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry || entry.isIntersecting) return;
				if (!video.paused) video.pause();
			},
			{ threshold: 0.2 },
		);
		observer.observe(frame);
		return () => observer.disconnect();
	}, [activated, config.src]);

	useEffect(() => {
		if (!activated) return;
		const video = videoRef.current;
		if (!video || !config.src) return;
		video.load();
		video.muted = false;
		setMuted(false);
		void video
			.play()
			.then(() => {
				setNeedsSoundTap(false);
				setMuted(false);
				markPlay();
			})
			.catch(() => {
				video.muted = true;
				setMuted(true);
				setNeedsSoundTap(true);
				void video
					.play()
					.then(() => markPlay())
					.catch(() => {
						setPlaying(false);
					});
			});
		// Play starts once after the visitor taps. Helpers close over refs.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [activated, config.src]);

	async function playFromStart(withSound: boolean) {
		const video = videoRef.current;
		if (!video) return;
		video.currentTime = 0;
		video.muted = !withSound;
		setMuted(!withSound);
		if (withSound) setNeedsSoundTap(false);
		try {
			await video.play();
			markPlay();
		} catch {
			setPlaying(false);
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
				setPlaying(false);
			}
			return;
		}
		video.muted = true;
		setMuted(true);
	}

	async function onPlayTap() {
		if (!activated) {
			setActivated(true);
			return;
		}
		const video = videoRef.current;
		if (!video) return;
		try {
			await video.play();
			markPlay();
		} catch {
			setPlaying(false);
		}
	}

	async function onReplay() {
		completeSent.current = false;
		await playFromStart(!muted);
	}

	const showPoster = !started;
	const showPlay = Boolean(config.src) && !playing && !ended;
	const frameAttr = variant === "buyer" ? { "data-hf-buyer-video": "" } : { "data-hf-seller-video": "" };
	const seller = variant !== "buyer";
	const mediaClass = seller
		? "mx-auto block aspect-[9/16] h-auto w-full object-cover max-md:h-[var(--hf-seller-video-h)] max-md:w-auto max-md:max-w-full md:max-h-[70vh]"
		: "mx-auto block aspect-[9/16] h-auto w-full object-cover md:max-h-[70vh]";
	const frameClass = seller
		? "mx-auto w-[min(100%,210px)] max-md:w-[min(100%,calc(var(--hf-seller-video-h)*9/16))] md:w-full md:max-w-[320px]"
		: "mx-auto w-[min(100%,210px)] md:w-full md:max-w-[320px]";

	return (
		<div ref={frameRef} className={frameClass} {...frameAttr} data-hf-chat-obstacle="">
			<div className="relative overflow-hidden rounded-[18px] border border-[#2b4568] bg-[#172840] shadow-xl">
				{config.src ? (
					<video
						ref={videoRef}
						className={mediaClass}
						poster={config.poster}
						muted={muted}
						playsInline
						preload="none"
						controls={false}
						onPlay={() => markPlay()}
						onTimeUpdate={() => sampleWatch()}
						onPause={() => {
							setPlaying(false);
							flushWatchProgress();
						}}
						onEnded={() => {
							setEnded(true);
							setStarted(true);
							setPlaying(false);
							if (!completeSent.current) {
								completeSent.current = true;
								trackGa4Event(SELLER_VIDEO_COMPLETE_EVENT, gaExtra);
								logVideoEvent(SELLER_VIDEO_COMPLETE_EVENT);
							}
						}}
					>
						{activated ? <source src={config.src} type="video/mp4" /> : null}
					</video>
				) : (
					<Image
						src={config.poster}
						alt={config.posterAlt}
						width={config.posterWidth}
						height={config.posterHeight}
						priority
						sizes="(min-width: 768px) 320px, 210px"
						className={mediaClass}
					/>
				)}
				{config.src && showPoster ? (
					<Image
						src={config.poster}
						alt={config.posterAlt}
						width={config.posterWidth}
						height={config.posterHeight}
						priority
						sizes="(min-width: 768px) 320px, 210px"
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
					<TapForSoundButton onClick={() => void onSoundTap()} />
				) : null}
				{!needsSoundTap && started && playing && !ended ? (
					variant === "buyer" ? (
						muted ? <TapForSoundButton onClick={() => void onSoundTap()} /> : null
					) : (
						<button
							type="button"
							onClick={() => void onSoundTap()}
							className="absolute bottom-1 left-2 z-20 rounded-full bg-[#101c2e]/90 px-3 py-2 text-[13px] font-extrabold text-white ring-1 ring-[#38bdf8]"
						>
							{muted ? SELLER_VIDEO_TAP_FOR_SOUND : SELLER_VIDEO_MUTE}
						</button>
					)
				) : null}
			</div>
		</div>
	);
}
