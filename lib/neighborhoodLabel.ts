/** Turn an ad keyword into a short place name for the showing form. */
export function cleanNeighborhoodLabel(raw: string | null | undefined): string {
	if (!raw) return "";
	let text = raw.replace(/\+/g, " ").trim().toLowerCase();
	text = text.replace(/[^a-z0-9\s'-]/g, " ");
	for (const phrase of ["homes for sale", "real estate", "for sale"]) {
		text = text.split(phrase).join(" ");
	}
	const words = text
		.split(/\s+/)
		.map((word) => word.trim())
		.filter((word) => word && word !== "ca");
	if (!words.length) return "";
	return words.map(titleCaseWord).join(" ");
}

export function queryValue(value: string | string[] | undefined): string | null {
	const picked = Array.isArray(value) ? value[0] : value;
	const trimmed = picked?.trim();
	return trimmed || null;
}

/** Prefer utm_term, then kw, then keyword. Blank when the keyword is only filler. */
export function neighborhoodFromSearchParams(
	params: Record<string, string | string[] | undefined>,
): string {
	return cleanNeighborhoodLabel(
		queryValue(params.utm_term) || queryValue(params.kw) || queryValue(params.keyword),
	);
}

function titleCaseWord(word: string): string {
	return word
		.split("-")
		.map((part) =>
			part
				.split("'")
				.map((piece) => (piece ? piece.charAt(0).toUpperCase() + piece.slice(1) : piece))
				.join("'"),
		)
		.join("-");
}
