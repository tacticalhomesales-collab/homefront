import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "North County Market Report | HomeFront",
	description: "Ask a local HomeFront agent to walk through recent nearby sales.",
	path: "/market-report",
});

export default function MarketReportPage() {
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Market report", path: "/market-report" }]} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Market report</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					A local agent can walk through recent sales near the home you have in mind. This page does not publish a price, a forecast, or a score.
				</p>
				<Link href="/sell" className="mt-6 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] font-bold text-white">
					Talk through recent sales
				</Link>
				<ContactTiles offer="general" />
			</main>
		</MarketingPage>
	);
}
