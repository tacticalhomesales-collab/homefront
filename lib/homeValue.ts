import { createRateLimiter, type RateLimiter } from "@/lib/chatRateLimit";
import { LEAD_ATTRIBUTION_KEYS } from "@/lib/leadAttribution";
import { LEAD_ALERT_TO, type LeadAlertMessage } from "@/lib/leadAlert";
import { isTestTraffic } from "@/lib/testTraffic";
import { sellerAddressOk } from "@/lib/sellerLanding";

export const HOME_VALUE_ADDRESS_MAX = 200;
export const HOME_VALUE_PREVIEW_LABEL =
	"Example preview estimate (live data activates once API key is connected)";
export const HOME_VALUE_PRODUCTION_FALLBACK =
	"We received your address. A HomeFront agent can follow up with nearby sales.";
export const HOME_VALUE_ESTIMATE_NOTE =
	"This is an automated estimate, not an appraisal. Local upgrades and lot size shift the real value.";
export const HOME_VALUE_LEAD_NAME = "Home value request";

const ATTR_MAX = 200;
const PAGE_URL_MAX = 500;
// Instant adjustment using the existing PropertyRadar response; no extra lookup.
const AVM_UPLIFT = 0.03;
const AVM_RANGE_BELOW = 0.03;
const AVM_RANGE_ABOVE = 0.05;
const LOOKUP_CACHE_MS = 24 * 60 * 60 * 1000;
const LOOKUP_CACHE_MAX = 200;

export const HOME_VALUE_LIMITS = {
	ipBurst: { limit: 5, windowMs: 10 * 60 * 1000 },
	ipDay: { limit: 12, windowMs: 24 * 60 * 60 * 1000 },
	globalHour: { limit: 40, windowMs: 60 * 60 * 1000 },
} as const;

export const PROPERTYRADAR_LOOKUP_URL =
	"https://api.propertyradar.com/v1/properties?Purchase=1&Limit=1&Fields=Overview";
export const PROPERTYRADAR_SUGGEST_URL = "https://api.propertyradar.com/v1/suggestions/SiteAddress";

const PROPERTYRADAR_PRIVATE_KEY = /owner|phone|email|person|taxpayer|mailaddress|firstname|lastname|loan|lien|rate|equity|mortgage|lender/i;

export type HomeValueEstimate = {
	low: number;
	high: number;
	mid: number;
};

export type HomeValueSpecs = {
	beds: number | null;
	baths: number | null;
	sqft: number | null;
	lotAcres: number | null;
	yearBuilt: number | null;
	lastSoldYear: number | null;
	lastSoldValue: number | null;
};

export type PropertyRadarLookup = {
	estimate: HomeValueEstimate | null;
	specs: HomeValueSpecs | null;
	specsLine: string | null;
	matchedAddress?: string | null;
	failReason?: "no match" | "API error" | null;
};

export type HomeValueAttribution = {
	gclid: string | null;
	gbraid: string | null;
	wbraid: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	utm_term: string | null;
	gad_source: string | null;
	gad_campaignid: string | null;
	page_url: string | null;
	hf_test: boolean;
};

export type HomeValueCaptureTrigger = "autocomplete" | "lookup";

export type ParsedHomeValueRequest =
	| { ok: false; error: "invalid_body" | "missing_address" | "over_length" }
	| { ok: true; honeypot: true }
		| {
			ok: true;
			honeypot: false;
			address: string;
			radarId: string | null;
			attribution: HomeValueAttribution;
			captureSession: string | null;
			leadId: string | null;
			captureOnly: boolean;
			captureTrigger: HomeValueCaptureTrigger;
	  };

export type HomeValueProvider = "propertyradar" | "preview" | "none";

export type HomeValueEnv = {
	PROPERTYRADAR_API_KEY?: string;
	VERCEL_ENV?: string;
	RESEND_API_KEY?: string;
};

export type HomeValueResponse = {
	ok: true;
	address: string;
	estimate: HomeValueEstimate | null;
	specs: HomeValueSpecs | null;
	specsLine: string | null;
	preview: boolean;
	label: string | null;
	note: string | null;
	fallback: string | null;
	provider: HomeValueProvider;
};

export type HomeValueLeadRow = {
	NAME: string;
	lead_phone: string;
	lead_email: null;
	status: "new";
	journey: Record<string, unknown>;
};

export function parseHomeValueRequest(body: unknown): ParsedHomeValueRequest {
	if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
	const record = body as Record<string, unknown>;
	if (typeof record.company === "string" && record.company.trim()) return { ok: true, honeypot: true };
	if (typeof record.property_address !== "string") return { ok: false, error: "missing_address" };
	const address = record.property_address.trim().replace(/\s+/g, " ");
	if (!address || !sellerAddressOk(address)) return { ok: false, error: "missing_address" };
	if (address.length > HOME_VALUE_ADDRESS_MAX) return { ok: false, error: "over_length" };
	const captureOnly = record.capture_only === true || record.capture_only === "1" || record.intent === "select";
	return {
		ok: true,
		honeypot: false,
		address,
		radarId: parseRadarId(record.radar_id ?? record.radarId),
		attribution: attributionFromBody(record),
		captureSession: parseCaptureSession(record.capture_session ?? record.captureSession),
		leadId: parseHomeValueLeadId(record.lead_id ?? record.leadId ?? record.home_value_lead_id),
		captureOnly,
		captureTrigger: captureOnly ? "autocomplete" : "lookup",
	};
}

export function parseCaptureSession(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const session = value.trim();
	return /^[A-Za-z0-9_-]{8,80}$/.test(session) ? session : null;
}

