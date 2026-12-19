import { EITHER_CHANNEL_CONSENT } from "@/lib/leadContact";

export const BUYING_HEADLINE = "Buy with a plan. Nationwide.";
export const BUYING_PAGE_TITLE = "Buy with a plan. Nationwide. | HomeFront Realty Group";
export const BUYING_META_DESCRIPTION =
	"Tell HomeFront the city or area you want, and a local agent will follow up with homes that fit.";
export const BUYING_AREA_LABEL = "City or area";
export const BUYING_AREA_PLACEHOLDER = "City or neighborhood";
export const BUYING_AREA_ERROR = "Enter a city or area.";
export const BUYING_CONTACT_LABEL = "Phone or email";
export const BUYING_SUBMIT_LABEL = "Connect with HomeFront";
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
