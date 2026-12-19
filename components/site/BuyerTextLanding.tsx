import { BUYER_ADDRESS_DRAFT, BUYER_HEADLINE } from "@/lib/buyerLanding";
import ContactTiles from "./ContactTiles";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

export default function BuyerTextLanding({ headline = BUYER_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-6 pt-3">
				<h1 className={`${homeDisplay.className} text-[32px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]`}>{headline}</h1>
				<ContactTiles offer="buyer" className="mt-4" layout="row" onNavy draft={BUYER_ADDRESS_DRAFT} />
				<TeamPhoto className="mt-6 block" />
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}
