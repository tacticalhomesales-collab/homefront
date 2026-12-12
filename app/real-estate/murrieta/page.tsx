import type { Metadata } from "next";
import ShortCityPage from "@/components/site/ShortCityPage";
import { pageMeta } from "@/lib/pageMeta";

const title = "Murrieta Real Estate Agent | HomeFront";
const description = "HomeFront's veteran-led team helps buyers and sellers in Murrieta, CA, just north of Temecula.";

export const metadata: Metadata = pageMeta({ title, description, path: "/real-estate/murrieta" });

export default function MurrietaPage() {
	return (
		<ShortCityPage
			headline="Murrieta Realtor: Buy or Sell a Home in Murrieta"
			lede="HomeFront helps Murrieta buyers and sellers in Southwest Riverside County, just north of Temecula along I-15."
			path="/real-estate/murrieta"
			selling="Prepare the home, look at nearby sales, and plan the listing."
			buying="Compare the neighborhood, the commute, and the offer terms before you write."
		/>
	);
}
