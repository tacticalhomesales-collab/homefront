/** US-style mobile numbers, stored as digits. Returns null when the value is not usable. */
export function normalizeMobilePhone(raw: string | null | undefined): string | null {
	const digits = String(raw || "").replace(/\D/g, "");
	if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
	if (digits.length >= 10 && digits.length <= 15) return digits;
	return null;
}

/**
 * US mobile: 10 digits, optional leading 1. Area code and exchange cannot start with 0 or 1.
 * Returns the 10-digit national number, or null when the value is not a US mobile.
 */
export function normalizeUsMobilePhone(raw: string | null | undefined): string | null {
	const digits = String(raw || "").replace(/\D/g, "");
	const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
	if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(national)) return null;
	return national;
}

export function isUsMobilePhone(raw: string | null | undefined): boolean {
	return normalizeUsMobilePhone(raw) !== null;
}
