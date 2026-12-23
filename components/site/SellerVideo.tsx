"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackGa4Event } from "@/lib/contactTracking";
import {
	SELLER_VIDEO_COMPLETE_EVENT,
	SELLER_VIDEO_MUTE,
	SELLER_VIDEO_PLAY,
	SELLER_VIDEO_PLAY_EVENT,
	SELLER_VIDEO_POSTER,
	SELLER_VIDEO_POSTER_HEIGHT,
	SELLER_VIDEO_POSTER_WIDTH,
	SELLER_VIDEO_REPLAY,
	SELLER_VIDEO_SRC,
	SELLER_VIDEO_TAP_FOR_SOUND,
	SELLER_VIDEO_UNMUTE,
	SELLER_VIDEO_UNMUTE_EVENT,
} from "@/lib/sellerVideo";

function subscribeReducedMotion(onStoreChange: () => void) {
	const media = window.matchMedia("(prefers-reduced-motion: reduce)");
	media.addEventListener("change", onStoreChange);
	return () => media.removeEventListener("change", onStoreChange);
}

function reducedMotionSnapshot() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function SellerVideo() {
	const videoRef = useRef<HTMLVideoElement>(null);
	const playSent = useRef(false);
	const completeSent = useRef(false);
	const reducedMotion = useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, () => false);
	const [started, setStarted] = useState(false);
	const [muted, setMuted] = useState(true);
	const [ended, setEnded] = useState(false);
	const [soundUnlocked, setSoundUnlocked] = useState(false);
	const [autoplayFailed, setAutoplayFailed] = useState(false);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		video.muted = true;
		if (reducedMotion) {
			video.pause();
			return;
		}
		const play = video.play();
		if (play) {
			void play
				.then(() => {
					setStarted(true);
					if (!playSent.current) {
						playSent.current = true;
						trackGa4Event(SELLER_VIDEO_PLAY_EVENT);
					}
				})
				.catch(() => {
					setStarted(false);
					setAutoplayFailed(true);
				});
		}
	}, [reducedMotion]);

	function markPlay() {
		setStarted(true);
		setEnded(false);
		if (!playSent.current) {
			playSent.current = true;
			trackGa4Event(SELLER_VIDEO_PLAY_EVENT);
		}
	}

	async function playFromStart(withSound: boolean) {
		const video = videoRef.current;
		if (!video) return;
		video.currentTime = 0;
		video.muted = !withSound;
		setMuted(!withSound);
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
			setSoundUnlocked(true);
			trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT);
			await playFromStart(true);
			return;
		}
		if (!soundUnlocked) {
			video.muted = false;
			setMuted(false);
			setSoundUnlocked(true);
			trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT);
			if (video.paused) {
				try {
					await video.play();
					markPlay();
				} catch {
					setStarted(false);
				}
			}
			return;
		}
		const nextMuted = !video.muted;
		video.muted = nextMuted;
		setMuted(nextMuted);
		if (!nextMuted) trackGa4Event(SELLER_VIDEO_UNMUTE_EVENT);
	}

	async function onPlayTap() {
		await playFromStart(false);
	}

	async function onReplay() {
		completeSent.current = false;
		await playFromStart(!muted && soundUnlocked);
	}

	const showPoster = !started;
	const showPlay = !started && !ended && (reducedMotion || autoplayFailed);
	const soundLabel = !soundUnlocked ? SELLER_VIDEO_TAP_FOR_SOUND : muted ? SELLER_VIDEO_UNMUTE : SELLER_VIDEO_MUTE;

	return (
		<div className="mx-auto w-[min(100%,168px)] md:w-full md:max-w-[320px]" data-hf-seller-video="">
			<div className="relative overflow-hidden rounded-[18px] border border-[#2b4568] bg-[#172840] shadow-xl">
				<video
					ref={videoRef}
					className="mx-auto block h-auto max-h-[34vh] w-full object-contain md:max-h-[70vh]"
					poster={SELLER_VIDEO_POSTER}
					muted={muted}
					playsInline
					preload="metadata"
					autoPlay={!reducedMotion}
					controls={false}
					onPlay={() => markPlay()}
					onEnded={() => {
						setEnded(true);
						setStarted(true);
						if (!completeSent.current) {
							completeSent.current = true;
							trackGa4Event(SELLER_VIDEO_COMPLETE_EVENT);
						}
					}}
				>
					<source src={SELLER_VIDEO_SRC} type="video/mp4" />
				</video>
				{showPoster ? (
					<Image
						src={SELLER_VIDEO_POSTER}
						alt="Kienan Wubs of HomeFront Realty Group introducing a free market analysis"
						width={SELLER_VIDEO_POSTER_WIDTH}
						height={SELLER_VIDEO_POSTER_HEIGHT}
						priority
						sizes="(min-width: 768px) 320px, 168px"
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
				{!ended ? (
					<button
						type="button"
						onClick={() => void onSoundTap()}
						className="absolute bottom-3 left-3 z-20 rounded-full bg-[#101c2e]/90 px-3 py-2 text-[13px] font-extrabold text-white ring-1 ring-[#38bdf8]"
					>
						{soundLabel}
					</button>
				) : null}
				{ended ? (
					<button
						type="button"
						onClick={() => void onSoundTap()}
						className="absolute bottom-3 right-3 z-20 rounded-full bg-[#101c2e]/90 px-3 py-2 text-[13px] font-extrabold text-white ring-1 ring-[#38bdf8]"
					>
						{SELLER_VIDEO_TAP_FOR_SOUND}
					</button>
				) : null}
			</div>
		</div>
	);
}
