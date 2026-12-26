import { browserVisitId, deviceKind, offerFromSearch } from "@/lib/funnelEvent";
import { mergeLandingAttribution, readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { shouldTrackPublicPage } from "@/lib/pageEngagement";
import { planSiteEvent, readTestMode } from "@/lib/contactTracking";
import type { SiteEventInsert } from "@/lib/siteEvent";
import {
	sellerVideoWatchSnapshot,
	type SellerVideoSiteEvent,
	type SellerVideoWatchSnapshot,
} from "@/lib/sellerVideo";

export type SellerVideoEventBody = SiteEventInsert & {
	gbraid?: string | null;
	wbraid?: string | null;
	hf_test?: "1";
};

/** Build the /api/event body for a seller video row. Null when the page is not tracked. */
export function planSellerVideoSiteEvent(
	eventType: SellerVideoSiteEvent,
	href: string,
	referrer: string | null,
	snapshot: SellerVideoWatchSnapshot,
	sessionId: string,
	width: number,
	userAgent: string,
	test: boolean,
	video?: "buyer" | "seller",
): SellerVideoEventBody | null {
	const row = planSiteEvent(eventType, href, referrer);
	if (!row) return null;
	let search = "";
	try {
		search = new URL(href).search;
	} catch {
		search = "";
	}
	const stored = readLandingAttribution();
	const merged = mergeLandingAttribution(row, stored);
	const metadata: SiteEventInsert["metadata"] = {
		...row.metadata,
		watch_seconds: snapshot.watch_seconds,
		muted: snapshot.muted,
		autoplay: snapshot.autoplay,
	};
	if (snapshot.video_duration != null) metadata.video_duration = snapshot.video_duration;
	if (sessionId) metadata.session_id = sessionId;
	const offer = offerFromSearch(search);
	if (offer) metadata.offer = offer;
	else if (video === "buyer") metadata.offer = "buyer";
	if (video) metadata.video = video;
	metadata.device = deviceKind(width, userAgent);
	if (merged.gclid) metadata.gclid = merged.gclid;
	if (merged.utm_source) metadata.utm_source = merged.utm_source;
	if (merged.utm_medium) metadata.utm_medium = merged.utm_medium;
	if (merged.utm_campaign) metadata.utm_campaign = merged.utm_campaign;
	if (merged.utm_content) metadata.utm_content = merged.utm_content;
	if (merged.utm_term) metadata.utm_term = merged.utm_term;
	return {
		...merged,
		metadata,
		...(test ? { hf_test: "1" as const } : {}),
	};
}

/**
 * Mirror a seller video GA4 event into site_events via /api/event.
 * hf_test=1 still posts, tagged so the route skips the store.
 */
export function logSellerVideoSiteEvent(
	eventType: SellerVideoSiteEvent,
	snapshot: SellerVideoWatchSnapshot,
	video?: "buyer" | "seller",
) {
	if (typeof window === "undefined") return;
	try {
		const pathname = window.location.pathname;
		if (!shouldTrackPublicPage(pathname)) return;
		rememberLandingAttribution(window.location.href);
		const body = planSellerVideoSiteEvent(
			eventType,
			window.location.href,
			document.referrer || null,
			snapshot,
			browserVisitId(),
			window.innerWidth,
			navigator.userAgent,
			readTestMode(),
			video,
		);
		if (!body) return;
		const w = window as Window & { __hfLastSellerVideoEvent?: SellerVideoEventBody; __hfSellerVideoEvents?: SellerVideoEventBody[] };
		w.__hfLastSellerVideoEvent = body;
		w.__hfSellerVideoEvents = [...(w.__hfSellerVideoEvents || []), body].slice(-12);
		const payload = JSON.stringify(body);
		if (typeof navigator.sendBeacon === "function") {
			const blob = new Blob([payload], { type: "application/json" });
			if (navigator.sendBeacon("/api/event", blob)) return;
		}
		void fetch("/api/event", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: payload,
			keepalive: true,
		}).catch(() => {});
	} catch {
		// Video playback must not depend on the visit log.
	}
}

export function snapshotFromVideo(
	video: HTMLVideoElement | null,
	watched: number,
	autoplay: boolean,
): SellerVideoWatchSnapshot {
	return sellerVideoWatchSnapshot({
		watched,
		duration: video && Number.isFinite(video.duration) ? video.duration : 0,
		muted: Boolean(video?.muted),
		autoplay,
	});
}
