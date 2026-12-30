import {
	dismissCooldownActive,
	identityAlreadyCaptured,
	isAllowedOneTapPath,
	resolveGoogleClientId,
	shouldSkipForHfTest,
	type CapturedLeadIdentity,
	type OneTapEligibilityInput,
} from "@/lib/googleOneTap";

export const ONE_TAP_ANALYTICS_EVENTS = [
	"one_tap_shown",
	"one_tap_not_displayed",
	"one_tap_skipped",
	"one_tap_dismissed",
	"one_tap_signed_in",
	"one_tap_suppressed",
] as const;

export type OneTapAnalyticsEvent = (typeof ONE_TAP_ANALYTICS_EVENTS)[number];

export type UaFamily = "chrome" | "samsung" | "safari" | "in-app" | "other";

export type OneTapMomentNotification = {
	isDisplayMoment?: () => boolean;
	isDisplayed?: () => boolean;
	isNotDisplayed?: () => boolean;
	isSkippedMoment?: () => boolean;
	isDismissedMoment?: () => boolean;
	getNotDisplayedReason?: () => string;
	getSkippedReason?: () => string;
	getDismissedReason?: () => string;
};

export type OneTapMomentLog = {
	event: Exclude<OneTapAnalyticsEvent, "one_tap_signed_in" | "one_tap_suppressed">;
	reason?: string;
};

const IN_APP_UA = /FBAN|FBAV|FB_IAB|Instagram|Messenger|LinkedIn|Line\/|Twitter|GSA\/|MicroMessenger|Snapchat|TikTok|BytedanceWebview|WebView|; wv\)/i;

export function userAgentFamily(userAgent: string | null | undefined): UaFamily {
	const ua = typeof userAgent === "string" ? userAgent : "";
	if (!ua) return "other";
	if (IN_APP_UA.test(ua)) return "in-app";
	if (/SamsungBrowser/i.test(ua)) return "samsung";
	if (/CriOS|Chrome|Chromium|EdgA|EdgiOS/i.test(ua) && !/OPR\/|Opera/i.test(ua)) return "chrome";
	if (/Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Android/i.test(ua)) return "safari";
	return "other";
}

export function oneTapSuppressionReason(input: OneTapEligibilityInput): string | null {
	if (!resolveGoogleClientId(input.clientId ?? "")) return "missing_client_id";
	if (!isAllowedOneTapPath(input.pathname)) return "excluded_path";
	if (shouldSkipForHfTest(input.search)) return "hf_test";
	if (identityAlreadyCaptured(input.identity)) return "known_lead";
	if (dismissCooldownActive(input.dismissedAt, input.now ?? Date.now())) return "dismiss_cooldown";
	return null;
}

function readFlag(reader: (() => boolean) | undefined): boolean | null {
	if (typeof reader !== "function") return null;
	try {
		return reader() === true;
	} catch {
		return null;
	}
}

function readReason(reader: (() => string) | undefined): string | undefined {
	if (typeof reader !== "function") return undefined;
	try {
		const value = reader();
		return typeof value === "string" && value.trim() ? value.trim().slice(0, 80) : undefined;
	} catch {
		return undefined;
	}
}

/** Map a GIS prompt moment to an analytics event. FedCM may hide the reason getters. */
export function oneTapMomentLog(notification: OneTapMomentNotification | null | undefined): OneTapMomentLog | null {
	if (!notification) return { event: "one_tap_shown", reason: "fedcm_or_unknown" };
	const notDisplayed = readFlag(notification.isNotDisplayed);
	const skipped = readFlag(notification.isSkippedMoment);
	const dismissed = readFlag(notification.isDismissedMoment);
	const displayed = readFlag(notification.isDisplayed) ?? readFlag(notification.isDisplayMoment);

	if (notDisplayed === true) {
		return { event: "one_tap_not_displayed", reason: readReason(notification.getNotDisplayedReason) || "fedcm_or_unknown" };
	}
	if (skipped === true) {
		return { event: "one_tap_skipped", reason: readReason(notification.getSkippedReason) || "fedcm_or_unknown" };
	}
	if (dismissed === true) {
		return { event: "one_tap_dismissed", reason: readReason(notification.getDismissedReason) || "fedcm_or_unknown" };
	}
	if (displayed === true) return { event: "one_tap_shown" };
	if (notDisplayed == null && skipped == null && dismissed == null && displayed == null) {
		return { event: "one_tap_shown", reason: "fedcm_or_unknown" };
	}
	return null;
}

export function oneTapAnalyticsDetails(input: {
	reason?: string;
	userAgent?: string | null;
}): { reason?: string; ua_family: UaFamily } {
	const details: { reason?: string; ua_family: UaFamily } = {
		ua_family: userAgentFamily(input.userAgent),
	};
	if (input.reason) details.reason = input.reason;
	return details;
}

export type { CapturedLeadIdentity };
