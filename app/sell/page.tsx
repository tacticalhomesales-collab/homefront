import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import SellLanding from "@/components/site/SellLanding";
import { pageMeta } from "@/lib/pageMeta";
import { SELL_META_DESCRIPTION, SELL_PAGE_TITLE } from "@/lib/sellPage";

export const metadata: Metadata = pageMeta({
	title: SELL_PAGE_TITLE,
	description: SELL_META_DESCRIPTION,
	path: "/sell",
});

export default function SellPage() {
	return (
		<>
			<ContactTrackingReady />
			<SellLanding />
		</>
	);
}