export function newHomeValueCaptureSession(): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `hv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function parseHomeValueLeadId(value: unknown): string | null {
	if (typeof value === "number" && Number.isFinite(value)) return String(Math.trunc(value));
	if (typeof value !== "string") return null;
	const id = value.trim();
	if (!id || id.length > 80) return null;
	return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

export function homeValueAddressKey(address: string): string {
	return normalizeSellerAddress(address).toLowerCase();
}

export function pagePathFromUrl(pageUrl: string | null | undefined): string {
	if (!pageUrl) return "/consultation";
	try {
		const url = pageUrl.includes("://") ? new URL(pageUrl) : new URL(pageUrl, "https://local.invalid");
		return url.pathname || "/consultation";
	} catch {
		return "/consultation";
	}
}

export function parseRadarId(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const radarId = value.trim();
	return /^[A-Za-z0-9]{4,20}$/.test(radarId) ? radarId : null;
}

export function selectHomeValueProvider(env: HomeValueEnv): HomeValueProvider {
	if (env.PROPERTYRADAR_API_KEY?.trim()) return "propertyradar";
	if (env.VERCEL_ENV !== "production") return "preview";
	return "none";
}

export function previewSampleEstimate(): HomeValueEstimate {
	return { low: 820000, mid: 875000, high: 930000 };
}

export function rangeFromAvm(avm: number): HomeValueEstimate | null {
	if (!Number.isFinite(avm) || avm < 10000 || avm > 100_000_000) return null;
	const mid = Math.round(avm * (1 + AVM_UPLIFT));
	const low = Math.round(mid * (1 - AVM_RANGE_BELOW));
	const high = Math.round(mid * (1 + AVM_RANGE_ABOVE));
	if (low <= 0 || high <= low) return null;
	return { low, mid, high };
}

export function parsePropertyRadarAvm(payload: unknown): number | null {
	const first = firstPropertyRadarRecord(payload);
	if (!first) return null;
	return moneyValue(first.AVM ?? first.avm ?? first.EstValue ?? first.estValue);
}

export function parsePropertyRadarSpecs(payload: unknown): HomeValueSpecs | null {
	const first = firstPropertyRadarRecord(payload);
	if (!first) return null;
	const lotAcres = positiveNumber(first.LotSizeAcres ?? first.lotSizeAcres);
	const lotSqFt = positiveNumber(first.LotSize ?? first.lotSize);
	const specs: HomeValueSpecs = {
		beds: positiveNumber(first.Beds ?? first.beds),
		baths: positiveNumber(first.Baths ?? first.baths),
		sqft: positiveNumber(first.SqFt ?? first.sqFt ?? first.sqft),
		lotAcres: lotAcres ?? (lotSqFt != null ? Math.round((lotSqFt / 43560) * 100) / 100 : null),
		yearBuilt: yearValue(first.YearBuilt ?? first.yearBuilt),
		lastSoldYear: yearFromDate(first.LastTransferRecDate ?? first.lastTransferRecDate ?? first.LastTransferDate),
		lastSoldValue: moneyValue(first.LastTransferValue ?? first.lastTransferValue),
	};
	if (specs.lastSoldValue != null && (specs.lastSoldValue < 10000 || specs.lastSoldValue > 100_000_000)) {
		specs.lastSoldValue = null;
	}
	return specsLineFrom(specs) ? specs : null;
}

export function formatPropertySpecs(specs: HomeValueSpecs | null | undefined): string | null {
	return specs ? specsLineFrom(specs) : null;
}

export function previewSampleSpecs(): HomeValueSpecs {
	return {
		beds: 3,
		baths: 2,
		sqft: 1850,
		lotAcres: 0.25,
		yearBuilt: 1978,
		lastSoldYear: 2018,
		lastSoldValue: 520000,
	};
}

export function homeValueResponse(input: {
	address: string;
	provider: HomeValueProvider;
	estimate: HomeValueEstimate | null;
	specs?: HomeValueSpecs | null;
	specsLine?: string | null;
}): HomeValueResponse {
	const specs = publicSpecs(input.specs ?? null);
	const specsLine = specs ? formatPropertySpecs(specs) : null;
	if (input.estimate) {
		return {
			ok: true,
			address: input.address,
			estimate: input.estimate,
			specs,
			specsLine,
			preview: input.provider === "preview",
			label: input.provider === "preview" ? HOME_VALUE_PREVIEW_LABEL : null,
			note: HOME_VALUE_ESTIMATE_NOTE,
			fallback: null,
			provider: input.provider,
		};
	}
	return {
		ok: true,
		address: input.address,
		estimate: null,
		specs,
		specsLine,
		preview: false,
		label: null,
		note: null,
		fallback: HOME_VALUE_PRODUCTION_FALLBACK,
		provider: input.provider === "preview" ? "preview" : input.provider,
	};
}

export function homeValueLeadRow(
	address: string,
	attribution: HomeValueAttribution,
	capture?: { session?: string | null; trigger?: HomeValueCaptureTrigger | null },
): HomeValueLeadRow {
	const journey: Record<string, unknown> = {
		source: "home_value",
		offer: "seller",
		property_address: address,
		normalized_address: homeValueAddressKey(address),
		notes: `Property for market analysis: ${address}`,
		page_path: pagePathFromUrl(attribution.page_url),
		lead_type: "address-only seller lookup",
	};
	if (attribution.page_url) journey.page_url = attribution.page_url;
	if (attribution.hf_test || isTestTraffic({ address, pageUrl: attribution.page_url, hfTest: attribution.hf_test })) {
		journey.hf_test = "1";
		journey.is_test = true;
	}
	if (capture?.session) journey.capture_session = capture.session;
	if (capture?.trigger) journey.capture_trigger = capture.trigger;
	for (const key of LEAD_ATTRIBUTION_KEYS) {
		const value = attribution[key];
		if (value) journey[key] = value;
	}
	return {
		NAME: HOME_VALUE_LEAD_NAME,
		lead_phone: "",
		lead_email: null,
		status: "new",
		journey,
	};
}

export function requestIsHfTest(attribution: HomeValueAttribution, requestUrl: string): boolean {
	if (attribution.hf_test) return true;
	if (attribution.page_url && /(?:^|[?&])hf_test=1(?:&|$)/.test(attribution.page_url)) return true;
	return /(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl);
}

export function shouldWriteHomeValueLead(input: { vercelEnv?: string; hfDemo?: string; hfTest: boolean }): boolean {
	if (input.hfDemo === "1") return false;
	if (input.vercelEnv === "production") return true;
	return false;
}

export function homeValueClientIp(req: Request): string {
	const forwarded = req.headers.get("x-forwarded-for");
	const raw = forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "unknown";
	return raw.slice(0, 64) || "unknown";
}

export function allowHomeValueLookup(ip: string, now = Date.now(), limiter: RateLimiter = sharedHomeValueLimiter): boolean {
	const key = ip.trim() || "unknown";
	if (!limiter.allow(`burst:${key}`, HOME_VALUE_LIMITS.ipBurst.limit, HOME_VALUE_LIMITS.ipBurst.windowMs, now)) return false;
	if (!limiter.allow(`day:${key}`, HOME_VALUE_LIMITS.ipDay.limit, HOME_VALUE_LIMITS.ipDay.windowMs, now)) return false;
	if (!limiter.allow("global:hour", HOME_VALUE_LIMITS.globalHour.limit, HOME_VALUE_LIMITS.globalHour.windowMs, now)) return false;
	return true;
}

export function planHomeValueAlert(
	input: {
		address: string;
		attribution: HomeValueAttribution;
		requestUrl: string;
		userAgent?: string | null;
		cookieHeader?: string | null;
		host?: string | null;
		origin?: string | null;
		vercelEnv?: string | null;
	},
	env: HomeValueEnv = { RESEND_API_KEY: process.env.RESEND_API_KEY },
): { status: "suppressed" | "skipped" | "queued"; message: LeadAlertMessage | null } {
	if (
		requestIsHfTest(input.attribution, input.requestUrl) ||
		isTestTraffic({
			hfTest: input.attribution.hf_test,
			requestUrl: input.requestUrl,
			pageUrl: input.attribution.page_url,
			cookieHeader: input.cookieHeader,
			userAgent: input.userAgent,
			host: input.host,
			origin: input.origin,
			vercelEnv: input.vercelEnv ?? process.env.VERCEL_ENV,
			address: input.address,
		})
	) {
		return { status: "suppressed", message: null };
	}
	const message = buildHomeValueAlertMessage(input.address, input.attribution);
	if (!env.RESEND_API_KEY?.trim()) return { status: "skipped", message };
	return { status: "queued", message };
}

export function buildHomeValueAlertMessage(address: string, attribution: HomeValueAttribution): LeadAlertMessage {
	const clipped = clip(address, 200);
	const pagePath = pagePathFromUrl(attribution.page_url);
	const adSource = attribution.utm_source || (attribution.gclid || attribution.gbraid || attribution.wbraid ? "google ads" : "");
	const lines = [
		"Goal: follow up on this address-only seller lookup.",
		"",
		"Lead type: Address-only seller lookup (PropertyRadar ready)",
		`Property: ${clipped}`,
		`Page: ${clip(pagePath, 300)}`,
		`Page URL: ${clip(attribution.page_url || "/consultation?offer=seller", 300)}`,
		`Ad source: ${clip(adSource, 200)}`,
		`UTM source: ${clip(attribution.utm_source || "", 200)}`,
		`UTM medium: ${clip(attribution.utm_medium || "", 200)}`,
		`UTM campaign: ${clip(attribution.utm_campaign || "", 200)}`,
		`UTM content: ${clip(attribution.utm_content || "", 200)}`,
		`UTM term: ${clip(attribution.utm_term || "", 200)}`,
		`gclid: ${attribution.gclid ? "yes" : "no"}`,
		`gbraid: ${attribution.gbraid ? "yes" : "no"}`,
		`wbraid: ${attribution.wbraid ? "yes" : "no"}`,
	];
	const text = lines.join("\n");
	return {
		to: LEAD_ALERT_TO,
		subject: `Address-only seller lookup (PropertyRadar ready): ${clipped}`,
		text,
		html: `<div>${escapeHtml(text).replace(/\n/g, "<br>")}</div>`,
	};
}

export function propertyRadarPropertyUrl(radarId: string): string {
	return `https://api.propertyradar.com/v1/properties/${encodeURIComponent(radarId)}?Fields=Overview&Purchase=1`;
}

