import { EITHER_CHANNEL_CONSENT } from "@/lib/leadContact";

export const LOCAL_LISTINGS_FALLBACK_CITY = "Fallbrook";
export const LOCAL_LISTINGS_FALLBACK_STATE = "CA";
export const LOCAL_LISTINGS_LIMIT = 12;
export const LOCAL_LISTINGS_REVALIDATE_SECONDS = 259200;
export const LOCAL_LISTINGS_CACHE_KEY = "local-listings-v1";

export const LOCAL_LISTINGS_CHANGE_CITY = "Change city ▾";
export const LOCAL_LISTINGS_SWIPE = "Swipe →";
export const LOCAL_LISTINGS_CTA = "Get photos & tour times →";
export const LOCAL_LISTINGS_NOTE =
	"Listing details subject to change. Kienan Wubs, DRE #02044387, Stemmerman Realty Group.";
export const LOCAL_LISTINGS_CONTACT_LABEL = "Phone or email";
export const LOCAL_LISTINGS_SUBMIT = "Send";
export const LOCAL_LISTINGS_THANKS = "Got it. We'll be in touch soon.";
export const LOCAL_LISTINGS_CONSENT = EITHER_CHANNEL_CONSENT;
export const LOCAL_LISTINGS_NAME_FALLBACK = "Website lead";

export const PROPERTYRADAR_LISTINGS_URL =
	"https://api.propertyradar.com/v1/properties?Purchase=1&Limit=12&Fields=RadarID,Address,City,State,ZipFive,ListingPrice,Beds,Baths,SqFt,DaysOnMarket,PType";

const CITY_MAX = 60;
const PRIVATE_LISTING_KEY =
	/owner|phone|email|person|taxpayer|mailaddress|firstname|lastname|loan|lien|rate|equity|mortgage|lender/i;

const US_STATES = new Set([
	"AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
	"GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
	"MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
	"NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
	"SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
	"WY",
]);

const CITY_FIXES: Record<string, string> = {
	falbrook: "Fallbrook",
	fallbrook: "Fallbrook",
};

export type LocalListingsPlace = {
	city: string;
	state: string;
	source: "query" | "ip" | "fallback";
};

export type PublicListing = {
	radarId: string | null;
	address: string;
	city: string;
	state: string;
	zip: string | null;
	price: number | null;
	beds: number | null;
	baths: number | null;
	sqft: number | null;
	daysOnMarket: number | null;
	propertyType: string | null;
};

export type LocalListingsPayload = {
	ok: true;
	city: string;
	state: string;
	source: LocalListingsPlace["source"];
	listings: PublicListing[];
};

export function listingsNearHeading(city: string, state: string): string {
	return `Listings near ${city}, ${state}`;
}

export function requestListingsPrompt(city: string): string {
	return `Request active listings in ${city}`;
}

export function listingInquiryPrompt(address: string): string {
	return `Ask about ${address} — get full MLS photos, disclosures, and tour times`;
}

export function customMarketReportHeading(city: string, state: string): string {
	return `Visiting from ${city}, ${state}? Get a Custom ${city} Market Report`;
}

export function decodeGeoHeader(value: string | null | undefined): string {
	if (!value) return "";
	const trimmed = value.trim();
	if (!trimmed) return "";
	try {
		return decodeURIComponent(trimmed.replace(/\+/g, " ")).trim();
	} catch {
		return trimmed;
	}
}

export function normalizeState(value: string | null | undefined): string | null {
	const state = (value || "").trim().toUpperCase();
	return US_STATES.has(state) ? state : null;
}

export function titleCaseCity(value: string): string {
	return value
		.trim()
		.replace(/\s+/g, " ")
		.split(" ")
		.map((part) => {
			if (!part) return part;
			const lower = part.toLowerCase();
			if (CITY_FIXES[lower]) return CITY_FIXES[lower];
			return lower.charAt(0).toUpperCase() + lower.slice(1);
		})
		.join(" ");
}

