import type { Metadata } from "next";
import { headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BuyingLanding from "@/components/site/BuyingLanding";
import { BUYING_META_DESCRIPTION, BUYING_PAGE_TITLE } from "@/lib/buyingPage";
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
	return (
		<>
			<ContactTrackingReady />
			<BuyingLanding visitor={visitor} />
		</>
	);
}
