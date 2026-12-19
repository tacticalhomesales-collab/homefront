/**
 * US visitor city/state from Vercel geolocation headers, or from
 * sanitized ?preview_city=&preview_state= query params for local/preview checks.
 * Missing, local, or non-US visits return null so pages keep their default copy.
 */

export type VisitorLocation = {
	city: string;
	state: string;
};

export type HeaderReader = {
	get(name: string): string | null;
};

export type SearchParamValue = string | string[] | undefined;

const PREVIEW_MAX = 40;
const PLACE_MAX = 40;
const MARKET_REPORT_CITY_NAMES = ["Fallbrook", "Temecula", "Oceanside"] as const;

export function decodeGeoHeader(raw: string | null | undefined): string | null {
	if (typeof raw !== "string") return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;
	let decoded = trimmed;
	try {
		decoded = decodeURIComponent(trimmed);
	} catch {
		decoded = trimmed;
	}
	const cleaned = decoded.replace(/\+/g, " ").trim().replace(/\s+/g, " ");
	return cleaned || null;
}

/** Letters, spaces, and hyphens only. Anything else is stripped. Max 40 characters. */
export function sanitizePreviewPlace(raw: SearchParamValue): string | null {
	const value = Array.isArray(raw) ? raw[0] : raw;
	if (typeof value !== "string") return null;
	const cleaned = value
		.replace(/[^A-Za-z\s-]/g, "")
		.trim()
		.replace(/\s+/g, " ")
		.slice(0, PREVIEW_MAX)
		.trim();
	if (!cleaned || !/[A-Za-z]/.test(cleaned)) return null;
	return cleaned;
}

export function normalizeUsState(raw: string | null | undefined): string | null {
	if (typeof raw !== "string") return null;
	const letters = raw.replace(/[^A-Za-z]/g, "").toUpperCase();
	if (letters.length !== 2) return null;
	return letters;
}

export function titleCasePlace(raw: string): string {
	return raw
		.split(/(\s+|-)/)
		.map((part) => {
			if (part === " " || part === "-" || part === "") return part;
			return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
		})
		.join("");
}

function usableCity(raw: string | null): string | null {
	if (!raw) return null;
	const city = raw.slice(0, PLACE_MAX).trim();
	if (!city || !/[A-Za-z]/.test(city)) return null;
	if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(city)) return null;
	return city;
}

export function formatVisitorPlace(location: VisitorLocation): string {
	return `${location.city}, ${location.state}`;
}

export function isMarketReportCity(city: string): boolean {
	const key = city.trim().toLowerCase();
	return MARKET_REPORT_CITY_NAMES.some((name) => name.toLowerCase() === key);
}

export function visitorLocationFromRequest(input: {
	cityHeader?: string | null;
	regionHeader?: string | null;
	countryHeader?: string | null;
	previewCity?: SearchParamValue;
	previewState?: SearchParamValue;
}): VisitorLocation | null {
	const previewCity = sanitizePreviewPlace(input.previewCity);
	const previewState = normalizeUsState(sanitizePreviewPlace(input.previewState));
	if (previewCity && previewState) {
		return { city: titleCasePlace(previewCity), state: previewState };
	}

	const country = (input.countryHeader || "").trim().toUpperCase();
	if (country !== "US") return null;

	const city = usableCity(decodeGeoHeader(input.cityHeader));
	const state = normalizeUsState(decodeGeoHeader(input.regionHeader));
	if (!city || !state) return null;
	return { city, state };
}

export function visitorLocationFromHeaders(
	headerList: HeaderReader,
	searchParams?: Record<string, SearchParamValue>,
): VisitorLocation | null {
	return visitorLocationFromRequest({
		cityHeader: headerList.get("x-vercel-ip-city"),
		regionHeader: headerList.get("x-vercel-ip-country-region"),
		countryHeader: headerList.get("x-vercel-ip-country"),
		previewCity: searchParams?.preview_city,
		previewState: searchParams?.preview_state,
	});
}

/** Search crawlers keep the default North County copy so local SEO stays intact. */
export function isSearchCrawler(userAgent: string | null | undefined): boolean {
	if (!userAgent) return false;
	return /\b(googlebot|google-inspectiontool|bingbot|slurp|duckduckbot|baiduspider|yandex(?:bot)?|facebookexternalhit|twitterbot|linkedinbot|applebot)\b/i.test(
		userAgent,
	);
}

export function buyingServingBadge(location: VisitorLocation | null): string | null {
	if (!location) return null;
	return `Serving buyers in ${location.city}, ${location.state} & nationwide`;
}

export function sellerLookupNoteFor(location: VisitorLocation | null, fallback: string): string {
	if (!location) return fallback;
	return `Instant estimates for ${location.city}, ${location.state} & nationwide`;
}

