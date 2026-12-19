import { matchedAdHeadline } from "./adKeyword";

/** Precompressed 1080px team photo. WebP is the LCP file; JPEG is the fallback. */
export const BUYER_TEAM_PHOTO_WEBP = "/photos/team-four-1080.webp";
export const BUYER_TEAM_PHOTO_JPEG = "/photos/team-four-1080.jpg";
export const BUYER_TEAM_PHOTO_WIDTH = 1080;
export const BUYER_TEAM_PHOTO_HEIGHT = 810;

export const BUYER_ADDRESS_DRAFT = "Hi, I'd like homes that match my area and budget.";
export const BUYER_HEADLINE = "Fallbrook, Bonsall and Oceanside homes for sale";
export const BUYER_FALLBROOK_HEADLINE = "Fallbrook homes for sale";
export const BUYER_SUBHEAD = "A HomeFront Realtor texts homes that match your area and budget.";
export const BUYER_BUTTON_NOTE = "Marine Corps veteran-led team of four agents. Rated 5.0 on Google.";
export const BUYER_PAGE_TITLE = "Fallbrook, Bonsall and Oceanside Homes for Sale | HomeFront Realty Group";
export const BUYER_META_DESCRIPTION =
	"Homes for sale in Fallbrook, Bonsall, and Oceanside. A HomeFront Realtor will text matches for your area and budget.";

/** Shown only when utm_term or kw is exactly one of these. The default H1 stays in the HTML otherwise. */
export const BUYER_KEYWORD_HEADLINES: Record<string, string> = {
	"fallbrook homes for sale": "Fallbrook homes for sale",
	"bonsall homes for sale": "Bonsall homes for sale",
	"oceanside homes for sale": "Oceanside homes for sale",
	realtor: "A Realtor for Fallbrook, Bonsall and Oceanside homes for sale",
};
export const BUYER_THANKS = "Got it. We'll send homes that match your area and budget soon.";
export const BUYER_SUBMIT_LABEL = "Send Me Matching Homes";
export const BUYER_SEND_DISCLOSURE =
	"By tapping Send, you agree HomeFront Realty Group may text, call or email you about homes. Msg & data rates may apply. Reply STOP anytime.";
export const BUYER_NAME_FALLBACK = "Website lead";

export function buyerTapConsent(consentedAt: string, consentText = BUYER_SEND_DISCLOSURE): {
	sms_consent: true;
	consent_text: string;
	consented_at: string;
} {
	return {
		sms_consent: true,
		consent_text: consentText,
		consented_at: consentedAt,
	};
}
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

/** Blank names still save. The Leads.NAME column is required, so a generic label is stored. */
export function buyerLeadName(raw: string): string {
	const name = raw.trim();
	return name || BUYER_NAME_FALLBACK;
}

/**
 * Text-us draft. Chosen areas and budget go in the body.
 * Never a person's name, and never "Hi HomeFront".
 */
export function buyerSmsDraft(areas: string[], budget: string): string {
	const places = areas.map((area) => area.trim()).filter(Boolean);
	const areaText = joinBuyerAreas(places);
	const price = budget.trim();
	let draft = BUYER_ADDRESS_DRAFT;
	if (areaText && price) {
		draft = `Hi, I'm looking for homes in ${areaText} (${price}). Can you text me a few options?`;
	} else if (areaText) {
		draft = `Hi, I'm looking for homes in ${areaText}. Can you text me a few options?`;
	} else if (price) {
		draft = `Hi, I'm looking for homes around ${price}. Can you text me a few options?`;
	}
	if (/\b(homefront|kienan|wubs)\b/i.test(draft) || /^hi homefront\b/i.test(draft)) return BUYER_ADDRESS_DRAFT;
	return draft;
}

function joinBuyerAreas(areas: string[]): string {
	if (areas.length === 0) return "";
	if (areas.length === 1) return areas[0];
	if (areas.length === 2) return `${areas[0]} and ${areas[1]}`;
	return `${areas.slice(0, -1).join(", ")}, and ${areas[areas.length - 1]}`;
}

/** True only for an exact area=fallbrook query value, ignoring case and surrounding space. */
export function buyerAreaIsFallbrook(area: string | string[] | undefined): boolean {
	const values = Array.isArray(area) ? area : area == null ? [] : [area];
	return values.some((value) => value.trim().toLowerCase() === "fallbrook");
}

/**
 * Buyer H1. A known utm_term or kw wins. Otherwise Fallbrook ads get the short headline,
 * and every other area value keeps the default. The chosen line is rendered on the server.
 */
export function buyerPageHeadline(
	area: string | string[] | undefined,
	term?: string | string[] | undefined,
	kw?: string | string[] | undefined,
): string {
	const fallback = buyerAreaIsFallbrook(area) ? BUYER_FALLBROOK_HEADLINE : BUYER_HEADLINE;
	return matchedAdHeadline(BUYER_KEYWORD_HEADLINES, fallback, term, kw);
}

/** Preselect a chip when the ad names a listed area, or when area=fallbrook. */
export function buyerInitialAreas(
	city: string | string[] | undefined,
	utmContent: string | string[] | undefined,
	area?: string | string[] | undefined,
): string[] {
	const content = (Array.isArray(utmContent) ? utmContent[0] : utmContent || "").toLowerCase();
	const selected =
		content.includes("camp_pendleton") || content.includes("camp pendleton")
			? ["Camp Pendleton area"]
			: matchListedArea(city);
	if (!buyerAreaIsFallbrook(area) || selected.includes("Fallbrook")) return selected;
	return ["Fallbrook", ...selected];
}

function matchListedArea(city: string | string[] | undefined): string[] {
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
