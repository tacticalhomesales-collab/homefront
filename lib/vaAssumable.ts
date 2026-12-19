import { buyerTapConsent } from "@/lib/buyerLanding";

/** Phone is still required on this form, so the line stays text-or-call. */
export const VA_SEND_DISCLOSURE =
	"By tapping Send, you agree HomeFront Realty Group may text or call you about homes. Msg & data rates may apply. Reply STOP anytime.";

export const VA_ASSUMABLE_PATH = "/va-assumable-loans";
export const VA_ASSUMABLE_SOURCE = "va_assumable";
export const VA_ASSUMABLE_OFFER = "va_assumable";

export const VA_AREAS = ["Fallbrook", "Bonsall", "Oceanside", "Vista", "Temecula", "Other"] as const;

export type VaAssumableArea = (typeof VA_AREAS)[number];

export const VA_SMS_DRAFT = "Hi, I'd like to hear about homes with assumable VA loans.";

export const VA_PAGE = {
	title: "VA assumable loans | HomeFront Realty Group",
	description:
		"How a buyer takes over a seller's existing VA loan, including the rate and remaining balance, entitlement, and the assumption funding fee. Not a loan offer.",
	h1: "VA assumable loans",
	hook: "Take over a seller's VA loan, many locked in under 3%.",
	pmmsHref: "https://www.freddiemac.com/pmms",
	pmmsLink: "Freddie Mac Primary Mortgage Market Survey",
	pmmsNote: ".",
	disclaimer:
		"This is general information, not a loan offer. Buyers should confirm eligibility with a VA-approved lender.",
	formHeading: "Want to hear about North County homes with assumable VA loans?",
	thanks: "Got it. A HomeFront agent will follow up about homes in that area.",
	bullets: [
		"You keep the seller's interest rate and remaining balance.",
		"Veterans and non-veterans can qualify.",
		"The loan servicer, and sometimes the VA, has to approve it.",
	],
	faqs: [
		{
			q: "Who can assume one?",
			a: "You do not have to be a Veteran. Anyone can assume a VA-backed loan if they meet VA credit and income rules, and the loan is current at closing. The servicer reviews the application.",
		},
		{
			q: "What happens to the seller's entitlement?",
			a: "Approval does not restore it unless an eligible Veteran substitutes their entitlement, has enough, and will live in the home. Otherwise it stays tied to the loan until it is paid off. A later VA claim does not require the seller to repay the loss, but that entitlement comes back only if the seller repays it.",
		},
		{
			q: "Who pays the seller's equity?",
			a: "You take over the remaining balance. If the price is higher, you pay the seller the difference in cash or with a second loan that stays behind the VA loan. You do not take cash back from that second loan, and the servicer counts its payment.",
		},
		{
			q: "What is the funding fee?",
			a: "The fee is 0.5% of the loan balance, paid at closing, and it may not be financed into the loan. Some assumers are exempt, including people receiving VA disability compensation, and an assumption after a divorce has no funding fee. The servicer confirms whether it applies.",
		},
		{
			q: "Is there a processing fee?",
			a: "The servicer may charge a processing fee. VA caps that fee at $300.",
		},
		{
			q: "How long does it take?",
			a: "A holder with automatic authority decides within 45 calendar days of a complete application. Without that authority, the file goes to the VA within 35 days, and a disapproval can be appealed within 30 days. Plan on weeks, and longer if the application is not complete yet.",
		},
	],
	photoCaption:
		"Kienan Wubs, a retired Marine, leads HomeFront Realty Group. The team helps buyers find a home and negotiate the purchase. HomeFront does not make loans.",
	sources: [
		{
			label: "VA-backed home loan assumption",
			href: "https://www.va.gov/resources/va-backed-home-loan-assumption/",
			note: "VA.gov, updated December 10, 2026. Definition, who can assume, credit and income, and entitlement.",
		},
		{
			label: "VA funding fee and loan closing costs",
			href: "https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/",
			note: "VA.gov, updated December 7, 2026. Assumption funding fee of 0.5%, and exemptions.",
		},
		{
			label: "VA Circular 26-23-10, VA Assumption Updates",
			href: "https://www.benefits.va.gov/HOMELOANS/documents/circulars/26-23-10.pdf",
			note: "May 22, 2023. Funding fee of 0.5% of the loan balance, paid at closing and not financed, and the 45-day and 35-day processing rules.",
		},
		{
			label: "VA Circular 26-23-10, Change 1",
			href: "https://www.benefits.va.gov/HOMELOANS/documents/circulars/26-23-10-change1.pdf",
			note: "February 23, 2024. Processing fee cap of $300, and no funding fee on an unrestricted transfer such as divorce.",
		},
		{
			label: "VA Circular 26-24-17, Secondary Borrowing on Assumptions",
			href: "https://www.benefits.va.gov/HOMELOANS/documents/circulars/26-24-17.pdf",
			note: "August 11, 2024. Second loans for the amount due the seller, with the VA loan staying in first position.",
		},
		{
			label: "VA Home Loan Guaranty Buyer's Guide",
			href: "https://www.benefits.va.gov/HOMELOANS/documents/docs/VA_Buyers_Guide.pdf",
			note: "Who can assume, the 0.5% funding fee, and negotiating the equity gap.",
		},
	],
} as const;

