import type { VisitorLocation } from "@/lib/visitorLocation";
import SellerTextLanding from "./SellerTextLanding";

/** /sell reuses the seller estimate landing so both pages stay in sync. */
export default function SellLanding({
	headline,
	visitor = null,
}: {
	headline?: string;
	visitor?: VisitorLocation | null;
}) {
	return <SellerTextLanding headline={headline} visitor={visitor} />;
}
