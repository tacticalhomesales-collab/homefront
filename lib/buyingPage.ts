import { EITHER_CHANNEL_CONSENT } from "@/lib/leadContact";

export const BUYING_HEADLINE = "Tell us what you're looking for.";
export const BUYING_SUBHEAD = "We send off-market and MLS matches that fit, straight to you.";
export const BUYING_PAGE_TITLE = "Tell us what you're looking for | HomeFront Realty Group";
export const BUYING_META_DESCRIPTION =
	"Tell HomeFront the city, area, and price range you want. We send matching homes directly.";
export const BUYING_AREA_LABEL = "City or area";
export const BUYING_AREA_PLACEHOLDER = "City or neighborhood";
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