export function isVaAssumableArea(value: string): value is VaAssumableArea {
	return (VA_AREAS as readonly string[]).includes(value);
}

/** Empty is allowed. A typed address has to look like an email and stay within the lead field. */
export function optionalLeadEmail(raw: string): { ok: true; email: string | null } | { ok: false } {
	const email = raw.trim();
	if (!email) return { ok: true, email: null };
	if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false };
	return { ok: true, email };
}

export function vaAssumableNotes(area: string): string {
	return `Preferred area: ${area}; wants to hear about homes with assumable VA loans.`;
}

export function vaAssumableLeadRequest(input: {
	leadName: string;
	leadPhone: string;
	leadEmail: string | null;
	area: string;
	company: string;
	refCode: string | null;
	pageUrl: string;
	pagePath: string;
	consentedAt: string;
	attribution: Record<string, string>;
}) {
	const consent = buyerTapConsent(input.consentedAt, VA_SEND_DISCLOSURE);
	const body: {
		lead_name: string;
		lead_phone: string;
		lead_email?: string;
		sms_consent: true;
		company: string;
		ref_code: string | null;
		page_url: string;
		journey: Record<string, string | boolean | null>;
	} = {
		lead_name: input.leadName,
		lead_phone: input.leadPhone,
		sms_consent: consent.sms_consent,
		company: input.company,
		ref_code: input.refCode,
		page_url: input.pageUrl,
		journey: {
			...input.attribution,
			source: VA_ASSUMABLE_SOURCE,
			offer: VA_ASSUMABLE_OFFER,
			area: input.area,
			notes: vaAssumableNotes(input.area),
			page_path: input.pagePath,
			sms_consent: consent.sms_consent,
			consent_text: consent.consent_text,
			consented_at: consent.consented_at,
		},
	};
	if (input.leadEmail) body.lead_email = input.leadEmail;
	return body;
}

export function vaAssumableVisibleCopy(): string {
	return [
		VA_PAGE.title,
		VA_PAGE.description,
		VA_PAGE.h1,
		VA_PAGE.hook,
		`Source: ${VA_PAGE.pmmsLink}${VA_PAGE.pmmsNote}`,
		VA_PAGE.disclaimer,
		VA_PAGE.formHeading,
		VA_PAGE.thanks,
		VA_SEND_DISCLOSURE,
		VA_SMS_DRAFT,
		...VA_PAGE.bullets,
		...VA_PAGE.faqs.flatMap((item) => [item.q, item.a]),
		VA_PAGE.photoCaption,
		...VA_PAGE.sources.map((source) => source.label),
	].join("\n");
}