export function propertyRadarSuggestionUrl(address: string): string {
	const params = new URLSearchParams({ SuggestionInput: address, Limit: "5" });
	return `${PROPERTYRADAR_SUGGEST_URL}?${params.toString()}`;
}

const STREET_SUFFIXES: Record<string, string> = {
	drive: "Dr",
	dr: "Dr",
	street: "St",
	st: "St",
	avenue: "Ave",
	ave: "Ave",
	road: "Rd",
	rd: "Rd",
	lane: "Ln",
	ln: "Ln",
	court: "Ct",
	ct: "Ct",
	circle: "Cir",
	cir: "Cir",
	boulevard: "Blvd",
	blvd: "Blvd",
	place: "Pl",
	pl: "Pl",
	terrace: "Ter",
	ter: "Ter",
	trail: "Trl",
	trl: "Trl",
	parkway: "Pkwy",
	pkwy: "Pkwy",
};

const STREET_DIRECTIONS: Record<string, string> = {
	north: "N",
	south: "S",
	east: "E",
	west: "W",
	n: "N",
	s: "S",
	e: "E",
	w: "W",
};

const CITY_FIXES: Record<string, string> = {
	falbrook: "Fallbrook",
	fallbrook: "Fallbrook",
};

const US_STATES = new Set([
	"AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
	"GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
	"MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
	"NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
	"SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
	"WY",
]);

const US_STATE_NAMES: Record<string, string> = {
	ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA",
	COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE", "DISTRICT OF COLUMBIA": "DC",
	FLORIDA: "FL", GEORGIA: "GA", HAWAII: "HI", IDAHO: "ID", ILLINOIS: "IL",
	INDIANA: "IN", IOWA: "IA", KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA",
	MAINE: "ME", MARYLAND: "MD", MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN",
	MISSISSIPPI: "MS", MISSOURI: "MO", MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV",
	"NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ", "NEW MEXICO": "NM", "NEW YORK": "NY",
	"NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND", OHIO: "OH", OKLAHOMA: "OK",
	OREGON: "OR", PENNSYLVANIA: "PA", "RHODE ISLAND": "RI", "SOUTH CAROLINA": "SC",
	"SOUTH DAKOTA": "SD", TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT", VERMONT: "VT",
	VIRGINIA: "VA", WASHINGTON: "WA", "WEST VIRGINIA": "WV", WISCONSIN: "WI",
	WYOMING: "WY",
};

const US_STATE_NAME_LIST = Object.keys(US_STATE_NAMES).sort((a, b) => b.length - a.length);

const STREET_SUFFIX_VALUES = new Set(Object.values(STREET_SUFFIXES));
const STREET_DIRECTION_VALUES = new Set(Object.values(STREET_DIRECTIONS));
const SUGGEST_FUZZY_RETRY_MAX = 2;

