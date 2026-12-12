import type { Metadata } from "next";
import HomeScreen from "@/components/site/HomeScreen";
import MarketingPage from "@/components/site/MarketingPage";
import ContactTrackingReady from "@/components/ContactTrackingReady";

export const metadata: Metadata = {
	title: "HomeFront | Veteran-Led Real Estate in North County San Diego",
	description: "Find your next home with HomeFront's veteran-led team in Fallbrook, Oceanside, Temecula, and nearby.",
};

export default function HomePage() {
	return (
		<MarketingPage overlay>
			<ContactTrackingReady />
			<HomeScreen />
		</MarketingPage>
	);
}
