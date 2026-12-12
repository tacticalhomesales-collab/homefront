export const LEAD_ATTRIBUTION_KEYS = [
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_content",
	"utm_term",
	"gclid",
	"gbraid",
	"wbraid",
	"gad_campaignid",
	"gad_source",
] as const;

/** Copy click ids and campaign params from a page URL. Keeps gclid for the lead row. */
export function attributionFromSearch(search: string): Record<string, string> {
	const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	const attribution: Record<string, string> = {};
	for (const key of LEAD_ATTRIBUTION_KEYS) {
		const value = query.get(key)?.trim();
		if (value) attribution[key] = value;
	}
	if (query.get("hf_test") === "1") attribution.hf_test = "1";
	return attribution;
}
