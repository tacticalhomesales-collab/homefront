import { readCapturedLeadIdentity } from "@/lib/googleOneTapStorage";

export const LEAD_IDENTITY_EVENT = "hf-lead-identity";

/** Fill empty buyer fields from a saved Google or form identity. */
export function prefillFromCapturedIdentity(
	name: string,
	contact: string,
	identity: { name?: string; email?: string } | null,
): { name: string; contact: string } {
	if (!identity) return { name, contact };
	return {
		name: name.trim() ? name : identity.name?.trim() || name,
		contact: contact.trim() ? contact : identity.email?.trim() || contact,
	};
}

export function readPrefillIdentity() {
	return readCapturedLeadIdentity();
}
