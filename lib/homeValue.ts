import { createRateLimiter, type RateLimiter } from "@/lib/chatRateLimit";
import { LEAD_ATTRIBUTION_KEYS } from "@/lib/leadAttribution";
import { LEAD_ALERT_TO, type LeadAlertMessage } from "@/lib/leadAlert";
import { sellerAddressOk } from "@/lib/sellerLanding";

export const HOME_VALUE_ADDRESS_MAX = 200;
export const HOME_VALUE_PREVIEW_LABEL =
	"Example preview estimate (live data activates once API key is connected)";
export const HOME_VALUE_PRODUCTION_FALLBACK =
	"We received your address — request your free 8+ page custom CMA below";
export const HOME_VALUE_ESTIMATE_NOTE =
	"This is an automated estimate. Local upgrades and lot size shift the real value.";
export const HOME_VALUE_LEAD_NAME = "Home value request";

const ATTR_MAX = 200;
const PAGE_URL_MAX = 500;
const AVM_BAND = 0.07;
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

export type ParsedHomeValueRequest =
	| { ok: false; error: "invalid_body" | "missing_address" | "over_length" }
	| { ok: true; honeypot: true }
	| {
			ok: true;
			honeypot: false;
			address: string;
			attribution: HomeValueAttribution;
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
	return { ok: true, honeypot: false, address, attribution: attributionFromBody(record) };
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
	const mid = Math.round(avm);
	const low = Math.round(mid * (1 - AVM_BAND));
	const high = Math.round(mid * (1 + AVM_BAND));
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

export function homeValueLeadRow(address: string, attribution: HomeValueAttribution): HomeValueLeadRow {
	const journey: Record<string, unknown> = {
		source: "home_value",
		offer: "seller",
		property_address: address,
		notes: `Property for market analysis: ${address}`,
		page_path: "/consultation",
	};
	if (attribution.page_url) journey.page_url = attribution.page_url;
	if (attribution.hf_test) journey.hf_test = "1";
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
	if (input.hfTest) return false;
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
	},
	env: HomeValueEnv = { RESEND_API_KEY: process.env.RESEND_API_KEY },
): { status: "suppressed" | "skipped" | "queued"; message: LeadAlertMessage | null } {
	if (requestIsHfTest(input.attribution, input.requestUrl)) return { status: "suppressed", message: null };
	const message = buildHomeValueAlertMessage(input.address, input.attribution);
	if (!env.RESEND_API_KEY?.trim()) return { status: "skipped", message };
	return { status: "queued", message };
}

