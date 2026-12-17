/** Lowercase, collapse punctuation, and cap length. Never echoed onto the page. */
export function normalizeAdKeyword(raw: string | string[] | undefined): string {
	const value = Array.isArray(raw) ? raw[0] : raw;
	return (value || "")
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
		.replace(/\s+/g, " ")
		.slice(0, 80)
		.trim();
}

/** Exact keyword only. Unknown or empty params keep the caller's fallback. */
export function matchAdKeyword(raw: string | string[] | undefined, headlines: Record<string, string>): string | null {
	const key = normalizeAdKeyword(raw);
	if (!key) return null;
	return Object.prototype.hasOwnProperty.call(headlines, key) ? headlines[key] : null;
}

/** utm_term wins, then kw. Both must match a written headline. */
export function matchedAdHeadline(
	headlines: Record<string, string>,
	fallback: string,
	term?: string | string[] | undefined,
	kw?: string | string[] | undefined,
): string {
	return matchAdKeyword(term, headlines) || matchAdKeyword(kw, headlines) || fallback;
}
