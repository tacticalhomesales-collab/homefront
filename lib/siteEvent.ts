import { isInternalTrackingPath } from "@/lib/pageEngagement";

export const SITE_EVENT_TYPES = [
	"page_view",
	"text_tap",
	"call_tap",
	"form_start",
	"area_selected",
	"budget_selected",
	"name_entered",
	"phone_entered",
	"consent_checked",
	"submit_clicked",
	"submit_success",
	"submit_error",
	"scroll_depth",
	"page_exit",
	"address_captured",
	"one_tap_shown",
	"one_tap_not_displayed",
	"one_tap_skipped",
	"one_tap_dismissed",
	"one_tap_signed_in",
	"one_tap_suppressed",
	"partial_saved",
	"seller_video_play",
	"seller_video_unmute",
	"seller_video_complete",
	"seller_video_autoplay_sound",
	"seller_video_autoplay_muted",
	"seller_video_progress",
	"estimate_clicked",
	"estimate_failed",
] as const;

export type SiteEventType = (typeof SITE_EVENT_TYPES)[number];

const PATH_MAX = 300;
const ATTR_MAX = 200;
const UTM_TERM_MAX = 200;
const REFERRER_MAX = 500;
const AREA_MAX = 80;
const BUDGET_MAX = 60;
const ERROR_MAX = 120;
const REASON_MAX = 80;
const UA_FAMILIES = new Set(["chrome", "samsung", "safari", "in-app", "other"]);
const PARTIAL_FORM_RE = /^[a-z0-9_/-]{1,80}$/;
const SENSITIVE_KEY = /^(name|firstName|lastName|fullName|phone|email|notes|lead_name|lead_phone|lead_email|address)$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SiteEventMetadata = {
	session_id?: string;
	offer?: "buyer" | "seller" | "general";
	device?: "mobile" | "desktop";
	area?: string;
	budget?: string;
	scroll_depth?: 25 | 50 | 75 | 100;
	time_on_page_seconds?: number;
	error?: string;
	reason?: string;
	ua_family?: "chrome" | "samsung" | "safari" | "in-app" | "other";
	form?: string;
	gclid?: string;
	gbraid?: string;
	wbraid?: string;
	utm_source?: string;
	utm_medium?: string;
	utm_campaign?: string;
	utm_content?: string;
	utm_term?: string;
	watch_seconds?: number;
	video_duration?: number;
	muted?: boolean;
	autoplay?: boolean;
	video?: "buyer" | "seller";
	variant?: "instant" | "request";
};

export type SiteEventInsert = {
	event_type: SiteEventType;
	path: string;
	gclid: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	utm_term: string | null;
	referrer: string | null;
	metadata: SiteEventMetadata;
};

export type ParsedSiteEvent =
	| { ok: true; skipped: true }
	| { ok: true; skipped: false; row: SiteEventInsert }
	| { ok: false; error: "invalid_body" | "invalid_event" | "invalid_path" | "over_length" };

const ATTR_KEYS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid"] as const;
const TAP_EVENTS = new Set<SiteEventType>(["text_tap", "call_tap"]);

