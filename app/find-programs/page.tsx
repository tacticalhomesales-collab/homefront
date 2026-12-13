import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import QualifyFinder from "@/components/site/QualifyFinder";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "See what you may qualify for | HomeFront",
	description: "A short set of questions about service, a first home, area, and timing. An agent confirms what may fit.",
	path: "/find-programs",
});

export default function FindProgramsPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">See what you may qualify for</h1>
				<p className="mt-3 mb-6 text-base leading-relaxed text-[#3e5166]">
					Answer five questions. You may qualify. An agent will confirm. Nothing here is a promise of financing.
				</p>
				<QualifyFinder />
				<ContactTiles offer="general" />
			</main>
		</MarketingPage>
	);
}
