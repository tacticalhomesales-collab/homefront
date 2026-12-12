import type { Metadata } from "next";
import ShortCityPage from "@/components/site/ShortCityPage";
import { pageMeta } from "@/lib/pageMeta";

const title = "Bonsall Real Estate Agent | HomeFront";
const description = "HomeFront helps buyers and sellers with homes and larger lots in Bonsall, CA, between Fallbrook and Oceanside.";

export const metadata: Metadata = pageMeta({ title, description, path: "/real-estate/bonsall" });

export default function BonsallPage() {
	return (
		<ShortCityPage
			headline="Bonsall Realtor: Buy or Sell a Home in Bonsall"
			lede="HomeFront works with Bonsall buyers and sellers on rural lots between Fallbrook and Oceanside."
			path="/real-estate/bonsall"
			selling="Talk through the lot, access, and a listing plan before you decide on a price."
			buying="Ask about wells, septic, and the drive to town before you write."
		/>
	);
}
