/** Pseudonymous lead code from a campaign link, such as HF-1234. */
export const LEAD_CODE_RE = /^HF-[A-Za-z0-9]{1,12}$/;

export function validLeadCode(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const text = value.trim();
	return LEAD_CODE_RE.test(text) ? text : null;
}