/** US state from a normalized address, using a real state code rather than a street suffix. */
export function usStateFromAddress(raw: string): string | null {
	const normalized = normalizeSellerAddress(raw);
	const withZip = normalized.match(/\b([A-Z]{2})\s+\d{5}$/);
	if (withZip && US_STATES.has(withZip[1])) return withZip[1];
	const atEnd = normalized.match(/\b([A-Z]{2})$/);
	if (atEnd && US_STATES.has(atEnd[1])) return atEnd[1];
	const upper = normalized.toUpperCase();
	for (const name of US_STATE_NAME_LIST) {
		if (upper === name || upper.endsWith(` ${name}`) || new RegExp(`\\b${name}\\s+\\d{5}$`).test(upper)) {
			return US_STATE_NAMES[name] || null;
		}
	}
	return null;
}

function trailingStateName(raw: string): string | null {
	const upper = normalizeSellerAddress(raw).toUpperCase().replace(/\s+\d{5}$/, "");
	for (const name of US_STATE_NAME_LIST) {
		if (upper === name || upper.endsWith(` ${name}`)) return name;
	}
	return null;
}

function suggestionState(suggestion: AddressSuggestion): string | null {
	const criteriaState = suggestion.criteria?.find((entry) => entry.name === "State")?.value;
	const fromCriteria = Array.isArray(criteriaState) ? String(criteriaState[0] || "").toUpperCase() : "";
	if (US_STATES.has(fromCriteria)) return fromCriteria;
	return usStateFromAddress(suggestion.label || suggestion.address);
}

export function normalizeSellerAddress(raw: string): string {
	return raw
		.trim()
		.replace(/,/g, " ")
		.replace(/\s+/g, " ")
		.split(" ")
		.filter(Boolean)
		.map((token) => {
			const key = token.toLowerCase().replace(/\./g, "");
			if (STREET_SUFFIXES[key]) return STREET_SUFFIXES[key];
			if (STREET_DIRECTIONS[key]) return STREET_DIRECTIONS[key];
			if (CITY_FIXES[key]) return CITY_FIXES[key];
			if (/^\d{5}(?:-\d{4})?$/.test(token)) return token.slice(0, 5);
			if (/^[A-Za-z]{2}$/.test(token)) return token.toUpperCase();
			return key.charAt(0).toUpperCase() + key.slice(1);
		})
		.join(" ");
}

export function extractSellerStreet(raw: string): { withSuffix: string; withoutSuffix: string } {
	const tokens = normalizeSellerAddress(raw).split(" ").filter(Boolean);
	let strippedRegion = false;
	while (tokens.length > 2) {
		const last = tokens[tokens.length - 1] || "";
		const lastTwo = tokens.length > 3 ? `${tokens[tokens.length - 2]} ${last}` : "";
		if (
			/^\d{5}$/.test(last) ||
			US_STATES.has(last) ||
			CITY_FIXES[last.toLowerCase()] ||
			last === "Fallbrook" ||
			US_STATE_NAMES[last.toUpperCase()] ||
			(lastTwo && US_STATE_NAMES[lastTwo.toUpperCase()])
		) {
			if (lastTwo && US_STATE_NAMES[lastTwo.toUpperCase()] && !US_STATE_NAMES[last.toUpperCase()]) tokens.pop();
			tokens.pop();
			strippedRegion = true;
		} else break;
	}
	if (strippedRegion && tokens.length > 2) {
		const last = tokens[tokens.length - 1] || "";
		if (!STREET_SUFFIX_VALUES.has(last) && !STREET_DIRECTION_VALUES.has(last) && !/^\d/.test(last)) tokens.pop();
	}
	const suffixIndex = tokens.findIndex((token, index) => index > 0 && STREET_SUFFIX_VALUES.has(token));
	const streetTokens = suffixIndex >= 0 ? tokens.slice(0, suffixIndex + 1) : tokens;
	const withSuffix = streetTokens.join(" ");
	const withoutSuffix = STREET_SUFFIX_VALUES.has(streetTokens[streetTokens.length - 1] || "")
		? streetTokens.slice(0, -1).join(" ")
		: withSuffix;
	return { withSuffix, withoutSuffix };
}

export function propertyRadarStreetInput(address: string): string {
	if (address.includes(",")) return address.split(",")[0]?.trim() || address.trim();
	return extractSellerStreet(address).withSuffix || address.trim();
}

export function propertyRadarSuggestionCriteria(address: string): { name: string; value: string[] }[] {
	const state = usStateFromAddress(address);
	return state ? [{ name: "State", value: [state] }] : [];
}

export type PropertyRadarSuggestion = {
	radarId: string | null;
	criteria: { name: string; value: unknown }[] | null;
	label: string | null;
};

export function parsePropertyRadarSuggestion(payload: unknown, address: string): PropertyRadarSuggestion | null {
	const ranked = listPropertyRadarSuggestions(payload);
	if (!ranked.length) return null;
	const city = address.split(",")[1]?.replace(/\b[A-Z]{2}\b/, "").replace(/\b\d{5}(?:-\d{4})?\b/, "").trim().toUpperCase() || "";
	const cityMatch = city ? ranked.find((item) => (item.label || "").toUpperCase().includes(city)) : null;
	const picked = cityMatch || ranked[0];
	return { radarId: picked.radarId, criteria: picked.criteria, label: picked.label };
}

export type AddressSuggestion = {
	address: string;
	radarId: string | null;
	criteria: { name: string; value: unknown }[] | null;
	label: string | null;
};

export function listPropertyRadarSuggestions(payload: unknown): AddressSuggestion[] {
	if (!payload || typeof payload !== "object") return [];
	const record = payload as { results?: unknown };
	const results = Array.isArray(payload) ? payload : Array.isArray(record.results) ? record.results : [];
	const suggestions: AddressSuggestion[] = [];
	for (const item of results) {
		if (!item || typeof item !== "object") continue;
		const row = item as Record<string, unknown>;
		const radarIds = Array.isArray(row.RadarIDs) ? row.RadarIDs : Array.isArray(row.radarIds) ? row.radarIds : [];
		const singleId = typeof row.RadarID === "string" ? row.RadarID : typeof row.radarId === "string" ? row.radarId : "";
		const radarId = [singleId, ...radarIds].map((id) => parseRadarId(id)).find((id) => id) || null;
		const criteria = Array.isArray(row.Criteria)
			? row.Criteria.filter((entry): entry is { name: string; value: unknown } => {
					return !!entry && typeof entry === "object" && typeof (entry as { name?: unknown }).name === "string" && (entry as { name: string }).name !== "SiteAddress";
				})
			: null;
		const label = typeof row.Label === "string" ? row.Label.trim() : "";
		if (!label && !radarId) continue;
		suggestions.push({
			address: formatSuggestionAddress(label),
			radarId,
			criteria: criteria && criteria.length ? criteria : null,
			label: label || null,
		});
		if (suggestions.length >= 5) break;
	}
	return suggestions.filter((item) => item.address);
}

