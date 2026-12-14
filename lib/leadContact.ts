/**
 * public."Leads".lead_phone is text NOT NULL and has no default.
 * An email-only lead stores "" so the insert succeeds. Null would be rejected
 * and would need a schema change.
 */
export function isLeadEmail(value: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export type LeadContact =
	| { ok: true; lead_phone: string; lead_email: string | null; emailOnly: boolean }
	| { ok: false; error: string };

export function leadContactForInsert(input: { lead_phone: unknown; lead_email: unknown }): LeadContact {
	const lead_phone = typeof input.lead_phone === "string" ? input.lead_phone.trim() : "";
	const email = typeof input.lead_email === "string" ? input.lead_email.trim() : "";
	if (!lead_phone) {
		if (!isLeadEmail(email)) {
			return { ok: false, error: "An email is required when there is no mobile number." };
		}
		return { ok: true, lead_phone: "", lead_email: email, emailOnly: true };
	}
	return { ok: true, lead_phone, lead_email: email || null, emailOnly: false };
}