export function normalizeCity(value: string | null | undefined): string | null {
	const decoded = decodeGeoHeader(value);
	if (!decoded || decoded.length > CITY_MAX) return null;
	if (!/^[A-Za-z][A-Za-z .'-]*$/.test(decoded)) return null;
	const city = titleCaseCity(decoded);
	return city || null;
}

export function localListingsCacheKey(city: string, state: string): string {
	return `${city.trim().toLowerCase()}|${state.trim().toUpperCase()}`;
}

export function resolveLocalListingsPlace(input: {
	queryCity?: string | null;
	queryState?: string | null;
	ipCity?: string | null;
	ipState?: string | null;
	fallback?: boolean;
}): LocalListingsPlace | null {
	const queryCity = normalizeCity(input.queryCity);
	const queryState = normalizeState(input.queryState);
	if (queryCity && queryState) return { city: queryCity, state: queryState, source: "query" };
	if (queryCity && !queryState) {
		return { city: queryCity, state: LOCAL_LISTINGS_FALLBACK_STATE, source: "query" };
	}

	const ipCity = normalizeCity(input.ipCity);
	const ipState = normalizeState(input.ipState);
	if (ipCity && ipState) return { city: ipCity, state: ipState, source: "ip" };
	if (ipCity && !ipState) return { city: ipCity, state: LOCAL_LISTINGS_FALLBACK_STATE, source: "ip" };

	if (input.fallback === false) return null;
	return {
		city: LOCAL_LISTINGS_FALLBACK_CITY,
		state: LOCAL_LISTINGS_FALLBACK_STATE,
		source: "fallback",
	};
}

export function propertyRadarListingsCriteria(city: string, state: string): { name: string; value: unknown[] }[] {
	return [
		{ name: "City", value: [city] },
		{ name: "State", value: [state] },
		{ name: "isListedForSale", value: [1] },
	];
}

function asRecord(value: unknown): Record<string, unknown> | null {
	return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function textValue(value: unknown): string | null {
	if (typeof value === "number" && Number.isFinite(value)) return String(value);
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	return trimmed || null;
}

function numberValue(value: unknown): number | null {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value !== "string") return null;
	const cleaned = value.replace(/[$,\s]/g, "");
	if (!cleaned) return null;
	const parsed = Number(cleaned);
	return Number.isFinite(parsed) ? parsed : null;
}

function positiveNumber(value: unknown): number | null {
	const parsed = numberValue(value);
	return parsed != null && parsed > 0 ? parsed : null;
}

function listingPrice(value: unknown): number | null {
	const parsed = numberValue(value);
	if (parsed == null || parsed < 10000 || parsed > 100_000_000) return null;
	return Math.round(parsed);
}

export function formatListingPrice(price: number | null): string {
	if (price == null) return "Price on request";
	return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
}

export function formatListingSpecs(listing: Pick<PublicListing, "beds" | "baths" | "sqft" | "daysOnMarket">): string {
	const parts: string[] = [];
	if (listing.beds != null) parts.push(`${listing.beds} bd`);
	if (listing.baths != null) parts.push(`${listing.baths} ba`);
	if (listing.sqft != null) parts.push(`${Math.round(listing.sqft).toLocaleString("en-US")} sq ft`);
	if (listing.daysOnMarket != null) parts.push(`${Math.round(listing.daysOnMarket)} days on market`);
	return parts.join(" · ");
}

export function publicListingKeys(record: Record<string, unknown>): string[] {
	return Object.keys(record).filter((key) => !PRIVATE_LISTING_KEY.test(key));
}

export function sanitizePublicListing(raw: unknown, fallbackCity: string, fallbackState: string): PublicListing | null {
	const record = asRecord(raw);
	if (!record) return null;
	const address = textValue(record.Address ?? record.address);
	if (!address) return null;
	const city = normalizeCity(textValue(record.City ?? record.city)) || fallbackCity;
	const state = normalizeState(textValue(record.State ?? record.state)) || fallbackState;
	const zipRaw = textValue(record.ZipFive ?? record.zipFive ?? record.zip);
	const zip = zipRaw && /^\d{5}$/.test(zipRaw) ? zipRaw : null;
	const radarId = textValue(record.RadarID ?? record.radarId);
	const propertyType = textValue(record.PType ?? record.pType ?? record.propertyType);
	return {
		radarId: radarId && /^[A-Za-z0-9]{4,20}$/.test(radarId) ? radarId : null,
		address,
		city,
		state,
		zip,
		price: listingPrice(record.ListingPrice ?? record.listingPrice),
		beds: positiveNumber(record.Beds ?? record.beds),
		baths: positiveNumber(record.Baths ?? record.baths),
		sqft: positiveNumber(record.SqFt ?? record.sqFt ?? record.sqft),
		daysOnMarket: (() => {
			const days = numberValue(record.DaysOnMarket ?? record.daysOnMarket);
			return days != null && days >= 0 ? Math.round(days) : null;
		})(),
		propertyType,
	};
}

export function parsePropertyRadarListings(payload: unknown, city: string, state: string): PublicListing[] {
	const record = asRecord(payload);
	const rows = record && Array.isArray(record.results) ? record.results : Array.isArray(payload) ? payload : [];
	const listings: PublicListing[] = [];
	for (const row of rows) {
		const listing = sanitizePublicListing(row, city, state);
		if (listing) listings.push(listing);
		if (listings.length >= LOCAL_LISTINGS_LIMIT) break;
	}
	return listings;
}

export function publicListingsJson(listings: PublicListing[]): string {
	return JSON.stringify(listings);
}

export async function fetchLocalListings(input: {
	city: string;
	state: string;
	apiKey?: string | null;
	fetchImpl?: typeof fetch;
}): Promise<PublicListing[]> {
	const apiKey = input.apiKey?.trim();
	if (!apiKey) return [];
	const fetchImpl = input.fetchImpl ?? fetch;
	try {
		const response = await fetchImpl(PROPERTYRADAR_LISTINGS_URL, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify({ Criteria: propertyRadarListingsCriteria(input.city, input.state) }),
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) {
			const detail = await response.text().catch(() => "");
			console.error(`[local-listings] propertyradar status=${response.status} ${detail.replace(/\s+/g, " ").slice(0, 180)}`);
			throw new Error("propertyradar_status");
		}
		const payload = (await response.json().catch(() => null)) as unknown;
		return parsePropertyRadarListings(payload, input.city, input.state);
	} catch (error) {
		if (error instanceof Error && error.message === "propertyradar_status") throw error;
		console.error("[local-listings] propertyradar failed", error instanceof Error ? error.name : "Error");
		throw error instanceof Error ? error : new Error("propertyradar_failed");
	}
}

export function localListingsLeadName(raw: string): string {
	const name = raw.trim();
	return name || LOCAL_LISTINGS_NAME_FALLBACK;
}