export function formatSuggestionAddress(label: string): string {
	return label
		.trim()
		.replace(/\s+/g, " ")
		.toLowerCase()
		.replace(/\b([a-z])/g, (letter) => letter.toUpperCase())
		.replace(/\b([A-Z]{2})\b(?=\s+\d{5}\b)/, (state) => state.toUpperCase())
		.replace(/\b(A[klrz]|C[aot]|D[ce]|F[lm]|G[au]|Hi|I[adln]|K[sy]|La|M[adeinost]|N[cdehjmvy]|O[hkr]|Pa|Ri|S[cd]|T[nx]|Ut|V[at]|W[aivy])\b/g, (state) => state.toUpperCase());
}

/** SiteAddress is an output field. Search with Address, City, State, and ZIP. */
export function propertyRadarCriteria(address: string): { name: string; value: string[] }[] {
	const criteria: { name: string; value: string[] }[] = [];
	const zip = address.match(/\b(\d{5})(?:-\d{4})?\b/);
	const state = usStateFromAddress(address);
	const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
	const street = address.includes(",") ? parts[0] || address : extractSellerStreet(address).withSuffix || parts[0] || address;
	criteria.push({ name: "Address", value: [street] });
	if (parts.length >= 2) {
		const city = parts[1].replace(/\b[A-Z]{2}\b/, "").replace(/\b\d{5}(?:-\d{4})?\b/, "").trim();
		if (city) criteria.push({ name: "City", value: [city] });
	}
	if (state) criteria.push({ name: "State", value: [state] });
	if (zip) criteria.push({ name: "ZipFive", value: [zip[1]] });
	return criteria;
}

export async function fetchPropertyRadarSuggestions(
	query: string,
	apiKey: string,
	fetchImpl: typeof fetch = fetch,
): Promise<AddressSuggestion[]> {
	const input = normalizeSellerAddress(query);
	if (input.length < 4) return [];
	const street = extractSellerStreet(input);
	const attempts = [input, street.withSuffix, street.withoutSuffix, streetNameQuery(street.withoutSuffix)];
	const seen = new Set<string>();
	const house = houseNumber(input);
	for (const attempt of attempts) {
		const key = attempt.toLowerCase();
		if (attempt.length < 4 || seen.has(key)) continue;
		seen.add(key);
		const suggestions = await suggestionsForAttempt(attempt, input, apiKey, fetchImpl);
		const exact = house ? suggestions.filter((item) => houseNumber(item.address) === house) : suggestions;
		if (exact.length) return preferLocalSuggestions(exact, input);
		if (!house && suggestions.length) return suggestions;
	}
	if (!house) return [];
	const fuzzy = await fuzzyHouseSuggestions(input, seen, apiKey, fetchImpl);
	return fuzzy;
}

function houseNumber(value: string): string | null {
	const match = value.trim().match(/^(\d+[A-Za-z]?)\b/);
	return match ? match[1].toUpperCase() : null;
}

function streetNameQuery(withoutSuffix: string): string {
	return withoutSuffix.replace(/^\d+[A-Za-z]?\s+/, "").trim();
}

function usAddressSuggestions(suggestions: AddressSuggestion[]): AddressSuggestion[] {
	return suggestions.filter((item) => {
		const state = suggestionState(item);
		return state == null || US_STATES.has(state);
	});
}

function typedStateSuggestions(suggestions: AddressSuggestion[], query: string): AddressSuggestion[] {
	const queryState = usStateFromAddress(query);
	const local = usAddressSuggestions(suggestions);
	if (!queryState) return local;
	return local.filter((item) => {
		const state = suggestionState(item);
		return state == null || state === queryState;
	});
}

export function cityFromAddress(raw: string): string | null {
	const normalized = normalizeSellerAddress(raw);
	const street = extractSellerStreet(normalized);
	let rest = normalized;
	const withSuffix = street.withSuffix;
	if (withSuffix && rest.toUpperCase().startsWith(withSuffix.toUpperCase())) {
		rest = rest.slice(withSuffix.length).trim();
	} else if (street.withoutSuffix && rest.toUpperCase().startsWith(street.withoutSuffix.toUpperCase())) {
		rest = rest.slice(street.withoutSuffix.length).trim();
	}
	rest = rest.replace(/\b\d{5}(?:-\d{4})?\b/g, " ").replace(/\s+/g, " ").trim();
	const state = usStateFromAddress(normalized);
	if (state) rest = rest.replace(new RegExp(`\\b${state}\\b`, "i"), " ").replace(/\s+/g, " ").trim();
	const stateName = trailingStateName(normalized);
	if (stateName) rest = rest.replace(new RegExp(`\\b${stateName}\\b`, "i"), " ").replace(/\s+/g, " ").trim();
	return rest || null;
}

function suggestionCity(suggestion: AddressSuggestion): string | null {
	const criteriaCity = suggestion.criteria?.find((entry) => entry.name === "City")?.value;
	const fromCriteria = Array.isArray(criteriaCity) ? String(criteriaCity[0] || "").trim() : "";
	if (fromCriteria) return fromCriteria;
	return cityFromAddress(suggestion.label || suggestion.address);
}

function sameCity(left: string | null, right: string | null): boolean {
	if (!left || !right) return false;
	return left.replace(/\s+/g, " ").trim().toUpperCase() === right.replace(/\s+/g, " ").trim().toUpperCase();
}

function preferLocalSuggestions(suggestions: AddressSuggestion[], query: string): AddressSuggestion[] {
	const city = cityFromAddress(query);
	const state = usStateFromAddress(query);
	const local = suggestions.filter((item) => {
		const itemState = suggestionState(item);
		if (state && itemState && itemState !== state) return false;
		if (city && suggestionCity(item) && !sameCity(city, suggestionCity(item))) return false;
		return true;
	});
	return rankAddressSuggestions(local.length ? local : suggestions, query);
}

