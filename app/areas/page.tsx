import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "North County San Diego Areas | HomeFront",
	description: "Fallbrook, Oceanside, Temecula, and nearby cities served by HomeFront Realty Group.",
	path: "/areas",
});

export default function AreasPage() {
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Areas", path: "/areas" }]} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Areas we serve</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					HomeFront Realty Group is based in Fallbrook and works across North San Diego County and Southwest Riverside County.
				</p>
				<ul className="mt-6 grid gap-3">
					{QUALIFY_AREAS.map((area) => (
						<li key={area.id}>
							<Link href={area.path} className="block rounded-[18px] border border-[rgba(20,35,58,0.14)] bg-white p-4">
								<span className="block text-lg font-bold text-[#14233a]">{area.name}</span>
								<span className="mt-1 block text-sm text-[#3e5166]">{area.blurb}</span>
							</Link>
						</li>
					))}
				</ul>
				<ContactTiles offer="general" />
			</main>
		</MarketingPage>
	);
}
