import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import QuickLeadForm from "@/components/site/QuickLeadForm";
import TrustStrip from "@/components/site/TrustStrip";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "North County Homes for Sale | HomeFront",
	description: "Ask a local HomeFront agent to text you a list of homes for sale in North County and nearby.",
	path: "/buying",
});

export default function BuyingPage() {
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Homes for sale", path: "/buying" }]} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Homes for sale</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					A custom list of homes, texted to you by a local agent.
				</p>
				<ContactTiles offer="buyer" />
				<TrustStrip />
				<h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Tell us the area</h2>
				<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">Two short steps. Name and mobile come after the city.</p>
				<QuickLeadForm kind="buyer" source="buying_page" pagePath="/buying" />
				<p className="mt-4 text-sm">
					<Link href="/find-programs" className="font-bold text-[#1f6fa8] underline">See what you may qualify for</Link>
				</p>
			</main>
		</MarketingPage>
	);
}
