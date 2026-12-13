import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "Buying a home | HomeFront",
	description: "Talk with a local HomeFront agent about homes for sale in North County and nearby.",
	path: "/buying",
});

export default function BuyingPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Homes for sale</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					Tell us the city and what you want to see. A local agent follows up with homes that fit. This is not a live listing feed.
				</p>
				<Link href="/?start=buy" className="mt-6 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] font-bold text-white">
					Send me homes
				</Link>
				<p className="mt-4 text-sm">
					<Link href="/find-programs" className="font-bold text-[#1f6fa8] underline">See what you may qualify for</Link>
				</p>
				<ContactTiles offer="buyer" />
			</main>
		</MarketingPage>
	);
}
