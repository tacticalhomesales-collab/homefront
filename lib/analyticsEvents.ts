import { browserVisitId } from "@/lib/funnelEvent";
import { mergeLandingAttribution, readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { shouldTrackPublicPage } from "@/lib/pageEngagement";
import { readTestMode } from "@/lib/contactTracking";
import { siteEventFromLocation, type SiteEventInsert, type SiteEventType } from "@/lib/siteEvent";
import { userAgentFamily } from "@/lib/oneTapAnalytics";

const sentThisView = new Set<string>();

export type AnalyticsEventDetails = {
	reason?: string;
	ua_family?: SiteEventInsert["metadata"]["ua_family"];
	form?: SiteEventInsert["metadata"]["form"];
};

function pageViewToken(eventType: string): string {
	return `${window.location.pathname}|${window.location.search}|${eventType}`;
}

/** New funnel events. Sends even on hf_test=1, tagged so /api/event skips the store. Once per event per page view. */
export function logAnalyticsEvent(eventType: SiteEventType, details?: AnalyticsEventDetails) {
	if (typeof window === "undefined") return;
	try {
		const pathname = window.location.pathname;
		if (!shouldTrackPublicPage(pathname)) return;
		const token = pageViewToken(eventType);
		if (sentThisView.has(token)) return;
		sentThisView.add(token);

		rememberLandingAttribution(window.location.href);
		const row = siteEventFromLocation(eventType, window.location.href.replace(/([?&])hf_test=1(&|$)/, (_m, sep, tail) => (tail ? sep : "")), document.referrer || null);
		if (!row) {
			sentThisView.delete(token);
			return;
		}
		const stored = readLandingAttribution();
		const merged = mergeLandingAttribution(row, stored);
		const metadata = {
			...row.metadata,
			session_id: browserVisitId() || undefined,
			ua_family: details?.ua_family || userAgentFamily(navigator.userAgent),
			...(details?.reason ? { reason: details.reason } : {}),
			...(details?.form ? { form: details.form } : {}),
			...(merged.gclid ? { gclid: merged.gclid } : {}),
			...(merged.utm_source ? { utm_source: merged.utm_source } : {}),
			...(merged.utm_medium ? { utm_medium: merged.utm_medium } : {}),
			...(merged.utm_campaign ? { utm_campaign: merged.utm_campaign } : {}),
			...(merged.utm_content ? { utm_content: merged.utm_content } : {}),
			...(merged.utm_term ? { utm_term: merged.utm_term } : {}),
		};
		const body = {
			...merged,
			metadata,
			...(readTestMode() ? { hf_test: "1" } : {}),
		};
		(window as Window & { __hfLastAnalyticsEvent?: unknown }).__hfLastAnalyticsEvent = body;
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
		// Analytics must not break the form or One Tap.
	}
}

export function resetAnalyticsEventClaims() {
	sentThisView.clear();
}
