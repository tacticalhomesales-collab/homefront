import { EITHER_CHANNEL_CONSENT } from "@/lib/leadContact";

export const SELL_HEADLINE = "Tell us about your home.";
export const SELL_SUBHEAD = "Send your details and a HomeFront agent will follow up.";
export const SELL_PAGE_TITLE = "Sell with HomeFront | HomeFront Realty Group";
export const SELL_META_DESCRIPTION =
	"Tell HomeFront about the home you want to sell. A local agent will follow up with next steps.";
export const SELL_NAME_LABEL = "Name";
export const SELL_CONTACT_LABEL = "Phone or email";
export const SELL_ADDRESS_LABEL = "Property address";
export const SELL_ADDRESS_PLACEHOLDER = "Street, city";
export const SELL_NOTES_LABEL = "Timeline or notes";
export const SELL_NOTES_PLACEHOLDER = "When you're hoping to sell, or anything we should know";
export const SELL_SUBMIT_LABEL = "Send my details";
export const SELL_CONSENT = EITHER_CHANNEL_CONSENT;
export const SELL_THANKS = "Got it. We'll be in touch soon.";
export const SELL_ESTIMATE_LINK = "Want an instant home estimate first? →";
export const SELL_ESTIMATE_HREF = "/consultation?offer=seller";
export const SELL_NAME_FALLBACK = "Homeowner";

export function sellLeadName(raw: string): string {
	const name = raw.trim();
	return name || SELL_NAME_FALLBACK;
}

export function sellLeadNotes(address: string, notes: string): string {
	const property = address.trim();
	const extra = notes.trim();
	if (property && extra) return `Property: ${property}; notes: ${extra}`;
	if (property) return `Property: ${property}`;
	return extra;
}
