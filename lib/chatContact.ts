/** Phone and email links for the reply page. No message text is parsed here. */
export function contactActions(contact: string | null): { sms: string | null; tel: string | null; mail: string | null } {
	if (!contact) return { sms: null, tel: null, mail: null };
	if (contact.includes("@")) {
		return { sms: null, tel: null, mail: `mailto:${contact}` };
	}
	const digits = contact.replace(/\D/g, "");
	let e164 = "";
	if (digits.length === 10) e164 = `+1${digits}`;
	else if (digits.length === 11 && digits.startsWith("1")) e164 = `+${digits}`;
	else if (digits.length > 11 && digits.length <= 15) e164 = `+${digits}`;
	else return { sms: null, tel: null, mail: null };
	return { sms: `sms:${e164}`, tel: `tel:${e164}`, mail: null };
}