async function suggestionsForAttempt(
	attempt: string,
	query: string,
	apiKey: string,
	fetchImpl: typeof fetch,
): Promise<AddressSuggestion[]> {
	const payload = await requestPropertyRadarSuggestionPayload(attempt, propertyRadarSuggestionCriteria(query), apiKey, fetchImpl);
	return rankAddressSuggestions(typedStateSuggestions(listPropertyRadarSuggestions(payload), query), query);
}

function streetNameTokens(withoutSuffix: string): string[] {
	return withoutSuffix.replace(/^\d+[A-Za-z]?\s+/, "").trim().split(" ").filter(Boolean);
}

function streetSpellingVariants(streetName: string): string[] {
	const token = streetName.trim();
	if (token.length < 4) return [];
	const variants: string[] = [];
	if (/[bcdfghjklmnpqrstvwxz]y$/i.test(token)) variants.push(`${token.slice(0, -1)}ey`);
	if (/ey$/i.test(token) && token.length > 4) variants.push(`${token.slice(0, -2)}y`);
	if (/ie$/i.test(token) && token.length > 4) variants.push(`${token.slice(0, -2)}y`);
	return [...new Set(variants.map((item) => item.replace(/\b([a-z])/g, (letter) => letter.toUpperCase())))].filter(
		(item) => item.toLowerCase() !== token.toLowerCase(),
	);
}

function fuzzyRetryQueries(query: string): string[] {
	const input = normalizeSellerAddress(query);
	const street = extractSellerStreet(input);
	const house = houseNumber(input);
	const city = cityFromAddress(input);
	const state = usStateFromAddress(input);
	const zip = input.match(/\b(\d{5})\b/)?.[1] || "";
	const suffix = street.withSuffix !== street.withoutSuffix ? street.withSuffix.slice(street.withoutSuffix.length).trim() : "";
	const nameTokens = streetNameTokens(street.withoutSuffix);
	const streetName = nameTokens[nameTokens.length - 1] || "";
	const prefix = nameTokens.slice(0, -1).join(" ");
	const queries: string[] = [];
	const variant = streetSpellingVariants(streetName)[0];
	if (house && variant) {
		queries.push([house, prefix, variant, suffix, city, state, zip].filter(Boolean).join(" "));
	}
	if (house && (city || zip)) {
		queries.push([house, city, state, zip].filter(Boolean).join(" "));
	}
	return queries.filter((item) => item.length >= 4).slice(0, SUGGEST_FUZZY_RETRY_MAX);
}

async function fuzzyHouseSuggestions(
	query: string,
	seen: Set<string>,
	apiKey: string,
	fetchImpl: typeof fetch,
): Promise<AddressSuggestion[]> {
	const house = houseNumber(query);
	if (!house) return [];
	let extras = 0;
	for (const attempt of fuzzyRetryQueries(query)) {
		if (extras >= SUGGEST_FUZZY_RETRY_MAX) break;
		const key = attempt.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		extras += 1;
		const suggestions = await suggestionsForAttempt(attempt, query, apiKey, fetchImpl);
		const exact = suggestions.filter((item) => houseNumber(item.address) === house);
		if (exact.length) return preferLocalSuggestions(exact, query);
	}
	return [];
}

export function rankAddressSuggestions(suggestions: AddressSuggestion[], query: string): AddressSuggestion[] {
	const queryState = usStateFromAddress(query);
	const normalized = normalizeSellerAddress(query).toUpperCase();
	const wantsFallbrook = normalized.includes("FALLBROOK") || normalized.includes("FALBROOK") || queryState == null || queryState === "CA";
	return [...suggestions].sort((a, b) => suggestionScore(b, queryState, wantsFallbrook) - suggestionScore(a, queryState, wantsFallbrook)).slice(0, 5);
}

function suggestionScore(suggestion: AddressSuggestion, queryState: string | null, wantsFallbrook: boolean): number {
	const label = (suggestion.label || suggestion.address).toUpperCase();
	const itemState = suggestionState(suggestion);
	let score = 0;
	if (queryState && itemState === queryState) score += 6;
	else if (!queryState && itemState === "CA") score += 2;
	if (wantsFallbrook && label.includes("FALLBROOK")) score += 4;
	if (suggestion.radarId) score += 1;
	return score;
}

export function pickBestAddressSuggestion(suggestions: AddressSuggestion[], query: string): AddressSuggestion | null {
	const ranked = rankAddressSuggestions(suggestions, query);
	if (!ranked.length) return null;
	const queryState = usStateFromAddress(query);
	const wantsFallbrook = normalizeSellerAddress(query).toUpperCase().includes("FALLBROOK") || queryState == null || queryState === "CA";
	if (wantsFallbrook) {
		const fallbrook = ranked.filter((item) => (item.label || item.address).toUpperCase().includes("FALLBROOK"));
		if (fallbrook.length === 1) return fallbrook[0];
		if (ranked.length === 1) return ranked[0];
		return fallbrook[0] || ranked[0];
	}
	return ranked[0];
}

