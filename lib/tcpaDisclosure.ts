/** Recorded with consented_at on click-to-agree submits. Stored in Leads.journey JSON. */
export const TCPA_DISCLOSURE_VERSION = "tcpa-v2-2026-12-23";

export const PRIVACY_POLICY_HREF = "/privacy-policy";
export const PRIVACY_POLICY_LABEL = "Privacy Policy";

/**
 * Click-to-agree TCPA line. The quoted button label must be the same constant
 * rendered on the submit button so the two cannot drift.
 */
export function tcpaClickToAgreeText(buttonLabel: string): string {
	return `By tapping ${buttonLabel}, you agree HomeFront Realty Group may call or text you at the number provided, including by automated means. Consent is not a condition of purchase. Msg & data rates may apply. Reply STOP to opt out. ${PRIVACY_POLICY_LABEL}`;
}

export function tapConsentRecord(consentedAt: string, consentText: string): {
	sms_consent: true;
	consent_text: string;
	consented_at: string;
	disclosure_version: typeof TCPA_DISCLOSURE_VERSION;
} {
	return {
		sms_consent: true,
		consent_text: consentText,
		consented_at: consentedAt,
		disclosure_version: TCPA_DISCLOSURE_VERSION,
	};
}