export function parseSiteEvent(body: unknown): ParsedSiteEvent {
	if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
	const record = body as Record<string, unknown>;
	if (isHfTest(record.hf_test)) return { ok: true, skipped: true };
	if (typeof record.event_type !== "string" || !isSiteEventType(record.event_type)) {
		return { ok: false, error: "invalid_event" };
	}
	const path = bounded(record.path, PATH_MAX);
	const referrerValue = bounded(record.referrer, REFERRER_MAX);
	if (!path.ok || !referrerValue.ok) return { ok: false, error: "over_length" };
	for (const key of ATTR_KEYS) {
		if (key === "utm_term") continue;
		if (!bounded(record[key], ATTR_MAX).ok) return { ok: false, error: "over_length" };
	}
	for (const key of CLICK_ID_KEYS) {
		if (!bounded(record[key], ATTR_MAX).ok) return { ok: false, error: "over_length" };
	}
	const pathText = path.value;
	if (!isSafePath(pathText)) return { ok: false, error: "invalid_path" };
	if (isInternalTrackingPath(pathText)) return { ok: true, skipped: true };

	const referrer = cleanOptional(referrerValue.value);
	const gclid = clickIdValue(record.gclid);
	const metadata = withAttributionMetadata(
		withClickIdMetadata(sanitizeSiteEventMetadata(record.metadata), {
			eventType: record.event_type,
			gclid,
			gbraid: clickIdValue(record.gbraid) || clickIdFromMetadata(record.metadata, "gbraid"),
			wbraid: clickIdValue(record.wbraid) || clickIdFromMetadata(record.metadata, "wbraid"),
			metadataGclid: clickIdFromMetadata(record.metadata, "gclid"),
		}),
		{
			eventType: record.event_type,
			gclid,
			utm_source: attributionValue(record.utm_source),
			utm_medium: attributionValue(record.utm_medium),
			utm_campaign: attributionValue(record.utm_campaign),
			utm_content: attributionValue(record.utm_content),
			utm_term: utmTermValue(record.utm_term),
		},
	);
	return {
		ok: true,
		skipped: false,
		row: {
			event_type: record.event_type,
			path: pathText,
			gclid,
			utm_source: attributionValue(record.utm_source),
			utm_medium: attributionValue(record.utm_medium),
			utm_campaign: attributionValue(record.utm_campaign),
			utm_content: attributionValue(record.utm_content),
			utm_term: utmTermValue(record.utm_term),
			referrer,
			metadata,
		},
	};
}

function clickIdFromMetadata(input: unknown, key: "gclid" | "gbraid" | "wbraid"): string | null {
	if (!input || typeof input !== "object" || Array.isArray(input)) return null;
	return clickIdValue((input as Record<string, unknown>)[key]);
}

/** gbraid and wbraid have no columns. Call and text taps also keep every click id in metadata. */
export function withClickIdMetadata(
	metadata: SiteEventMetadata,
	ids: {
		eventType: SiteEventType;
		gclid: string | null;
		gbraid: string | null;
		wbraid: string | null;
		metadataGclid?: string | null;
	},
): SiteEventMetadata {
	const next = { ...metadata };
	if (ids.gbraid) next.gbraid = ids.gbraid;
	if (ids.wbraid) next.wbraid = ids.wbraid;
	if (TAP_EVENTS.has(ids.eventType)) {
		const gclid = ids.gclid || ids.metadataGclid || null;
		if (gclid) next.gclid = gclid;
	}
	return next;
}

const ATTRIBUTION_METADATA_EVENTS = new Set<SiteEventType>([
	"address_captured",
	"one_tap_shown",
	"one_tap_not_displayed",
	"one_tap_skipped",
	"one_tap_dismissed",
	"one_tap_signed_in",
	"one_tap_suppressed",
	"partial_saved",
	"seller_video_play",
	"seller_video_unmute",
	"seller_video_complete",
	"seller_video_autoplay_sound",
	"seller_video_autoplay_muted",
	"seller_video_progress",
]);

/** New funnel events keep click ids and UTMs in metadata as well as the columns. */
export function withAttributionMetadata(
	metadata: SiteEventMetadata,
	ids: {
		eventType: SiteEventType;
		gclid: string | null;
		utm_source: string | null;
		utm_medium: string | null;
		utm_campaign: string | null;
		utm_content: string | null;
		utm_term: string | null;
	},
): SiteEventMetadata {
	if (!ATTRIBUTION_METADATA_EVENTS.has(ids.eventType)) return metadata;
	const next = { ...metadata };
	if (ids.gclid) next.gclid = ids.gclid;
	if (ids.utm_source) next.utm_source = ids.utm_source;
	if (ids.utm_medium) next.utm_medium = ids.utm_medium;
	if (ids.utm_campaign) next.utm_campaign = ids.utm_campaign;
	if (ids.utm_content) next.utm_content = ids.utm_content;
	if (ids.utm_term) next.utm_term = ids.utm_term;
	return next;
}

