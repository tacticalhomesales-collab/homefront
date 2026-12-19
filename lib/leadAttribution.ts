import type { LandingAttribution } from "@/lib/landingAttribution";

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

/** Live URL wins. First-touch gclid, gbraid, wbraid, and utm_* fill keys this page dropped. lid stays off the lead row. */
export function attributionWithLanding(search: string, stored: LandingAttribution | null): Record<string, string> {
	const live = attributionFromSearch(search);
	if (!stored) return live;
	const prior: Record<string, string> = {};
	for (const key of LEAD_ATTRIBUTION_KEYS) {
		const value = stored[key as keyof LandingAttribution];
		if (typeof value === "string" && value) prior[key] = value;
	}
	return { ...prior, ...live };
}
