import { optionalLeadEmail } from "@/lib/vaAssumable";
import { EMAIL_INVALID_MESSAGE } from "@/lib/leadContact";
import { normalizeUsMobilePhone } from "@/lib/phone";
import { SELLER_FIRST_NAME_ERROR, SELLER_MOBILE_ERROR, sellerFirstNameOk } from "@/lib/sellerLanding";

export type HomeValueContact =
	| { ok: true; name: string; phone: string; email: string | null }
	| { ok: false; message: string };

/** Name + US mobile are required. Email is optional. */
export function resolveHomeValueContact(nameRaw: unknown, phoneRaw: unknown, emailRaw: unknown): HomeValueContact {
	const name = typeof nameRaw === "string" ? nameRaw.trim() : "";
	if (!sellerFirstNameOk(name)) return { ok: false, message: SELLER_FIRST_NAME_ERROR };
	const phone = normalizeUsMobilePhone(typeof phoneRaw === "string" ? phoneRaw : "");
	if (!phone) return { ok: false, message: SELLER_MOBILE_ERROR };
	const emailText = typeof emailRaw === "string" ? emailRaw.trim() : "";
	if (!emailText) return { ok: true, name, phone, email: null };
	const emailResult = optionalLeadEmail(emailText);
	if (!emailResult.ok) return { ok: false, message: EMAIL_INVALID_MESSAGE };
	return { ok: true, name, phone, email: emailResult.email };
}