export async function fetchPropertyRadarLookup(
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch = fetch,
	radarId?: string | null,
): Promise<PropertyRadarLookup> {
	const cached = readLookupCache(radarId ? `${address}|${radarId}` : address);
	if (cached) return cached;
	const empty: PropertyRadarLookup = { estimate: null, specs: null, specsLine: null, matchedAddress: null, failReason: "API error" };
	try {
		const pickedId = parseRadarId(radarId || "");
		const suggestion = pickedId ? null : await fetchPropertyRadarSuggestion(address, apiKey, fetchImpl);
		const lookupId = pickedId || suggestion?.radarId || null;
		const matchedAddress = suggestion?.label || (pickedId ? address : null);
		const payload = lookupId
			? await fetchPropertyRadarJson(propertyRadarPropertyUrl(lookupId), apiKey, fetchImpl, { method: "GET" })
			: await fetchPropertyRadarJson(PROPERTYRADAR_LOOKUP_URL, apiKey, fetchImpl, {
					method: "POST",
					body: JSON.stringify({
						Criteria: suggestion?.criteria ?? propertyRadarCriteria(address),
					}),
				});
		if (!payload) return { ...empty, matchedAddress, failReason: suggestion || pickedId ? "API error" : "no match" };
		const avm = parsePropertyRadarAvm(payload);
		const specs = parsePropertyRadarSpecs(payload);
		const estimate = avm == null ? null : rangeFromAvm(avm);
		const keys = publicPropertyRadarKeys(payload);
		if (keys) console.error(`[home-value] propertyradar keys=${keys}`);
		if (!estimate) {
			const record = payload && typeof payload === "object" ? (payload as { results?: unknown; totalResultCount?: unknown }) : null;
			const count = record && Array.isArray(record.results) ? record.results.length : firstPropertyRadarRecord(payload)?.AVM != null ? 1 : 0;
			const total = typeof record?.totalResultCount === "number" ? record.totalResultCount : "unknown";
			console.error(`[home-value] propertyradar no_avm results=${count} total=${total}`);
		}
		const lookup: PropertyRadarLookup = {
			estimate,
			specs,
			specsLine: formatPropertySpecs(specs),
			matchedAddress,
			failReason: estimate ? null : "no match",
		};
		if (estimate || specs) writeLookupCache(radarId ? `${address}|${radarId}` : address, lookup);
		return lookup;
	} catch (error) {
		console.error("[home-value] propertyradar failed", error instanceof Error ? error.name : "Error");
		return empty;
	}
}

async function fetchPropertyRadarSuggestion(
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch,
): Promise<PropertyRadarSuggestion | null> {
	const normalized = normalizeSellerAddress(address);
	const street = extractSellerStreet(normalized);
	const attempts = [normalized, street.withSuffix, street.withoutSuffix];
	const seen = new Set<string>();
	const house = houseNumber(normalized);
	for (const attempt of attempts) {
		const key = attempt.toLowerCase();
		if (attempt.length < 4 || seen.has(key)) continue;
		seen.add(key);
		const matches = (await suggestionsForAttempt(attempt, normalized, apiKey, fetchImpl)).filter(
			(item) => !house || houseNumber(item.address) === house,
		);
		const local = preferLocalSuggestions(matches, normalized);
		const best = pickBestAddressSuggestion(local, normalized);
		if (best) return { radarId: best.radarId, criteria: best.criteria, label: best.label };
	}
	if (house) {
		const fuzzy = await fuzzyHouseSuggestions(normalized, seen, apiKey, fetchImpl);
		const best = pickBestAddressSuggestion(fuzzy, normalized);
		if (best) return { radarId: best.radarId, criteria: best.criteria, label: best.label };
	}
	console.error("[home-value] propertyradar suggest empty");
	return null;
}

async function requestPropertyRadarSuggestion(
	input: string,
	criteria: { name: string; value: string[] }[],
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch,
): Promise<PropertyRadarSuggestion | null> {
	try {
		const payload = await requestPropertyRadarSuggestionPayload(input, criteria, apiKey, fetchImpl);
		if (payload == null) return null;
		const suggestion = parsePropertyRadarSuggestion(payload, address);
		const record = payload && typeof payload === "object" ? (payload as { results?: unknown }) : null;
		const results = Array.isArray(payload) ? payload : Array.isArray(record?.results) ? record.results : [];
		const first = results[0] && typeof results[0] === "object" ? (results[0] as Record<string, unknown>) : null;
		const topKeys = payload && typeof payload === "object" && !Array.isArray(payload) ? Object.keys(payload as object).sort().join(",") : payload == null ? "null" : "array";
		console.error(
			`[home-value] propertyradar suggest results=${results.length} radar=${suggestion?.radarId ? "yes" : "no"} top=${topKeys} keys=${first ? Object.keys(first).sort().join(",") : "none"}`,
		);
		return suggestion;
	} catch (error) {
		console.error("[home-value] propertyradar suggest failed", error instanceof Error ? error.name : "Error");
		return null;
	}
}

async function requestPropertyRadarSuggestionPayload(
	input: string,
	criteria: { name: string; value: string[] }[],
	apiKey: string,
	fetchImpl: typeof fetch,
): Promise<unknown | null> {
	try {
		const response = await fetchImpl(propertyRadarSuggestionUrl(input), {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify(criteria.length ? { Criteria: criteria } : {}),
			signal: AbortSignal.timeout(6000),
		});
		if (!response.ok) {
			const detail = await response.text().catch(() => "");
			console.error(`[home-value] propertyradar suggest status=${response.status} ${detail.replace(/\s+/g, " ").slice(0, 180)}`);
			return null;
		}
		return (await response.json().catch(() => null)) as unknown;
	} catch (error) {
		console.error("[home-value] propertyradar suggest failed", error instanceof Error ? error.name : "Error");
		return null;
	}
}

async function fetchPropertyRadarJson(
	url: string,
	apiKey: string,
	fetchImpl: typeof fetch,
	init: { method: "GET" | "POST"; body?: string },
): Promise<unknown | null> {
	const response = await fetchImpl(url, {
		method: init.method,
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json",
			Accept: "application/json",
		},
		body: init.body,
		signal: AbortSignal.timeout(8000),
	});
	if (!response.ok) {
		const detail = await response.text().catch(() => "");
		console.error(`[home-value] propertyradar status=${response.status} ${detail.replace(/\s+/g, " ").slice(0, 180)}`);
		return null;
	}
	return (await response.json().catch(() => null)) as unknown;
}

function publicPropertyRadarKeys(payload: unknown): string {
	const record = firstPropertyRadarRecord(payload);
	if (!record) return "";
	return Object.keys(record)
		.filter((key) => !PROPERTYRADAR_PRIVATE_KEY.test(key))
		.sort()
		.join(",")
		.slice(0, 240);
}

export async function fetchPropertyRadarEstimate(
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch = fetch,
	radarId?: string | null,
): Promise<HomeValueEstimate | null> {
	const lookup = await fetchPropertyRadarLookup(address, apiKey, fetchImpl, radarId);
	return lookup.estimate;
}

