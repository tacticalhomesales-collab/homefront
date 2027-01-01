import { tapConsentRecord, tcpaClickToAgreeText } from "@/lib/tcpaDisclosure";

/** Precompressed 1080px team photo. WebP is the LCP file; JPEG is the fallback. */
export const BUYER_TEAM_PHOTO_WEBP = "/photos/team-four-1080.webp";
export const BUYER_TEAM_PHOTO_JPEG = "/photos/team-four-1080.jpg";
export const BUYER_TEAM_PHOTO_WIDTH = 1080;
export const BUYER_TEAM_PHOTO_HEIGHT = 810;

export const BUYER_ADDRESS_DRAFT = "Hi, I'd like homes that match my area and budget.";
export const BUYER_HEADLINE = "Buying a Home Made Simple.";
export const BUYER_HERO_LINE_ONE = "Buying a Home";
export const BUYER_HERO_LINE_TWO = "Made Simple.";
export const BUYER_PAGE_TITLE = "Buying a Home Made Simple | HomeFront Realty Group";
export const BUYER_META_DESCRIPTION = "Text or call HomeFront to talk through buying your next home.";
export const BUYER_THANKS = "Got it. We'll be in touch soon.";
export const BUYER_SUBMIT_LABEL = "Connect with HomeFront";
export const BUYER_CONTACT_LABEL = "Phone or email";
export const BUYER_TOWN_PROMPT = "Which town are you looking in?";
export const BUYER_TOWNS = [
	"Fallbrook",
	"Bonsall",
	"Temecula",
	"Oceanside",
	"Vista",
	"Carlsbad",
	"San Marcos",
	"Other",
] as const;
export const BUYER_BENEFIT_LINE =
	"Pick a town and share how to reach you. A HomeFront agent will follow up about homes that fit.";
export const BUYER_FIRST_NAME_LABEL = "First name";
export const BUYER_MOBILE_OR_EMAIL_LABEL = "Mobile or email";
export const BUYER_TOWN_CONSENT =
	"By tapping, you agree HomeFront Realty Group / Stemmerman Realty Group may call or text you at this number about your home, including by automated means. Consent isn't a condition of any purchase. Msg & data rates may apply. Reply STOP to opt out.";
export const BUYER_BROKER_LINE = "HomeFront Realty Group · Stemmerman Realty Group";

export function buyerTownSubmitLabel(town: string): string {
	const place = town.trim() || "your area";
	return `Send me homes in ${place}`;
}

export function isBuyerTown(value: string): value is (typeof BUYER_TOWNS)[number] {
	return (BUYER_TOWNS as readonly string[]).includes(value);
}
export const BUYER_CHECK_LINES = [
	"Tell us how to reach you",
	"We find homes that fit",
	"Talk with our team by call or text",
] as const;
export const BUYER_WHAT_YOU_GET = "Here's what you'll get";
export const BUYER_WHAT_YOU_GET_POINTS = [
	"A conversation about the homes that fit you",
	"Clear next steps for touring and making an offer",
	"Help from HomeFront Realty Group and access to our resources",
] as const;
export const BUYER_TALK_PROMPT = "Prefer to talk with our team directly?";
export const BUYER_CALL_NOW = "Call us";
export const BUYER_SEND_DISCLOSURE = tcpaClickToAgreeText(BUYER_SUBMIT_LABEL);
export const BUYER_NAME_FALLBACK = "Website lead";

export function buyerTapConsent(consentedAt: string, consentText = BUYER_SEND_DISCLOSURE): {
	sms_consent: true;
	consent_text: string;
	consented_at: string;
	disclosure_version: string;
} {
	return tapConsentRecord(consentedAt, consentText);
}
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

/** Buyer ad H1 stays nationwide. Area and keyword params do not change the line. */
export function buyerPageHeadline(
	area?: string | string[] | undefined,
	term?: string | string[] | undefined,
	kw?: string | string[] | undefined,
): string {
	void area;
	void term;
	void kw;
	return BUYER_HEADLINE;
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
