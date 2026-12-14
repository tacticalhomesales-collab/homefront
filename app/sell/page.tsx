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
	title: "North County Home Value | HomeFront",
	description: "Ask HomeFront for a free home value report in North County. A local agent reviews nearby sales and texts you.",
	path: "/sell",
});

export default function SellPage() {
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Home value", path: "/sell" }]} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">What&apos;s my home worth?</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					Free home value report. A local agent reviews recent nearby sales and texts you the report.
				</p>
				<ContactTiles offer="seller" />
				<TrustStrip />
				<h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Or send the address</h2>
				<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">Two short steps. Name and mobile come after the address.</p>
				<QuickLeadForm kind="seller" source="sell_page" pagePath="/sell" />
				<Link href="/consultation?offer=seller" className="mt-4 flex min-h-[52px] items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] font-bold text-[#14233a]">
					Prefer the consultation form
				</Link>
			</main>
		</MarketingPage>
	);
}
