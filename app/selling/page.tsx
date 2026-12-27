import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import SellingLanding from "@/components/site/SellingLanding";
import { SELLING_META_DESCRIPTION, SELLING_PAGE_TITLE } from "@/lib/sellingPage";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: SELLING_PAGE_TITLE,
	description: SELLING_META_DESCRIPTION,
	path: "/selling",
});

export default function SellingPage() {
	return (
		<>
			<ContactTrackingReady />
			<SellingLanding />
		</>
	);
}
