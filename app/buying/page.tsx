import type { Metadata } from "next";
import { headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BuyingLanding from "@/components/site/BuyingLanding";
import { BUYING_META_DESCRIPTION, BUYING_PAGE_TITLE } from "@/lib/buyingPage";
import { buyerVideoAssets } from "@/lib/buyerVideoReady";
import { pageMeta } from "@/lib/pageMeta";
import { visitorLocationFromHeaders } from "@/lib/visitorLocation";

export const metadata: Metadata = pageMeta({
	title: BUYING_PAGE_TITLE,
	description: BUYING_META_DESCRIPTION,
	path: "/buying",
});

export default async function BuyingPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const visitor = visitorLocationFromHeaders(await headers(), await searchParams);
	const video = buyerVideoAssets();
	return (
		<>
			<ContactTrackingReady />
			<BuyingLanding
				visitor={visitor}
				videoReady={video.ready}
				videoSrc={video.src}
				videoPoster={video.poster}
				videoPosterWidth={video.posterWidth}
				videoPosterHeight={video.posterHeight}
			/>
		</>
	);
}