/** Keep allowlisted metadata. Drop names, phones, emails, and every other key. */
export function sanitizeSiteEventMetadata(input: unknown): SiteEventMetadata {
	if (!input || typeof input !== "object" || Array.isArray(input)) return {};
	const record = input as Record<string, unknown>;
	const metadata: SiteEventMetadata = {};
	if (typeof record.session_id === "string" && UUID_RE.test(record.session_id)) {
		metadata.session_id = record.session_id.toLowerCase();
	}
	if (record.offer === "buyer" || record.offer === "seller" || record.offer === "general") {
		metadata.offer = record.offer;
	}
	if (record.device === "mobile" || record.device === "desktop") metadata.device = record.device;
	const area = metaText(record.area, AREA_MAX);
	if (area) metadata.area = area;
	const budget = metaText(record.budget, BUDGET_MAX);
	if (budget) metadata.budget = budget;
	const depth = scrollDepth(record.scroll_depth);
	if (depth) metadata.scroll_depth = depth;
	const seconds = pageSeconds(record.time_on_page_seconds);
	if (seconds != null) metadata.time_on_page_seconds = seconds;
	const error = metaText(record.error, ERROR_MAX);
	if (error) metadata.error = error;
	const reason = metaText(record.reason, REASON_MAX);
	if (reason) metadata.reason = reason;
	if (typeof record.ua_family === "string" && UA_FAMILIES.has(record.ua_family)) {
		metadata.ua_family = record.ua_family as SiteEventMetadata["ua_family"];
	}
	if (typeof record.form === "string" && PARTIAL_FORM_RE.test(record.form)) {
		metadata.form = record.form;
	}
	const watchSeconds = pageSeconds(record.watch_seconds);
	if (watchSeconds != null) metadata.watch_seconds = watchSeconds;
	const videoDuration = videoDurationSeconds(record.video_duration);
	if (videoDuration != null) metadata.video_duration = videoDuration;
	if (typeof record.muted === "boolean") metadata.muted = record.muted;
	if (typeof record.autoplay === "boolean") metadata.autoplay = record.autoplay;
	if (record.video === "buyer" || record.video === "seller") metadata.video = record.video;
	if (record.variant === "instant" || record.variant === "request") metadata.variant = record.variant;
	const utmSource = metaText(record.utm_source, ATTR_MAX);
	if (utmSource) metadata.utm_source = utmSource;
	const utmMedium = metaText(record.utm_medium, ATTR_MAX);
	if (utmMedium) metadata.utm_medium = utmMedium;
	const utmCampaign = metaText(record.utm_campaign, ATTR_MAX);
	if (utmCampaign) metadata.utm_campaign = utmCampaign;
	const utmContent = metaText(record.utm_content, ATTR_MAX);
	if (utmContent) metadata.utm_content = utmContent;
	const utmTerm = utmTermValue(record.utm_term);
	if (utmTerm) metadata.utm_term = utmTerm;
	const gclid = clickIdValue(record.gclid);
	if (gclid) metadata.gclid = gclid;
	const gbraid = clickIdValue(record.gbraid);
	if (gbraid) metadata.gbraid = gbraid;
	const wbraid = clickIdValue(record.wbraid);
	if (wbraid) metadata.wbraid = wbraid;
	return metadata;
}

export function siteEventFromLocation(
	eventType: SiteEventType,
	href: string,
	referrer: string | null,
): SiteEventInsert | null {
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return null;
	}
	if (url.searchParams.get("hf_test") === "1") return null;
	const parsed = parseSiteEvent({
		event_type: eventType,
		path: url.pathname,
		gclid: url.searchParams.get("gclid"),
		gbraid: url.searchParams.get("gbraid"),
		wbraid: url.searchParams.get("wbraid"),
		utm_source: url.searchParams.get("utm_source"),
		utm_medium: url.searchParams.get("utm_medium"),
		utm_campaign: url.searchParams.get("utm_campaign"),
		utm_content: url.searchParams.get("utm_content"),
		utm_term: utmTermValue(url.searchParams.get("utm_term")),
		referrer: scrubReferrer(referrer),
	});
	if (!parsed.ok || parsed.skipped) return null;
	return parsed.row;
}

