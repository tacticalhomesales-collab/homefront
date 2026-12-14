export const SITE_EVENT_TYPES = ["page_view", "text_tap", "call_tap", "form_start"] as const;

export type SiteEventType = (typeof SITE_EVENT_TYPES)[number];

const PATH_MAX = 300;
const ATTR_MAX = 200;
const REFERRER_MAX = 500;
const SENSITIVE_KEY = /^(name|firstName|lastName|fullName|phone|email|notes|lead_name|lead_phone|lead_email|address)$/i;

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
};

export type ParsedSiteEvent =
	| { ok: true; skipped: true }
	| { ok: true; skipped: false; row: SiteEventInsert }
	| { ok: false; error: "invalid_body" | "invalid_event" | "invalid_path" | "over_length" };

const ATTR_KEYS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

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
		if (!bounded(record[key], ATTR_MAX).ok) return { ok: false, error: "over_length" };
	}
	const pathText = path.value;
	if (!isSafePath(pathText)) return { ok: false, error: "invalid_path" };

	const referrer = cleanOptional(referrerValue.value);
	return {
		ok: true,
		skipped: false,
		row: {
			event_type: record.event_type,
			path: pathText,
			gclid: clickIdValue(record.gclid),
			utm_source: attributionValue(record.utm_source),
			utm_medium: attributionValue(record.utm_medium),
			utm_campaign: attributionValue(record.utm_campaign),
			utm_content: attributionValue(record.utm_content),
			utm_term: attributionValue(record.utm_term),
			referrer,
		},
	};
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
		utm_source: url.searchParams.get("utm_source"),
		utm_medium: url.searchParams.get("utm_medium"),
		utm_campaign: url.searchParams.get("utm_campaign"),
		utm_content: url.searchParams.get("utm_content"),
		utm_term: url.searchParams.get("utm_term"),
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
