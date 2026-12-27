import { tapConsentRecord, tcpaClickToAgreeText } from "@/lib/tcpaDisclosure";

export const SELLING_HEADLINE = "Selling Your Home Made Simple.";
export const SELLING_HERO_LINE_ONE = "Selling Your Home";
export const SELLING_HERO_LINE_TWO = "Made Simple.";
export const SELLING_PAGE_TITLE = "Selling Your Home Made Simple | HomeFront Realty Group";
export const SELLING_META_DESCRIPTION =
	"Tell HomeFront how to reach you. Our team follows up by call or text about selling your home.";
export const SELLING_WHAT_YOU_GET = "Here's what you'll get";
export const SELLING_WHAT_YOU_GET_POINTS = [
	"A local look at what your home could sell for",
	"A selling plan from our team",
	"Help from HomeFront Realty Group and access to our resources",
] as const;
export const SELLING_CONTACT_LABEL = "Phone or email";
export const SELLING_SUBMIT_LABEL = "Talk to our team";
export const SELLING_SEND_DISCLOSURE = tcpaClickToAgreeText(SELLING_SUBMIT_LABEL);
export const SELLING_THANKS = "Got it. We'll be in touch soon.";
export const SELLING_NAME_FALLBACK = "Homeowner";

const CLICK_KEYS = new Set(["gclid", "gbraid", "wbraid", "gad_source", "gad_campaignid", "hf_test"]);

/** Keep utm_* and click ids when the homepage Sell button opens /selling. */
export function sellingPageHref(search: string): string {
	const raw = search.startsWith("?") ? search.slice(1) : search;
	const incoming = new URLSearchParams(raw);
	const next = new URLSearchParams();
	for (const [key, value] of incoming) {
		if (!value || key === "offer") continue;
		if (!key.startsWith("utm_") && !CLICK_KEYS.has(key)) continue;
		next.append(key, value.slice(0, 200));
	}
	const query = next.toString();
	return query ? `/selling?${query}` : "/selling";
}

export function sellingLeadName(raw: string): string {
	const name = raw.trim();
	return name || SELLING_NAME_FALLBACK;
}

export function sellingTapConsent(consentedAt: string) {
	return tapConsentRecord(consentedAt, SELLING_SEND_DISCLOSURE);
}
