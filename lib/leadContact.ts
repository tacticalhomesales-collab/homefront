import { optionalLeadEmail } from "@/lib/vaAssumable";
import { normalizeMobilePhone } from "@/lib/phone";

export const PHONE_OR_EMAIL_LABEL = "Phone (or email below)";
export const CONTACT_EITHER_MESSAGE = "Add a phone number or email so we can reply.";
export const EMAIL_INVALID_MESSAGE = "Enter a valid email, or leave it blank.";
export const PHONE_INVALID_MESSAGE = "Enter a mobile number including the area code.";

/**
 * Shown when a form accepts a phone, an email, or both.
 * Does not say the message will go to a number the visitor may not have given.
 */
export const EITHER_CHANNEL_CONSENT =
	"By tapping Send, you agree HomeFront Realty Group may text, call or email you about homes. Msg & data rates may apply. Reply STOP anytime.";

export type ResolvedLeadContact =
	| { ok: true; phone: string; email: string | null }
	| { ok: false; message: string };

/** A usable phone, a usable email, or both. An empty pair is the only "missing" case. */
export function resolveLeadContact(phoneRaw: unknown, emailRaw: unknown): ResolvedLeadContact {
	const phoneText = typeof phoneRaw === "string" ? phoneRaw.trim() : "";
	const emailText = typeof emailRaw === "string" ? emailRaw.trim() : "";
	const emailResult = emailText ? optionalLeadEmail(emailText) : { ok: true as const, email: null };
	if (!emailResult.ok) return { ok: false, message: EMAIL_INVALID_MESSAGE };
	const phone = phoneText ? normalizeMobilePhone(phoneText) : null;
	if (phoneText && !phone) return { ok: false, message: PHONE_INVALID_MESSAGE };
	if (!phone && !emailResult.email) return { ok: false, message: CONTACT_EITHER_MESSAGE };
	return { ok: true, phone: phone || "", email: emailResult.email };
}
