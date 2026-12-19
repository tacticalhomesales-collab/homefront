import { SELLER_HEADLINE } from "@/lib/sellerLanding";
import SellerLeadForm from "./SellerLeadForm";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

/** Seller ads page. Text and Call stay above the fold. */
export default function SellerTextLanding({ headline = SELLER_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked />
			<main className="mx-auto max-w-xl px-4 pb-8 pt-3">
				<h1
					className="max-w-full font-bold leading-tight tracking-tight whitespace-normal text-white min-[375px]:whitespace-nowrap"
					style={{ fontSize: "clamp(20px, calc((100vw - 2rem) / 16.5), 30px)" }}
				>
					{headline}
				</h1>
				<SellerLeadForm />
				<TeamPhoto />
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}
