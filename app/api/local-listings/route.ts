import { unstable_cache } from "next/cache";
import {
	LOCAL_LISTINGS_CACHE_KEY,
	LOCAL_LISTINGS_REVALIDATE_SECONDS,
	fetchLocalListings,
	localListingsCacheKey,
	resolveLocalListingsPlace,
	type LocalListingsPayload,
	type PublicListing,
} from "@/lib/localListings";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "private, no-store",
		},
	});
}

const loadCachedListings = unstable_cache(
	async (city: string, state: string): Promise<PublicListing[]> => {
		return fetchLocalListings({
			city,
			state,
			apiKey: process.env.PROPERTYRADAR_API_KEY,
		});
	},
	[LOCAL_LISTINGS_CACHE_KEY],
	{ revalidate: LOCAL_LISTINGS_REVALIDATE_SECONDS },
);

export async function GET(req: Request) {
	const url = new URL(req.url);
	const place = resolveLocalListingsPlace({
		queryCity: url.searchParams.get("city"),
		queryState: url.searchParams.get("state"),
		ipCity: req.headers.get("x-vercel-ip-city"),
		ipState: req.headers.get("x-vercel-ip-country-region"),
	});
	if (!place) {
		return json(400, { ok: false, error: "invalid_place" });
	}

	const apiKey = process.env.PROPERTYRADAR_API_KEY?.trim();
	let listings: PublicListing[] = [];
	if (apiKey) {
		try {
			listings = await loadCachedListings(place.city, place.state);
		} catch (error) {
			console.error("[local-listings] lookup failed", error instanceof Error ? error.name : "Error");
			listings = [];
		}
	}

	const payload: LocalListingsPayload = {
		ok: true,
		city: place.city,
		state: place.state,
		source: place.source,
		listings,
	};
	console.log(`[local-listings] city=${localListingsCacheKey(place.city, place.state)} count=${listings.length} source=${place.source}`);
	return json(200, payload);
}