export function buildHomeValueAlertMessage(address: string, attribution: HomeValueAttribution): LeadAlertMessage {
	const clipped = clip(address, 200);
	const lines = [
		"Goal: follow up on this seller address.",
		"",
		"Lead type: Seller address",
		`Property: ${clipped}`,
		`Page: ${clip(attribution.page_url || "/consultation?offer=seller", 300)}`,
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
		subject: `Seller address: ${clipped}`,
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

export function propertyRadarStreetInput(address: string): string {
	return address.split(",")[0]?.trim() || address.trim();
}

export function propertyRadarSuggestionCriteria(address: string): { name: string; value: string[] }[] {
	const state = address.match(/\b([A-Z]{2})\b(?:\s+\d{5}(?:-\d{4})?)?\s*$/);
	return [{ name: "State", value: [state ? state[1] : "CA"] }];
}

export type PropertyRadarSuggestion = {
	radarId: string | null;
	criteria: { name: string; value: unknown }[] | null;
	label: string | null;
};

export function parsePropertyRadarSuggestion(payload: unknown, address: string): PropertyRadarSuggestion | null {
	if (!payload || typeof payload !== "object") return null;
	const record = payload as { results?: unknown };
	const results = Array.isArray(payload) ? payload : Array.isArray(record.results) ? record.results : [];
	const city = address.split(",")[1]?.replace(/\b[A-Z]{2}\b/, "").replace(/\b\d{5}(?:-\d{4})?\b/, "").trim().toUpperCase() || "";
	const ranked = results
		.filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
		.map((item) => {
			const radarIds = Array.isArray(item.RadarIDs) ? item.RadarIDs : Array.isArray(item.radarIds) ? item.radarIds : [];
			const singleId = typeof item.RadarID === "string" ? item.RadarID : typeof item.radarId === "string" ? item.radarId : "";
			const radarId = [singleId, ...radarIds].find((id) => typeof id === "string" && /^[A-Za-z0-9]+$/.test(id));
			const criteria = Array.isArray(item.Criteria)
				? item.Criteria.filter((entry): entry is { name: string; value: unknown } => {
						return !!entry && typeof entry === "object" && typeof (entry as { name?: unknown }).name === "string";
					})
				: null;
			const label = typeof item.Label === "string" ? item.Label : null;
			return { radarId: typeof radarId === "string" ? radarId : null, criteria: criteria && criteria.length ? criteria : null, label };
		})
		.filter((item) => item.radarId || item.criteria);
	if (!ranked.length) return null;
	const cityMatch = city ? ranked.find((item) => (item.label || "").toUpperCase().includes(city)) : null;
	return cityMatch || ranked[0];
}

/** SiteAddress is an output field. Search with Address, City, State, and ZIP. */
export function propertyRadarCriteria(address: string): { name: string; value: string[] }[] {
	const criteria: { name: string; value: string[] }[] = [];
	const zip = address.match(/\b(\d{5})(?:-\d{4})?\b/);
	const state = address.match(/\b([A-Z]{2})\b(?:\s+\d{5}(?:-\d{4})?)?\s*$/);
	const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
	const street = parts[0] || address;
	criteria.push({ name: "Address", value: [street] });
	if (parts.length >= 2) {
		const city = parts[1].replace(/\b[A-Z]{2}\b/, "").replace(/\b\d{5}(?:-\d{4})?\b/, "").trim();
		if (city) criteria.push({ name: "City", value: [city] });
	}
	if (state) criteria.push({ name: "State", value: [state[1]] });
	if (zip) criteria.push({ name: "ZipFive", value: [zip[1]] });
	return criteria;
}

export async function fetchPropertyRadarLookup(
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch = fetch,
): Promise<PropertyRadarLookup> {
	const cached = readLookupCache(address);
	if (cached) return cached;
	const empty: PropertyRadarLookup = { estimate: null, specs: null, specsLine: null };
	try {
		const suggestion = await fetchPropertyRadarSuggestion(address, apiKey, fetchImpl);
		const payload = suggestion?.radarId
			? await fetchPropertyRadarJson(propertyRadarPropertyUrl(suggestion.radarId), apiKey, fetchImpl, { method: "GET" })
			: await fetchPropertyRadarJson(PROPERTYRADAR_LOOKUP_URL, apiKey, fetchImpl, {
					method: "POST",
					body: JSON.stringify({
						Criteria: suggestion?.criteria ?? propertyRadarCriteria(address),
					}),
				});
		if (!payload) return empty;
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
		const lookup = { estimate, specs, specsLine: formatPropertySpecs(specs) };
		if (estimate || specs) writeLookupCache(address, lookup);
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
	const street = propertyRadarStreetInput(address);
	const streetName = street.replace(/\b(st|street|ave|avenue|rd|road|dr|drive|ln|lane|way|ct|court|blvd|cir|circle|pl|place)\.?$/i, "").trim();
	const attempts = [
		{
			input: streetName || street,
			criteria: [{ name: "SiteAddress", value: [address] }, ...propertyRadarSuggestionCriteria(address)],
		},
		{ input: street, criteria: propertyRadarSuggestionCriteria(address) },
		{ input: streetName || street, criteria: [] as { name: string; value: string[] }[] },
	];
	for (const attempt of attempts) {
		const suggestion = await requestPropertyRadarSuggestion(attempt.input, attempt.criteria, address, apiKey, fetchImpl);
		if (suggestion) return suggestion;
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
		const payload = (await response.json().catch(() => null)) as unknown;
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
): Promise<HomeValueEstimate | null> {
	const lookup = await fetchPropertyRadarLookup(address, apiKey, fetchImpl);
	return lookup.estimate;
}

export async function resolveHomeValueEstimate(
	address: string,
	env: HomeValueEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<{ provider: HomeValueProvider; estimate: HomeValueEstimate | null; specs: HomeValueSpecs | null; specsLine: string | null }> {
	const provider = selectHomeValueProvider(env);
	if (provider === "propertyradar") {
		const lookup = await fetchPropertyRadarLookup(address, env.PROPERTYRADAR_API_KEY!.trim(), fetchImpl);
		return { provider, ...lookup };
	}
	if (provider === "preview") {
		const specs = previewSampleSpecs();
		return { provider, estimate: previewSampleEstimate(), specs, specsLine: formatPropertySpecs(specs) };
	}
	return { provider, estimate: null, specs: null, specsLine: null };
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
