/** Precompressed 1080px team photo. WebP is the LCP file; JPEG is the fallback. */
export const BUYER_TEAM_PHOTO_WEBP = "/photos/team-four-1080.webp";
export const BUYER_TEAM_PHOTO_JPEG = "/photos/team-four-1080.jpg";
export const BUYER_TEAM_PHOTO_WIDTH = 1080;
export const BUYER_TEAM_PHOTO_HEIGHT = 810;

export const BUYER_ADDRESS_DRAFT = "Hi, I found a home I'd like to see.";
export const BUYER_ASK = "Send us the address and we'll show you the home.";
export const BUYER_TRUST = "Led by Kienan Wubs: retired Marine, MBA, licensed general contractor. HomeFront Realty Group.";
export const BUYER_TEXT_LABEL = "Text us to see it";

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
