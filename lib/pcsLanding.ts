import { matchedAdHeadline } from "@/lib/adKeyword";

export const PCS_HEADLINE = "PCS moves and military relocation in North County";
export const PCS_SUBHEAD = "Timing and homes in Fallbrook, Bonsall, and Oceanside, near Camp Pendleton.";
export const PCS_PAGE_TITLE = "PCS Move and Military Relocation in North County | HomeFront";
export const PCS_META_DESCRIPTION =
	"Planning a PCS move or military relocation near Camp Pendleton? HomeFront helps with timing and homes in Fallbrook, Bonsall, and Oceanside.";
export const PCS_SMS = "Hi, I'm planning a PCS move and would like help with timing and areas.";
export const PCS_SUBMIT_LABEL = "Send my timing";
export const PCS_CONSENT =
	"By tapping Send, you agree HomeFront Realty Group may text or call you about this move. Msg & data rates may apply. Reply STOP anytime.";
export const PCS_THANKS = "Got it. We'll text you about timing and areas.";

export const PCS_KEYWORD_HEADLINES: Record<string, string> = {
	"military relocation": "Military relocation in North County",
	"pcs move": "PCS move in North County",
	pcs: "PCS move in North County",
};

export function pcsPageHeadline(term?: string | string[] | undefined, kw?: string | string[] | undefined): string {
	return matchedAdHeadline(PCS_KEYWORD_HEADLINES, PCS_HEADLINE, term, kw);
}
