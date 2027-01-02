import type { Metadata } from "next";
import IdxSearchPage from "@/components/idx/IdxSearchPage";
import { IDX_PUBLIC } from "@/lib/ihfKestrel";
import { pageMeta } from "@/lib/pageMeta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	...pageMeta({
		title: "Homes for Sale in North San Diego County | HomeFront",
		description:
			"Search homes for sale in Fallbrook, Temecula, Oceanside, Bonsall, and Vista with HomeFront Realty Group.",
		path: "/homes-for-sale",
	}),
	robots: IDX_PUBLIC ? { index: true, follow: true } : { index: false, follow: true },
};

export default function HomesForSalePage() {
	return (
		<IdxSearchPage
			heading="Homes for Sale in North San Diego County"
			subtitle="Browse listings in Fallbrook, Temecula, Oceanside, Bonsall, and Vista with HomeFront Realty Group."
			fallbackHref="/idx?path=/listings"
		/>
	);
}
