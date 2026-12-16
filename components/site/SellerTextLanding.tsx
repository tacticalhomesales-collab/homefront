import { SELLER_HEADLINE, SELLER_SUBHEAD } from "@/lib/sellerLanding";
import ContactTiles from "./ContactTiles";
import SellerLeadForm from "./SellerLeadForm";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

/** Seller ads page. Text and Call stay above the fold. */
export default function SellerTextLanding({ headline = SELLER_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked />
			<main className="mx-auto max-w-lg px-4 pb-8 pt-4">
				<h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1f6fa8]">{headline}</h1>
				<p className="mt-2 text-base leading-snug text-[#3e5166]">{SELLER_SUBHEAD}</p>
				<ContactTiles offer="seller" className="mt-3" layout="row" />
				<SellerLeadForm />
				<TeamPhoto />
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}
