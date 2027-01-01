import { optionalLeadEmail } from "@/lib/vaAssumable";
import { EMAIL_INVALID_MESSAGE } from "@/lib/leadContact";
import { normalizeUsMobilePhone } from "@/lib/phone";
import { BUYER_FIRST_NAME_LABEL } from "@/lib/buyerLanding";
import { sellerFirstNameOk } from "@/lib/sellerLanding";

export const BUYER_FIRST_NAME_ERROR = `Enter your ${BUYER_FIRST_NAME_LABEL.toLowerCase()}.`;
export const BUYER_CONTACT_ERROR = "Enter a US mobile number or an email.";

export type BuyerContact =
	| { ok: true; name: string; phone: string; email: string | null }
	| { ok: false; message: string };

/** First name plus a US mobile or an email. */
export function resolveBuyerContact(nameRaw: unknown, contactRaw: unknown): BuyerContact {
	const name = typeof nameRaw === "string" ? nameRaw.trim() : "";
	if (!sellerFirstNameOk(name)) return { ok: false, message: BUYER_FIRST_NAME_ERROR };
	const contact = typeof contactRaw === "string" ? contactRaw.trim() : "";
	if (!contact) return { ok: false, message: BUYER_CONTACT_ERROR };
	if (contact.includes("@")) {
		const emailResult = optionalLeadEmail(contact);
		if (!emailResult.ok || !emailResult.email) return { ok: false, message: EMAIL_INVALID_MESSAGE };
		return { ok: true, name, phone: "", email: emailResult.email };
	}
	const phone = normalizeUsMobilePhone(contact);
	if (!phone) return { ok: false, message: BUYER_CONTACT_ERROR };
	return { ok: true, name, phone, email: null };
}