export async function resolveHomeValueEstimate(
	address: string,
	env: HomeValueEnv,
	fetchImpl: typeof fetch = fetch,
	radarId?: string | null,
): Promise<{
	provider: HomeValueProvider;
	estimate: HomeValueEstimate | null;
	specs: HomeValueSpecs | null;
	specsLine: string | null;
	matchedAddress?: string | null;
	failReason?: "no match" | "API error" | null;
}> {
	const provider = selectHomeValueProvider(env);
	if (provider === "propertyradar") {
		const lookup = await fetchPropertyRadarLookup(address, env.PROPERTYRADAR_API_KEY!.trim(), fetchImpl, radarId);
		return { provider, ...lookup };
	}
	if (provider === "preview") {
		const specs = previewSampleSpecs();
		return { provider, estimate: previewSampleEstimate(), specs, specsLine: formatPropertySpecs(specs) };
	}
	return { provider, estimate: null, specs: null, specsLine: null, matchedAddress: null, failReason: "API error" };
}

const sharedHomeValueLimiter = createRateLimiter();
const lookupCache = new Map<string, { expires: number; lookup: PropertyRadarLookup }>();

function firstPropertyRadarRecord(payload: unknown): Record<string, unknown> | null {
	if (!payload || typeof payload !== "object") return null;
	const record = payload as Record<string, unknown>;
	const results = Array.isArray(record.results) ? record.results : Array.isArray(payload) ? payload : null;
	if (results && results[0] && typeof results[0] === "object") return results[0] as Record<string, unknown>;
	return record;
}

function publicSpecs(specs: HomeValueSpecs | null): HomeValueSpecs | null {
	if (!specs) return null;
	const clean: HomeValueSpecs = {
		beds: specs.beds,
		baths: specs.baths,
		sqft: specs.sqft,
		lotAcres: specs.lotAcres,
		yearBuilt: specs.yearBuilt,
		lastSoldYear: specs.lastSoldYear,
		lastSoldValue: specs.lastSoldValue,
	};
	return formatPropertySpecs(clean) ? clean : null;
}

function specsLineFrom(specs: HomeValueSpecs): string | null {
	const parts: string[] = [];
	if (specs.beds != null) parts.push(`${formatCount(specs.beds)} bed`);
	if (specs.baths != null) parts.push(`${formatCount(specs.baths)} bath`);
	if (specs.sqft != null) parts.push(`${Math.round(specs.sqft).toLocaleString("en-US")} sq ft`);
	if (specs.yearBuilt != null) parts.push(`Built ${specs.yearBuilt}`);
	if (specs.lotAcres != null) parts.push(`${formatAcres(specs.lotAcres)} ac lot`);
	if (specs.lastSoldYear != null || specs.lastSoldValue != null) {
		const sold = ["Last sold"];
		if (specs.lastSoldYear != null) sold.push(String(specs.lastSoldYear));
		if (specs.lastSoldValue != null) sold.push(`(${compactMoney(specs.lastSoldValue)})`);
		parts.push(sold.join(" "));
	}
	return parts.length ? parts.join(" · ") : null;
}

function cacheKey(address: string): string {
	return address.trim().toLowerCase().replace(/\s+/g, " ");
}

function readLookupCache(address: string): PropertyRadarLookup | null {
	const key = cacheKey(address);
	const hit = lookupCache.get(key);
	if (!hit) return null;
	if (hit.expires <= Date.now()) {
		lookupCache.delete(key);
		return null;
	}
	return hit.lookup;
}

export function clearHomeValueLookupCache() {
	lookupCache.clear();
}

function writeLookupCache(address: string, lookup: PropertyRadarLookup) {
	if (lookupCache.size >= LOOKUP_CACHE_MAX) {
		const oldest = lookupCache.keys().next().value;
		if (oldest) lookupCache.delete(oldest);
	}
	lookupCache.set(cacheKey(address), { expires: Date.now() + LOOKUP_CACHE_MS, lookup });
}

function positiveNumber(value: unknown): number | null {
	const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value.replace(/,/g, "")) : NaN;
	if (!Number.isFinite(parsed) || parsed <= 0) return null;
	return parsed;
}

function yearValue(value: unknown): number | null {
	const parsed = positiveNumber(value);
	if (parsed == null) return null;
	const year = Math.round(parsed);
	if (year < 1800 || year > 2100) return null;
	return year;
}

function yearFromDate(value: unknown): number | null {
	if (typeof value === "number" && value >= 1800 && value <= 2100) return Math.round(value);
	if (typeof value !== "string" || !value.trim()) return null;
	const match = value.match(/\b(18|19|20)\d{2}\b/);
	return match ? Number(match[0]) : null;
}

function formatCount(value: number): string {
	return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
}

function formatAcres(value: number): string {
	const rounded = Math.round(value * 100) / 100;
	return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function compactMoney(value: number): string {
	if (value >= 1_000_000) {
		const millions = Math.round((value / 1_000_000) * 100) / 100;
		return `$${millions}M`;
	}
	if (value >= 1000) return `$${Math.round(value / 1000)}K`;
	return `$${Math.round(value)}`;
}

function attributionFromBody(record: Record<string, unknown>): HomeValueAttribution {
	const pageUrl = bounded(record.page_url, PAGE_URL_MAX);
	return {
		gclid: bounded(record.gclid, ATTR_MAX),
		gbraid: bounded(record.gbraid, ATTR_MAX),
		wbraid: bounded(record.wbraid, ATTR_MAX),
		utm_source: bounded(record.utm_source, ATTR_MAX),
		utm_medium: bounded(record.utm_medium, ATTR_MAX),
		utm_campaign: bounded(record.utm_campaign, ATTR_MAX),
		utm_content: bounded(record.utm_content, ATTR_MAX),
		utm_term: bounded(record.utm_term, ATTR_MAX),
		gad_source: bounded(record.gad_source, ATTR_MAX),
		gad_campaignid: bounded(record.gad_campaignid, ATTR_MAX),
		page_url: pageUrl,
		hf_test: record.hf_test === 1 || record.hf_test === "1" || record.hf_test === true || urlHasHfTest(pageUrl),
	};
}

function bounded(value: unknown, max: number): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	return trimmed.slice(0, max);
}

function urlHasHfTest(value: string | null): boolean {
	if (!value) return false;
	return /(?:^|[?&])hf_test=1(?:&|$)/.test(value);
}

function moneyValue(value: unknown): number | null {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value !== "string") return null;
	const parsed = Number(value.replace(/[$,\s]/g, ""));
	return Number.isFinite(parsed) ? parsed : null;
}

function clip(value: string, max: number): string {
	const oneLine = value.replace(/[\r\n]+/g, " ").trim();
	return oneLine.length > max ? oneLine.slice(0, max) : oneLine;
}

function escapeHtml(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
