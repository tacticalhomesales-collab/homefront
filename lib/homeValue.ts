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

export type HomeValueEstimate = {
	low: number;
	high: number;
	mid: number;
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
	if (!payload || typeof payload !== "object") return null;
	const record = payload as Record<string, unknown>;
	const results = Array.isArray(record.results) ? record.results : Array.isArray(payload) ? payload : null;
	const first = results && results[0] && typeof results[0] === "object" ? (results[0] as Record<string, unknown>) : record;
	return moneyValue(first.AVM ?? first.avm);
}

export function homeValueResponse(input: {
	address: string;
	provider: HomeValueProvider;
	estimate: HomeValueEstimate | null;
}): HomeValueResponse {
	if (input.estimate) {
		return {
			ok: true,
			address: input.address,
			estimate: input.estimate,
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
	if (input.hfDemo === "1") return input.hfTest;
	if (input.vercelEnv === "production") return true;
	return input.hfTest;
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

export async function fetchPropertyRadarEstimate(
	address: string,
	apiKey: string,
	fetchImpl: typeof fetch = fetch,
): Promise<HomeValueEstimate | null> {
	const url = "https://api.propertyradar.com/v1/properties?Purchase=0&Limit=1&Fields=Overview";
	try {
		const response = await fetchImpl(url, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({
				Criteria: propertyRadarCriteria(address),
			}),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			const detail = await response.text().catch(() => "");
			const message = detail.replace(/\s+/g, " ").slice(0, 180);
			console.error(`[home-value] propertyradar status=${response.status} ${message}`);
			return null;
		}
		const payload = (await response.json().catch(() => null)) as unknown;
		const avm = parsePropertyRadarAvm(payload);
		if (avm == null) {
			const record = payload && typeof payload === "object" ? (payload as { results?: unknown; totalResultCount?: unknown }) : null;
			const count = record && Array.isArray(record.results) ? record.results.length : 0;
			const total = typeof record?.totalResultCount === "number" ? record.totalResultCount : "unknown";
			console.error(`[home-value] propertyradar no_avm results=${count} total=${total}`);
			return null;
		}
		return rangeFromAvm(avm);
	} catch (error) {
		console.error("[home-value] propertyradar failed", error instanceof Error ? error.name : "Error");
		return null;
	}
}

export async function resolveHomeValueEstimate(
	address: string,
	env: HomeValueEnv,
	fetchImpl: typeof fetch = fetch,
): Promise<{ provider: HomeValueProvider; estimate: HomeValueEstimate | null }> {
	const provider = selectHomeValueProvider(env);
	if (provider === "propertyradar") {
		const estimate = await fetchPropertyRadarEstimate(address, env.PROPERTYRADAR_API_KEY!.trim(), fetchImpl);
		return { provider, estimate };
	}
	if (provider === "preview") return { provider, estimate: previewSampleEstimate() };
	return { provider, estimate: null };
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
