import { matchedAdHeadline } from "@/lib/adKeyword";

export const PCS_HEADLINE = "PCS moves and military relocation";
export const PCS_PAGE_TITLE = "PCS Move and Military Relocation | HomeFront";
export const PCS_META_DESCRIPTION = "Planning a PCS move or military relocation? Text or call HomeFront for help with timing and homes.";
export const PCS_SMS = "Hi, I'm planning a PCS move and would like help with timing and areas.";
export const PCS_SUBMIT_LABEL = "Send my timing";
export const PCS_CONSENT =
	"By tapping Send, you agree HomeFront Realty Group may text or call you about this move. Msg & data rates may apply. Reply STOP anytime.";
export const PCS_THANKS = "Got it. We'll text you about timing and areas.";

export const PCS_KEYWORD_HEADLINES: Record<string, string> = {
	"military relocation": "Military relocation",
	"pcs move": "PCS moves and military relocation",
	pcs: "PCS moves and military relocation",
};

export function pcsPageHeadline(term?: string | string[] | undefined, kw?: string | string[] | undefined): string {
	return matchedAdHeadline(PCS_KEYWORD_HEADLINES, PCS_HEADLINE, term, kw);
}
