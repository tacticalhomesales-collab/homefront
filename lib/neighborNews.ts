import { SITE_ORIGIN } from "@/lib/blogPosts";

export type NeighborNewsKind = "just-sold" | "listed";

export type NeighborNewsEntry = {
	/** URL slug, for example 123-example-st-fallbrook-ca */
	slug: string;
	streetAddress: string;
	city: string;
	state: "CA";
	zip?: string;
	kind: NeighborNewsKind;
	summary: string;
	neighborhoodNotes: string[];
	beds?: number;
	baths?: number;
	sqft?: number;
	lotAcres?: number;
	/** Only set a price when it is a real, confirmed figure for this address. */
	priceLabel?: string;
	eventDate?: string;
};

/**
 * Live Neighbor News entries. Keep this array empty until Kienan adds a real
 * listing or closed sale. Never invent addresses, prices, or sale dates.
 *
 * To publish a new street-address page, append one object and rebuild.
 * The slug becomes /neighbor-news/[slug].
 */
export const NEIGHBOR_NEWS: readonly NeighborNewsEntry[] = [];

export const NEIGHBOR_NEWS_HUB_TITLE = "Recent Neighbor News & Just-Sold Updates";
export const NEIGHBOR_NEWS_HUB_DESCRIPTION =
	"Street-level listing and just-sold notes from HomeFront in Fallbrook, Bonsall, Oceanside, Temecula, and nearby North County.";
export const NEIGHBOR_NEWS_WORTH_CTA = "What's Your Home Worth?";
export const NEIGHBOR_NEWS_ALERT_HEADING = "Want neighborhood sale alerts?";
export const NEIGHBOR_NEWS_ALERT_THANKS = "Got it. We'll follow up about neighborhood sale alerts.";
export const NEIGHBOR_NEWS_CONTACT_LABEL = "Phone or email";
export const NEIGHBOR_NEWS_SUBMIT_LABEL = "Send alert request";

export function neighborNewsPath(slug: string): string {
	return `/neighbor-news/${slug}`;
}

export function neighborNewsSlug(streetAddress: string, city: string, state = "CA"): string {
	return `${streetAddress} ${city} ${state}`
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export function neighborNewsBySlug(
	slug: string,
	entries: readonly NeighborNewsEntry[] = NEIGHBOR_NEWS,
): NeighborNewsEntry | undefined {
	return entries.find((entry) => entry.slug === slug);
}

export function neighborNewsHeadline(entry: NeighborNewsEntry): string {
	const status = entry.kind === "just-sold" ? "Just sold" : "Listed";
	return `${status}: ${entry.streetAddress}, ${entry.city}, ${entry.state}`;
}

export function neighborNewsDescription(entry: NeighborNewsEntry): string {
	return entry.summary;
}

export function neighborNewsCopy(entry: NeighborNewsEntry): string {
	return [
		entry.slug,
		entry.streetAddress,
		entry.city,
		entry.state,
		entry.zip ?? "",
		entry.kind,
		entry.summary,
		...entry.neighborhoodNotes,
		entry.priceLabel ?? "",
		entry.eventDate ?? "",
	].join("\n");
}

export function neighborNewsJsonLd(entry: NeighborNewsEntry): Record<string, unknown> {
	const url = `${SITE_ORIGIN}${neighborNewsPath(entry.slug)}`;
	const address: Record<string, string> = {
		"@type": "PostalAddress",
		streetAddress: entry.streetAddress,
		addressLocality: entry.city,
		addressRegion: entry.state,
		addressCountry: "US",
	};
	if (entry.zip) address.postalCode = entry.zip;
	return {
		"@context": "https://schema.org",
		"@type": "WebPage",
		name: neighborNewsHeadline(entry),
		description: entry.summary,
		url,
		about: {
			"@type": "Residence",
			name: `${entry.streetAddress}, ${entry.city}, ${entry.state}`,
			address,
		},
	};
}

export function neighborNewsSitemapPaths(entries: readonly NeighborNewsEntry[] = NEIGHBOR_NEWS): string[] {
	return ["/neighbor-news", ...entries.map((entry) => neighborNewsPath(entry.slug))];
}

export function neighborNewsStaticSlugs(entries: readonly NeighborNewsEntry[] = NEIGHBOR_NEWS): { slug: string }[] {
	return entries.map((entry) => ({ slug: entry.slug }));
}
