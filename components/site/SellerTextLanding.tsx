import type { HomeValueAbVariant } from "@/lib/homeValueAb";
import { SELLER_HEADLINE } from "@/lib/sellerLanding";
import type { VisitorLocation } from "@/lib/visitorLocation";
import SellerLeadForm from "./SellerLeadForm";
import SiteHeader from "./SiteHeader";

/** Seller ads page. Address lookup stays first; Text and Call sit at the bottom. */
export default function SellerTextLanding({
	headline = SELLER_HEADLINE,
	visitor = null,
	variant = "instant",
	expiredLayout = false,
}: {
	headline?: string;
	visitor?: VisitorLocation | null;
	variant?: HomeValueAbVariant;
	expiredLayout?: boolean;
}) {
	return (
		<div
			className="min-h-screen bg-[#101c2e] text-white"
			data-hf-seller-page=""
			{...(expiredLayout ? { "data-hf-seller-expired": "" } : {})}
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
		>
			<SiteHeader locked homeLink />
			<main className={expiredLayout ? "mx-auto max-w-xl px-4 pb-4 pt-0 md:max-w-5xl md:pt-3" : "mx-auto max-w-xl px-4 pb-8 pt-1 md:max-w-5xl md:pt-3"}>
				<SellerLeadForm headline={headline} visitor={visitor} variant={variant} expiredLayout={expiredLayout} />
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224
			</footer>
		</div>
	);
}
