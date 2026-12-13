import type { Metadata } from "next";
import ShortCityPage from "@/components/site/ShortCityPage";
import { pageMeta } from "@/lib/pageMeta";

const title = "Escondido Real Estate Agent | HomeFront";
const description = "HomeFront helps buyers and sellers in Escondido, CA, a larger inland city east of the coast.";

export const metadata: Metadata = pageMeta({ title, description, path: "/real-estate/escondido" });

export default function EscondidoPage() {
	return (
		<ShortCityPage
			headline="Escondido Realtor: Buy or Sell a Home in Escondido"
			lede="HomeFront works with Escondido buyers and sellers in inland North County, east of the coast."
			path="/real-estate/escondido"
			selling="A practical price conversation from nearby sales, and a listing plan."
			buying="Compare location, condition, and offer terms before you write."
		/>
	);
}
