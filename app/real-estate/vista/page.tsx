import type { Metadata } from "next";
import ShortCityPage from "@/components/site/ShortCityPage";
import { pageMeta } from "@/lib/pageMeta";

const title = "Vista Real Estate Agent | HomeFront";
const description = "HomeFront's veteran-led team helps buyers and sellers in Vista, CA, inland from Oceanside and west of San Marcos.";

export const metadata: Metadata = pageMeta({ title, description, path: "/real-estate/vista" });

export default function VistaPage() {
	return (
		<ShortCityPage
			headline="Vista Realtor: Buy or Sell a Home in Vista"
			lede="HomeFront works with Vista buyers and sellers in inland North County, between the coast and San Marcos."
			path="/real-estate/vista"
			selling="A local price from nearby sales, repair choices, and a listing plan."
			buying="Compare the neighborhood, the commute, and the offer terms before you write."
		/>
	);
}
