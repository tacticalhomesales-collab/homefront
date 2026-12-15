import { BUYER_SEND_DISCLOSURE, buyerTapConsent } from "@/lib/buyerLanding";

/** Same disclosure the buyer page prints under its button. */
export const VA_SEND_DISCLOSURE = BUYER_SEND_DISCLOSURE;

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
	hook: "Take over a seller's VA loan, many locked in under 3% in 2020 to 2021.",
	pmmsHref: "https://www.freddiemac.com/pmms",
	pmmsLink: "Freddie Mac Primary Mortgage Market Survey",
	pmmsNote: ", 2020 to 2021.",
	intro:
		"A buyer takes over the seller's existing VA loan, including its interest rate and remaining balance.",
	disclaimer:
		"This is general information, not a loan offer. Buyers should confirm eligibility with a VA-approved lender.",
	formHeading: "Want to hear about North County homes with assumable VA loans?",
	thanks: "Got it. A HomeFront agent will follow up about homes in that area.",
	sections: [
		{
			heading: "What a VA assumable loan is",
			paragraphs: [
				"A VA assumable loan is the seller's existing VA-backed home loan. The buyer takes over the remaining balance, the interest rate, and the repayment terms, instead of starting a new loan.",
				"The buyer and the seller both work with the loan servicer, the company that receives the payments. If the servicer or the VA approves the assumption, the buyer is responsible for the payments after that.",
			],
		},
		{
			heading: "Who can assume one",
			paragraphs: [
				"You do not have to be a Veteran. VA.gov says anyone can assume a VA-backed home loan if they qualify. Veterans and non-veterans both still need the servicer's approval.",
				"The buyer has to meet the VA's credit and income requirements. The existing loan also has to be current when the assumption closes. The servicer explains the application and reviews it. Some assumptions also need a separate VA approval.",
			],
		},
		{
			heading: "What happens to the seller's VA entitlement",
			paragraphs: [
				"Approval does not automatically give the seller's entitlement back. It stays tied to that loan unless an eligible Veteran buyer substitutes their own entitlement.",
				"A substitution has two extra requirements. The buyer needs enough available entitlement to replace the seller's, and the buyer has to plan to live in the home. After the VA processes that substitution, the seller can use the restored entitlement on another VA-backed loan.",
				"If the buyer does not substitute entitlement, the seller's entitlement stays tied up until the loan is paid off. The seller may still have some entitlement left for another home. Because part of it is still tied to this loan, the next purchase may need a down payment. If a later default leads the VA to pay a claim, the seller is not required to repay that loss, but the VA does not restore the entitlement tied to the loss unless the seller repays the amount.",
			],
		},
		{
			heading: "The difference between the price and the loan balance",
			paragraphs: [
				"The buyer takes over the remaining balance, which can be less than the purchase price. The buyer pays the seller that difference. VA's home loan buyer's guide says the seller and buyer can negotiate cash for some or all of the equity.",
				"The difference can also be covered with a second loan. VA calls that secondary borrowing. VA Circular 26-24-17 says it is generally allowed when the VA loan stays in first position, the buyer does not take cash back from the second loan, and the proceeds pay amounts due the seller or allowable closing costs. The servicer counts the second loan's payment when it reviews the buyer's debts. The second loan's terms are set with that lender.",
			],
		},
		{
			heading: "The VA funding fee on an assumption",
			paragraphs: [
				"VA's funding-fee chart, effective April 7, 2023, lists loan assumptions at 0.5%. That percentage does not change based on a down payment or whether the buyer has used a VA loan before.",
				"VA Circular 26-23-10 is more specific for assumptions. The fee is 0.5% of the loan balance. It is collected at closing, and it may not be financed into the loan.",
				"Some assumers do not pay it. The fee is waived when the assumer is exempt, including people receiving VA compensation for a service-connected disability, and in other cases listed on VA's funding-fee page. An unrestricted transfer, such as an assumption after a divorce, also has no funding fee. The servicer or a VA-approved lender confirms whether the fee applies to a specific loan.",
				"The servicer may also charge an assumption processing fee. VA Circular 26-23-10, Change 1, caps that fee at $300.",
			],
		},
		{
			heading: "How long it takes",
			paragraphs: [
				"VA Circular 26-23-10 says a loan holder with automatic authority decides within 45 calendar days after it receives a complete application. If the holder does not have that authority, it sends the package to the VA for prior approval within 35 calendar days of a complete application. A disapproval can be appealed within 30 calendar days.",
				"Putting a complete application together comes before those clocks start. Plan on weeks, and longer when the file is still incomplete or the VA has to review it. The servicer can give the timeline for a specific loan.",
			],
		},
		{
			heading: "How HomeFront helps",
			paragraphs: [
				"Kienan Wubs, a retired Marine, leads HomeFront Realty Group (DRE #02044387), brokered by Stemmerman Realty Group. The team helps buyers find homes in North San Diego County and negotiate the purchase. That includes Fallbrook, Bonsall, Oceanside, Vista, and Temecula, near Camp Pendleton.",
				"The loan servicer, and the VA when its approval is required, decide whether an assumption is approved. HomeFront does not make loans.",
			],
		},
	],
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
	const consent = buyerTapConsent(input.consentedAt);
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
		VA_PAGE.intro,
		VA_PAGE.disclaimer,
		VA_PAGE.formHeading,
		VA_PAGE.thanks,
		VA_SEND_DISCLOSURE,
		VA_SMS_DRAFT,
		...VA_PAGE.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
		...VA_PAGE.sources.flatMap((source) => [source.label, source.note]),
	].join("\n");
}
