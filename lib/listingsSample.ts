/** Buyer landing listings. Sample cards stay off production so an IDX widget can replace this later. */

export const LISTING_CITIES = ["Fallbrook", "Bonsall", "Oceanside"] as const;
export type ListingCity = (typeof LISTING_CITIES)[number];
export type ListingCityFilter = "All" | ListingCity;

export const SAMPLE_LISTINGS_BADGE = "SAMPLE LISTINGS: preview only, not real homes";
export const LISTINGS_SECTION_TITLE = "Homes for sale";
export const LISTING_ASK_LABEL = "Ask about this home";
export const LISTING_ASK_NOTE = "Texts our team";
export const LISTING_DATA_SOURCE = "Listing data source: San Diego MLS";
export const LISTING_BROKERAGE = "Stemmerman Realty Group, CA DRE #02160224";
export const LISTING_MLS_DISCLAIMER =
	"MLS disclaimer placeholder. Sample preview cards are not MLS listings. Information is deemed reliable but not guaranteed.";

export type ListingCardData = {
	id: string;
	sample: true;
	city: ListingCity;
	addressLabel: string;
	priceLabel: string;
	bedsLabel: string;
	bathsLabel: string;
	sqftLabel: string;
	listedByFirm: string;
	listedByAgent: string;
	listedByPhone: string;
};

export type ListingsProvider = {
	kind: "sample" | "idx";
	updatedLabel: string;
	listings: readonly ListingCardData[];
};

export type ListingsEnv = {
	VERCEL_ENV?: string;
	NEXT_PUBLIC_LISTINGS_SAMPLE?: string;
	[key: string]: string | undefined;
};

/**
 * Sample listings never render on production, even if the public flag is set.
 * Preview, local, and a non-production flag may show them.
 */
export function sampleListingsEnabled(env: ListingsEnv = process.env): boolean {
	if (env.VERCEL_ENV === "production") return false;
	if (env.NEXT_PUBLIC_LISTINGS_SAMPLE === "1") return true;
	return env.VERCEL_ENV !== "production";
}

const SAMPLE_LISTED_BY = {
	listedByFirm: "Sample Firm",
	listedByAgent: "Sample Agent",
	listedByPhone: "(000) 000-0000",
} as const;

function sampleCard(id: string, city: ListingCity, addressLabel: string): ListingCardData {
	return {
		id,
		sample: true,
		city,
		addressLabel,
		priceLabel: "Sample price",
		bedsLabel: "— bd",
		bathsLabel: "— ba",
		sqftLabel: "— sqft",
		...SAMPLE_LISTED_BY,
	};
}

const SAMPLE_LISTINGS: readonly ListingCardData[] = [
	sampleCard("sample-fallbrook-1", "Fallbrook", "Sample Home, Fallbrook"),
	sampleCard("sample-fallbrook-2", "Fallbrook", "Sample Cottage, Fallbrook"),
	sampleCard("sample-bonsall-1", "Bonsall", "Sample Home, Bonsall"),
	sampleCard("sample-bonsall-2", "Bonsall", "Sample Cottage, Bonsall"),
	sampleCard("sample-oceanside-1", "Oceanside", "Sample Home, Oceanside"),
	sampleCard("sample-oceanside-2", "Oceanside", "Sample Cottage, Oceanside"),
];

export function getSampleListingsProvider(): ListingsProvider {
	return {
		kind: "sample",
		updatedLabel: "SAMPLE preview",
		listings: SAMPLE_LISTINGS,
	};
}

/** Swap this for an IDX Broker provider when the SDMLS feed is ready. */
export function getBuyerListingsProvider(env: ListingsEnv = process.env): ListingsProvider | null {
	if (!sampleListingsEnabled(env)) return null;
	return getSampleListingsProvider();
}

export function filterListings(listings: readonly ListingCardData[], city: ListingCityFilter): ListingCardData[] {
	if (city === "All") return [...listings];
	return listings.filter((listing) => listing.city === city);
}

/** SMS draft for a sample card. Must stay free of a person's name and HomeFront. */
export function listingAskDraft(listing: Pick<ListingCardData, "addressLabel" | "city">): string {
	return `Hi, I'd like to ask about ${listing.addressLabel} in ${listing.city}.`;
}

export function listingSourceLine(updatedLabel: string): string {
	return `${LISTING_DATA_SOURCE}, updated ${updatedLabel}`;
}
