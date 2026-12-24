const STREET_SUFFIXES = new Set([
	"ST", "STREET", "DR", "DRIVE", "AVE", "AVENUE", "RD", "ROAD", "LN", "LANE",
	"CT", "COURT", "CIR", "CIRCLE", "BLVD", "BOULEVARD", "PL", "PLACE", "TER",
	"TERRACE", "TRL", "TRAIL", "PKWY", "PARKWAY", "WAY",
]);

const US_STATES = new Set([
	"AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
	"GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
	"MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
	"NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
	"SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
	"WY",
]);

const US_STATE_NAMES: Record<string, string> = {
	CALIFORNIA: "CA", TEXAS: "TX", OHIO: "OH", ARIZONA: "AZ", NEVADA: "NV",
	OREGON: "OR", WASHINGTON: "WA", FLORIDA: "FL", "NEW YORK": "NY",
};

export type SellerAddressSuggestion = {
	address: string;
	radarId?: string | null;
};

function tokens(raw: string): string[] {
	return raw
		.trim()
		.replace(/,/g, " ")
		.replace(/\s+/g, " ")
		.split(" ")
		.filter(Boolean);
}

export function sellerHouseNumber(raw: string): string | null {
	const match = raw.trim().match(/^(\d+[A-Za-z]?)\b/);
	return match ? match[1].toUpperCase() : null;
}

export function sellerStateFromAddress(raw: string): string | null {
	const parts = tokens(raw);
	if (!parts.length) return null;
	const last = parts[parts.length - 1] || "";
	if (/^\d{5}(?:-\d{4})?$/.test(last) && parts.length >= 2) {
		const maybeState = (parts[parts.length - 2] || "").toUpperCase();
		if (US_STATES.has(maybeState)) return maybeState;
		const maybeName = maybeState;
		if (US_STATE_NAMES[maybeName]) return US_STATE_NAMES[maybeName];
	}
	const code = last.toUpperCase();
	if (US_STATES.has(code)) return code;
	if (US_STATE_NAMES[code]) return US_STATE_NAMES[code];
	if (parts.length >= 2) {
		const two = `${parts[parts.length - 2]} ${last}`.toUpperCase();
		if (US_STATE_NAMES[two]) return US_STATE_NAMES[two];
	}
	return null;
}

export function sellerCityFromAddress(raw: string): string | null {
	const parts = tokens(raw);
	if (parts.length < 3) return null;
	let end = parts.length;
	const last = parts[end - 1] || "";
	if (/^\d{5}(?:-\d{4})?$/.test(last)) end -= 1;
	const state = sellerStateFromAddress(raw);
	if (state && end > 0) {
		const maybe = (parts[end - 1] || "").toUpperCase();
		if (maybe === state || US_STATE_NAMES[maybe] === state) end -= 1;
		else if (end > 1) {
			const two = `${parts[end - 2]} ${parts[end - 1]}`.toUpperCase();
			if (US_STATE_NAMES[two] === state) end -= 2;
		}
	}
	const streetEnd = streetEndIndex(parts);
	const city = parts.slice(streetEnd, end).join(" ").trim();
	return city || null;
}

function streetEndIndex(parts: string[]): number {
	let index = 1;
	while (index < parts.length) {
		const token = (parts[index] || "").replace(/\./g, "").toUpperCase();
		if (STREET_SUFFIXES.has(token)) return index + 1;
		if (US_STATES.has(token) || /^\d{5}/.test(token)) return index;
		index += 1;
	}
	return Math.min(parts.length, 3);
}

function streetName(raw: string): string {
	const parts = tokens(raw);
	const house = sellerHouseNumber(raw);
	const start = house ? 1 : 0;
	const end = streetEndIndex(parts);
	return parts
		.slice(start, end)
		.filter((token) => !STREET_SUFFIXES.has(token.replace(/\./g, "").toUpperCase()))
		.join(" ")
		.toUpperCase();
}

function editDistance(left: string, right: string): number {
	const a = left.toUpperCase();
	const b = right.toUpperCase();
	const rows = a.length + 1;
	const cols = b.length + 1;
	const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
	for (let i = 0; i < rows; i += 1) grid[i][0] = i;
	for (let j = 0; j < cols; j += 1) grid[0][j] = j;
	for (let i = 1; i < rows; i += 1) {
		for (let j = 1; j < cols; j += 1) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			grid[i][j] = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1, grid[i - 1][j - 1] + cost);
		}
	}
	return grid[a.length][b.length];
}

export function sameHouseCityState(typed: string, suggestion: string): boolean {
	const house = sellerHouseNumber(typed);
	const suggestionHouse = sellerHouseNumber(suggestion);
	if (!house || house !== suggestionHouse) return false;
	const typedState = sellerStateFromAddress(typed);
	const suggestionState = sellerStateFromAddress(suggestion);
	if (typedState && suggestionState && typedState !== suggestionState) return false;
	const typedCity = sellerCityFromAddress(typed);
	const suggestionCity = sellerCityFromAddress(suggestion);
	if (typedCity && suggestionCity && typedCity.toUpperCase() !== suggestionCity.toUpperCase()) return false;
	return Boolean(typedCity || typedState);
}

export function streetSpellingExact(typed: string, suggestion: string): boolean {
	return streetName(typed) === streetName(suggestion);
}

export function closeStreetSpelling(typed: string, suggestion: string): boolean {
	const left = streetName(typed);
	const right = streetName(suggestion);
	if (!left || !right) return false;
	if (left === right) return false;
	const distance = editDistance(left, right);
	return distance > 0 && distance <= 2;
}

export function pickSameHouseCityState(
	typed: string,
	suggestions: SellerAddressSuggestion[],
): SellerAddressSuggestion | null {
	return suggestions.find((item) => item.address && sameHouseCityState(typed, item.address)) || null;
}

export function didYouMeanSuggestion(
	typed: string,
	suggestions: SellerAddressSuggestion[],
): SellerAddressSuggestion | null {
	const match = pickSameHouseCityState(typed, suggestions);
	if (!match) return null;
	if (streetSpellingExact(typed, match.address)) return null;
	return match;
}
