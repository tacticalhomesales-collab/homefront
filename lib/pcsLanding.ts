import { matchedAdHeadline } from "@/lib/adKeyword";

export const PCS_HEADLINE = "PCS moves and military relocation";
export const PCS_PAGE_TITLE = "PCS Move and Military Relocation | HomeFront";
export const PCS_META_DESCRIPTION = "Planning a PCS move or military relocation? Text or call HomeFront for help with timing and homes.";
export const PCS_SMS = "Hi, I'm planning a PCS move and would like help with timing and areas.";
export const PCS_SUBMIT_LABEL = "Send my PCS info";
export const PCS_CONSENT =
	"By checking this box, you agree HomeFront Realty Group may text, call, or email you about this move. Msg & data rates may apply. Reply STOP anytime.";
export const PCS_THANKS = "Got it. We'll follow up about your PCS move.";
export const PCS_ARRIVAL_PLACEHOLDER = "e.g. June 2027";
export const PCS_LOCATION_PLACEHOLDER = "Base, city, or area";

export const PCS_KEYWORD_HEADLINES: Record<string, string> = {
	"military relocation": "Military relocation",
	"pcs move": "PCS moves and military relocation",
	pcs: "PCS moves and military relocation",
};

export type PcsIntent = "buy" | "rent";

export function pcsPageHeadline(term?: string | string[] | undefined, kw?: string | string[] | undefined): string {
	return matchedAdHeadline(PCS_KEYWORD_HEADLINES, PCS_HEADLINE, term, kw);
}

/** Stored on the existing journey JSON so the lead record and alert include every PCS detail. */
export function pcsLeadNotes(arrival: string, location: string, intent: PcsIntent): string {
	return `PCS move; arrival: ${arrival.trim()}; location: ${location.trim()}; looking to: ${intent}`;
}
