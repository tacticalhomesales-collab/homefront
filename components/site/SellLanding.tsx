import type { HomeValueAbVariant } from "@/lib/homeValueAb";
import type { VisitorLocation } from "@/lib/visitorLocation";
import SellerTextLanding from "./SellerTextLanding";

/** /sell reuses the seller estimate landing so both pages stay in sync. */
export default function SellLanding({
	headline,
	visitor = null,
	variant = "instant",
}: {
	headline?: string;
	visitor?: VisitorLocation | null;
	variant?: HomeValueAbVariant;
}) {
	return <SellerTextLanding headline={headline} visitor={visitor} variant={variant} />;
}