function isSiteEventType(value: string): value is SiteEventType {
	return (SITE_EVENT_TYPES as readonly string[]).includes(value);
}

function isHfTest(value: unknown): boolean {
	return value === 1 || value === "1" || value === true;
}

function bounded(value: unknown, max: number): { ok: true; value: string | null } | { ok: false } {
	if (value == null || value === "") return { ok: true, value: null };
	if (typeof value !== "string") return { ok: false };
	const trimmed = value.trim();
	if (!trimmed) return { ok: true, value: null };
	if (trimmed.length > max) return { ok: false };
	return { ok: true, value: trimmed };
}

function isSafePath(path: string | null): path is string {
	if (!path || !path.startsWith("/")) return false;
	if (path.includes("?") || path.includes("#") || path.includes("://") || path.includes("@")) return false;
	if (looksLikeEmail(path) || looksLikePhone(path)) return false;
	return true;
}

function attributionValue(value: unknown): string | null {
	const boundedValue = bounded(value, ATTR_MAX);
	if (!boundedValue.ok) return null;
	return cleanOptional(boundedValue.value);
}

/** Trim, drop blanks, and clip to the site_events.utm_term column (200). */
export function utmTermValue(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	return cleanOptional(trimmed.slice(0, UTM_TERM_MAX));
}

/** Click ids are not phone numbers. A digit-heavy gclid must not be dropped. */
function clickIdValue(value: unknown): string | null {
	const boundedValue = bounded(value, ATTR_MAX);
	if (!boundedValue.ok) return null;
	return boundedValue.value;
}

function cleanOptional(value: string | null): string | null {
	if (!value) return null;
	if (looksLikeEmail(value) || looksLikePhone(value)) return null;
	return value;
}

function scrubReferrer(value: string | null): string | null {
	if (!value) return null;
	try {
		const url = new URL(value);
		for (const key of [...url.searchParams.keys()]) {
			if (SENSITIVE_KEY.test(key)) url.searchParams.delete(key);
		}
		const text = url.toString();
		return text.length <= REFERRER_MAX ? text : null;
	} catch {
		return null;
	}
}

function looksLikeEmail(value: string): boolean {
	return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(value);
}

function looksLikePhone(value: string): boolean {
	const digits = value.replace(/\D/g, "");
	if (digits.length < 10 || digits.length > 15) return false;
	const compact = value.replace(/[\s().+-]/g, "");
	return compact.length > 0 && digits.length / compact.length >= 0.8;
}

function containsPrivateContact(value: string): boolean {
	if (looksLikeEmail(value) || looksLikePhone(value)) return true;
	return /(?:\d[\s().-]*){10,}/.test(value);
}

function metaText(value: unknown, max: number): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > max) return null;
	if (containsPrivateContact(trimmed)) return null;
	return trimmed;
}

function scrollDepth(value: unknown): 25 | 50 | 75 | 100 | null {
	const number = typeof value === "number" ? value : typeof value === "string" && /^(25|50|75|100)$/.test(value) ? Number(value) : NaN;
	if (number === 25 || number === 50 || number === 75 || number === 100) return number;
	return null;
}

function pageSeconds(value: unknown): number | null {
	const number = typeof value === "number" ? value : typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
	if (!Number.isFinite(number)) return null;
	const whole = Math.round(number);
	if (whole < 0 || whole > 86400) return null;
	return whole;
}

/** Seller video length can be fractional, such as the 30.5s v4m cut. */
function videoDurationSeconds(value: unknown): number | null {
	const number = typeof value === "number" ? value : typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : NaN;
	if (!Number.isFinite(number) || number <= 0 || number > 86400) return null;
	return Math.round(number * 10) / 10;
}
