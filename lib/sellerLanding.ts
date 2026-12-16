import { matchedAdHeadline } from "@/lib/adKeyword";

export const SELLER_HEADLINE = "What is my home worth in North County?";
export const SELLER_SUBHEAD = "Get a free home value report with recent nearby sales from a listing agent.";
export const SELLER_PAGE_TITLE = "What Is My Home Worth in North County? | HomeFront Realty Group";
export const SELLER_META_DESCRIPTION =
	"What is my home worth in North County? Get a free home value report with recent nearby sales, then text or call a listing agent.";

/** Shown only when utm_term or kw is exactly one of these. The default H1 stays in the HTML otherwise. */
export const SELLER_KEYWORD_HEADLINES: Record<string, string> = {
	"home value": "North County home value",
	"what is my house worth": "What is my house worth in North County?",
	"sell my house": "Sell my house in North County",
	"listing agent": "A North County listing agent",
};

export function sellerPageHeadline(term?: string | string[] | undefined, kw?: string | string[] | undefined): string {
	return matchedAdHeadline(SELLER_KEYWORD_HEADLINES, SELLER_HEADLINE, term, kw);
}
