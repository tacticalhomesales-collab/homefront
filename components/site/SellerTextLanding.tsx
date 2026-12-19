import { SELLER_HEADLINE } from "@/lib/sellerLanding";
import GiveBackNote from "./GiveBackNote";
import SellerLeadForm from "./SellerLeadForm";
import SiteHeader from "./SiteHeader";

/** Seller ads page. Address lookup stays first; Text and Call sit at the bottom. */
export default function SellerTextLanding({ headline = SELLER_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked homeLink />
			<main className="mx-auto max-w-xl px-4 pb-8 pt-3">
				<SellerLeadForm headline={headline} />
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				<GiveBackNote />
				<p className="mt-2">Kienan Wubs, DRE #02044387, Stemmerman Realty Group</p>
			</footer>
		</div>
	);
}
