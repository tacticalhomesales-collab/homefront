import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BuyingLanding from "@/components/site/BuyingLanding";
import { BUYING_META_DESCRIPTION, BUYING_PAGE_TITLE } from "@/lib/buyingPage";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: BUYING_PAGE_TITLE,
	description: BUYING_META_DESCRIPTION,
	path: "/buying",
});

export default function BuyingPage() {
	return (
		<>
			<ContactTrackingReady />
			<BuyingLanding />
		</>
	);
}
