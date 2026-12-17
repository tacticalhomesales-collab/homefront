/** Click ids and campaign params already carried on lead and contact URLs. */
const CLICK_KEYS = new Set(["gclid", "gbraid", "wbraid", "gad_source", "gad_campaignid", "hf_test"]);

/**
 * Consultation URL for a hero offer button.
 * Keeps utm_* and the click ids already on this page. Drops everything else,
 * including an incoming offer, so Sell and Buy cannot swap each other.
 */
export function consultationOfferHref(offer: "seller" | "buyer", search: string): string {
	const raw = search.startsWith("?") ? search.slice(1) : search;
	const incoming = new URLSearchParams(raw);
	const next = new URLSearchParams();
	next.set("offer", offer);
	for (const [key, value] of incoming) {
		if (!value || key === "offer") continue;
		if (!key.startsWith("utm_") && !CLICK_KEYS.has(key)) continue;
		next.append(key, value.slice(0, 200));
	}
	return `/consultation?${next.toString()}`;
}
