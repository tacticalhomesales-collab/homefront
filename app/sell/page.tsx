import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "Home value | HomeFront",
	description: "Ask HomeFront for a conversation about your home's value in North County.",
	path: "/sell",
});

export default function SellPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">What&apos;s my home worth?</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					A local agent can talk through recent nearby sales, the condition of the home, and a practical next step. HomeFront does not quote a result on this page.
				</p>
				<ContactTiles offer="seller" />
				<Link href="/consultation?offer=seller" className="mt-3 flex min-h-[52px] items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] font-bold text-[#14233a]">
					Request a home value
				</Link>
			</main>
		</MarketingPage>
	);
}
