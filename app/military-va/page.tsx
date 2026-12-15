import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import TrustStrip from "@/components/site/TrustStrip";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "Military and VA homebuying | HomeFront",
	description: "Educational notes for service members and veterans buying a home in North County. Financing is through a preferred lender.",
	path: "/military-va",
});

export default function MilitaryPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 pb-8 pt-4 md:px-8 md:py-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Military & VA</h1>
				<ContactTiles offer="general" className="mt-3" />
				<p className="mt-2 text-base leading-relaxed text-[#3e5166]">
					HomeFront helps military households and veterans think through buying or selling a home near Camp Pendleton and across North County. This page is education. When financing comes up, it is through a preferred lender. HomeFront does not make that decision.
				</p>
				<p className="mt-2 text-base font-semibold">Coming in 2027: mortgage services.</p>
				<h2 className="mt-4 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">A PCS move plan</h2>
				<p className="mt-2 text-base leading-relaxed text-[#3e5166]">
					If you are PCSing or retiring near Camp Pendleton, a local agent can walk through timing and which areas to look at, and what to ask a preferred lender. HomeFront does not make loans.
				</p>
				<div className="mt-3 grid gap-2">
					<Link href="/va-assumable-loans" className="rounded-[18px] border border-[rgba(20,35,58,0.14)] px-4 py-2.5 font-bold">
						VA assumable loans
					</Link>
					<Link href="/va-homebuying-north-county" className="rounded-[18px] border border-[rgba(20,35,58,0.14)] px-4 py-2.5 font-bold">
						VA homebuying in North County
					</Link>
					<Link href="/find-programs" className="rounded-[18px] border border-[rgba(20,35,58,0.14)] px-4 py-2.5 font-bold">
						See what you may qualify for
					</Link>
				</div>
				<TrustStrip />
			</main>
		</MarketingPage>
	);
}
