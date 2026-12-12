/** US-style mobile numbers, stored as digits. Returns null when the value is not usable. */
export function normalizeMobilePhone(raw: string | null | undefined): string | null {
	const digits = String(raw || "").replace(/\D/g, "");
	if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
	if (digits.length >= 10 && digits.length <= 15) return digits;
	return null;
}
