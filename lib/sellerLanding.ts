import { matchedAdHeadline } from "@/lib/adKeyword";
import { tcpaClickToAgreeText } from "@/lib/tcpaDisclosure";

export const SELLER_HEADLINE = "What is my home worth?";
export const SELLER_HERO_LINE_ONE = "Instant Home";
export const SELLER_HERO_LINE_TWO = "Estimate.";
export const SELLER_ADDRESS_LABEL = "PROPERTY ADDRESS";
export const SELLER_LOOKUP_NOTE = "Nationwide data · Takes 5 seconds";
export const SELLER_OFFER_LINE = "8+ page market analysis, delivered within 24 hours";
export const SELLER_CONSULT_LINE = "Optional consultation after your report";
export const SELLER_CHECK_LINES = [
	"8+ page market analysis",
	"Delivered within 24 hours",
	"Optional consultation after your report",
] as const;
export const SELLER_ADDRESS_CONTINUE = "Continue";
export const SELLER_VALUE_HEADLINE = "We'll text your home value";
export const SELLER_VALUE_SUBHEAD =
	"Enter your first name and mobile number. We'll text the value, and a HomeFront agent may follow up.";
export const SELLER_VALUE_BUTTON = "Text me my home value";
export const SELLER_FIRST_NAME_LABEL = "First name";
export const SELLER_MOBILE_LABEL = "Mobile phone";
export const SELLER_EMAIL_OPTIONAL_LABEL = "Email (optional)";
export const SELLER_FIRST_NAME_ERROR = "Enter your first name.";
export const SELLER_MOBILE_ERROR = "Enter a US mobile number including the area code.";
export const SELLER_BROKER_LINE = "HomeFront Realty Group · Stemmerman Realty Group";
export const SELLER_VALUE_CONSENT =
	"By tapping, you agree HomeFront Realty Group / Stemmerman Realty Group may call or text you at this number about your home, including by automated means. Consent isn't a condition of any purchase. Msg & data rates may apply. Reply STOP to opt out.";
export const SELLER_TALK_PROMPT = "Prefer to talk with our team directly?";
export const SELLER_PAGE_TITLE = "What Is My Home Worth? | HomeFront Realty Group";
export const SELLER_META_DESCRIPTION =
	"What is my home worth? Enter the address, then your name and mobile, and we text the estimate. A HomeFront agent may follow up.";
export const SELLER_SUBMIT_LABEL = "Send My Report →";
export const SELLER_CONSENT = tcpaClickToAgreeText(SELLER_SUBMIT_LABEL);
export const SELLER_FULL_TERMS_ID = "seller-full-terms";
export const SELLER_CONSENT_SHORT = `By tapping ${SELLER_SUBMIT_LABEL}, you agree HomeFront Realty Group may call or text you about your report.`;
export const SELLER_FULL_TERMS_LINK = "Full terms below";
export const SELLER_REPORT_HEADING = "Where should we send your full report?";
export const SELLER_SEND_TO_LABEL = "Where should we send your report?";
export const SELLER_SEND_TO_PLACEHOLDER = "Phone or email";
export const SELLER_EMAIL_LABEL = "Email";
export const SELLER_PHONE_LABEL = "Phone (optional, if you'd like a text)";
export const SELLER_EMAIL_REQUIRED = "Enter your email so we can send your report.";
export const SELLER_SEND_TO_CONFIRM = "We'll send your report to";
export const SELLER_THANKS = "Thank you — we received your request";
export const SELLER_THANKS_BODY =
	"We'll text your home value to the mobile number you entered. A HomeFront agent may follow up.";
export const SELLER_NEXT_LABEL = "WHAT HAPPENS NEXT";
export const SELLER_NEXT_STEPS = [
	"We review real nearby sales and your property details",
	"We build your 8+ page custom CMA & seller net sheet",
	"We deliver your report within 24 hours",
] as const;
export const SELLER_TEXT_NOW = "Text us";
export const SELLER_CALL_NOW = "Call us";
export const SELLER_ADDRESS_ERROR = "Enter the property address.";
export const SELLER_ESTIMATE_LABEL = "Get Instant Estimate →";
export const SELLER_CONTACT_LABEL = "Phone or email";
export const SELLER_CMA_REVEAL_TITLE = "REPORT";
export const SELLER_CMA_VALUE = "$250";
export const SELLER_CMA_BADGE_SUFFIX = "IN-DEPTH MARKET ANALYSIS";
export const SELLER_CMA_REVEAL_SUBHEAD = "Want the full picture? In-depth 8+ page analysis, delivered within 24 hours";
export const SELLER_CMA_POINTS = [
	"8+ page market analysis, delivered within 24 hours",
	"Optional consultation after your report",
	"Custom seller net sheet — what you'd walk away with",
] as const;
export const SELLER_LOADING_LABEL = "Looking up your home...";
export const SELLER_PREVIEW_LABEL =
	"Example preview estimate (live data activates once API key is connected)";
export const SELLER_ESTIMATE_FALLBACK =
	"We received your address. A HomeFront agent can follow up with nearby sales.";
export const SELLER_ESTIMATE_NOTE =
	"This is an automated estimate, not an appraisal. Local upgrades and lot size shift the real value.";

/** Seller report delivery needs an email. Phone is optional and only used when present. */
export function sellerEmailRequired(emailRaw: unknown): boolean {
	return typeof emailRaw === "string" && Boolean(emailRaw.trim());
}

export function sellerFirstNameOk(nameRaw: unknown): boolean {
	return typeof nameRaw === "string" && nameRaw.trim().length >= 1 && /[A-Za-z]/.test(nameRaw);
}

export function sellerPhoneEntered(phoneRaw: unknown): boolean {
	return typeof phoneRaw === "string" && Boolean(phoneRaw.trim());
}

/** A street address with a house number and a street name, not a city or a single character. */
export function sellerAddressOk(raw: string): boolean {
	const address = raw.trim().replace(/\s+/g, " ");
	if (address.length < 8 || address.length > 200) return false;
	return /^\d+[A-Za-z]?\s+\S+/.test(address) && /[A-Za-z]/.test(address);
}

/** Shown only when utm_term or kw is exactly one of these. The default H1 stays in the HTML otherwise. */
export const SELLER_KEYWORD_HEADLINES: Record<string, string> = {
	"home value": "What is my home worth?",
	"what is my house worth": "What is my house worth?",
	"sell my house": "Sell my house in North County",
	"listing agent": "A North County listing agent",
};

export function sellerPageHeadline(term?: string | string[] | undefined, kw?: string | string[] | undefined): string {
	return matchedAdHeadline(SELLER_KEYWORD_HEADLINES, SELLER_HEADLINE, term, kw);
}
