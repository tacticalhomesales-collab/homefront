import { EITHER_CHANNEL_CONSENT } from "@/lib/leadContact";

export const BUYING_HEADLINE = "Buying a Home Made Simple.";
export const BUYING_HERO_LINE_ONE = "Buying a Home";
export const BUYING_HERO_LINE_TWO = "Made Simple.";
export const BUYING_SUBHEAD = "We send off-market and MLS matches that fit, straight to you.";
export const BUYING_PAGE_TITLE = "Buying a Home Made Simple | HomeFront Realty Group";
export const BUYING_META_DESCRIPTION =
	"Tell HomeFront the city, area, and price range you want. We send matching homes directly.";
export const BUYING_AREA_LABEL = "Where do you want to live?";
export const BUYING_AREA_PLACEHOLDER = "City or neighborhood";
export const BUYING_CHECK_LINES = [
	"Share the city or area you want",
	"We look for homes that fit",
	"Talk with our team by call or text",
] as const;
export const BUYING_WHAT_YOU_GET = "Here's what you'll get";
export const BUYING_WHAT_YOU_GET_POINTS = [
	"Matches for the city, area, and price range you share",
	"Off-market and MLS homes that fit what you asked for",
	"Help from Stemmerman Realty Group and the HomeFront team",
] as const;
export const BUYING_TALK_PROMPT = "Prefer to talk with our team directly?";
export const BUYING_TEXT_NOW = "Text us";
export const BUYING_CALL_NOW = "Call us";
export const BUYING_AREA_ERROR = "Enter a city or area.";
export const BUYING_LOOKING_LABEL = "Price range / what you're looking for";
export const BUYING_LOOKING_PLACEHOLDER = "Price range, beds, or must-haves";
export const BUYING_CONTACT_LABEL = "Phone or email";
export const BUYING_SUBMIT_LABEL = "Send my search";
export const BUYING_CONSENT = EITHER_CHANNEL_CONSENT;
export const BUYING_THANKS = "Got it. We'll be in touch soon.";
export const BUYING_NAME_FALLBACK = "Website lead";

export function buyingLeadName(raw: string): string {
	const name = raw.trim();
	return name || BUYING_NAME_FALLBACK;
}

export function buyingAreaOk(raw: string): boolean {
	return raw.trim().length >= 2;
}

export function buyingLeadNotes(area: string, looking: string): string {
	const place = area.trim();
	const want = looking.trim();
	if (place && want) return `Preferred area: ${place}; budget: ${want}`;
	if (place) return `Preferred area: ${place}`;
	return want;
}
