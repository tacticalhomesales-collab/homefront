/** Precompressed 1080px team photo. WebP is the LCP file; JPEG is the fallback. */
export const BUYER_TEAM_PHOTO_WEBP = "/photos/team-four-1080.webp";
export const BUYER_TEAM_PHOTO_JPEG = "/photos/team-four-1080.jpg";
export const BUYER_TEAM_PHOTO_WIDTH = 1080;
export const BUYER_TEAM_PHOTO_HEIGHT = 810;

export const BUYER_ADDRESS_DRAFT = "Hi, I'd like homes that match my area and budget.";
export const BUYER_HEADLINE = "Tell us your area and budget. We'll send homes that match.";
export const BUYER_THANKS = "Got it. We'll send homes that match your area and budget soon.";
export const BUYER_SUBMIT_LABEL = "Send Me Matching Homes";
export const BUYER_CONSENT_LABEL =
	"I agree to receive texts from HomeFront Realty Group about homes. Message and data rates may apply. Reply STOP to opt out.";
export const BUYER_TRUST = "Led by Kienan Wubs: retired Marine and MBA. HomeFront Realty Group.";
export const BUYER_TEXT_LABEL = "Text us";

export const BUYER_AREAS = [
	"Fallbrook",
	"Oceanside",
	"Vista",
	"Temecula",
	"Bonsall",
	"San Marcos",
	"Escondido",
	"Camp Pendleton area",
] as const;

export const BUYER_BUDGETS = ["Under $500K", "$500K–$700K", "$700K–$900K", "$900K–$1.2M", "$1.2M+"] as const;

export function buyerRequestNotes(areas: string[], budget: string): string {
	return `Preferred area: ${areas.join(", ")}; budget: ${budget}`;
}

/** Preselect a chip when the ad names a listed area. */
export function buyerInitialAreas(city: string | string[] | undefined, utmContent: string | string[] | undefined): string[] {
	const content = (Array.isArray(utmContent) ? utmContent[0] : utmContent || "").toLowerCase();
	if (content.includes("camp_pendleton") || content.includes("camp pendleton")) return ["Camp Pendleton area"];
	const place = buyerPlaceName(city);
	const match = BUYER_AREAS.find((area) => area.toLowerCase() === place.toLowerCase() || area.toLowerCase().startsWith(`${place.toLowerCase()} `));
	return match ? [match] : [];
}

const CITY_MAX = 30;

/** Letters, spaces, and hyphens only. Title case. Falls back to North County. */
export function buyerPlaceName(raw: string | string[] | undefined): string {
	const value = Array.isArray(raw) ? raw[0] : raw;
	const cleaned = (value || "")
		.replace(/[^A-Za-z \-]/g, "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, CITY_MAX)
		.trim();
	if (!cleaned) return "North County";
	return cleaned
		.split(/([\s-])/)
		.map((part) => {
			if (part === " " || part === "-") return part;
			const lower = part.toLowerCase();
			return lower.charAt(0).toUpperCase() + lower.slice(1);
		})
		.join("");
}

export function buyerHeadline(place: string): string {
	return `Found a home in ${place}?`;
}
