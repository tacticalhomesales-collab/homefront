const STREET_SUFFIXES = new Set([
	"ST", "STREET", "DR", "DRIVE", "AVE", "AVENUE", "RD", "ROAD", "LN", "LANE",
	"CT", "COURT", "CIR", "CIRCLE", "BLVD", "BOULEVARD", "PL", "PLACE", "TER",
	"TERRACE", "TRL", "TRAIL", "PKWY", "PARKWAY", "WAY",
]);

const STREET_SUFFIX_CANON: Record<string, string> = {
	STREET: "ST",
	DRIVE: "DR",
	AVENUE: "AVE",
	ROAD: "RD",
	LANE: "LN",
	COURT: "CT",
	CIRCLE: "CIR",
	BOULEVARD: "BLVD",
	PLACE: "PL",
	TERRACE: "TER",
	TRAIL: "TRL",
	PARKWAY: "PKWY",
};

const UNIT_WORDS = new Set(["APT", "APARTMENT", "UNIT", "STE", "SUITE", "#"]);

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
		.replace(/\b(?:united states of america|united states|u\.s\.a\.|u\.s\.|usa)\b/gi, " ")
		.replace(/[.,#]/g, " ")
		.replace(/\s+/g, " ")
		.split(" ")
		.filter(Boolean)
		.filter((token, index, parts) => !(token.toUpperCase() === "US" && index === parts.length - 1));
}

function canonToken(token: string): string {
	const upper = token.replace(/\./g, "").toUpperCase();
	return STREET_SUFFIX_CANON[upper] || upper;
}

export function normalizeSellerAddressFormat(raw: string): string {
	const parts = tokens(raw).map(canonToken);
	const cleaned: string[] = [];
	for (let index = 0; index < parts.length; index += 1) {
		const token = parts[index] || "";
		if (/^\d{5}(?:-\d{4})?$/.test(token)) continue;
		if (UNIT_WORDS.has(token)) {
			cleaned.push("UNIT");
			continue;
		}
		cleaned.push(token);
	}
	return cleaned.join(" ");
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
		const token = canonToken(parts[index] || "");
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
		.map(canonToken)
		.filter((token) => !STREET_SUFFIXES.has(token) && !UNIT_WORDS.has(token) && token !== "UNIT")
		.join(" ");
}

export function sellerAddressFormattingOnly(typed: string, suggestion: string): boolean {
	if (!sameHouseCityState(typed, suggestion) && !sameHouseCityState(normalizeSellerAddressFormat(typed), normalizeSellerAddressFormat(suggestion))) {
		const typedHouse = sellerHouseNumber(typed);
		const suggestionHouse = sellerHouseNumber(suggestion);
		if (!typedHouse || typedHouse !== suggestionHouse) return false;
	}
	return streetSpellingExact(typed, suggestion);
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
	return streetName(normalizeSellerAddressFormat(typed)) === streetName(normalizeSellerAddressFormat(suggestion));
}

export function isBrowserAddressAutofill(input: {
	previous: string;
	next: string;
	inputType?: string | null;
	animationName?: string | null;
}): boolean {
	if (input.animationName === "hf-on-autofill") return true;
	const next = input.next;
	const previous = input.previous;
	if (!next || next === previous) return false;
	const jump = Math.abs(next.length - previous.length);
	const inputType = input.inputType ?? "";
	if (inputType === "insertReplacementText") return true;
	if (!inputType && jump >= 6) return true;
	return jump >= 6;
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
