import type { Metadata } from "next";
import HomeHero from "@/components/site/HomeHero";
import HomeScreen from "@/components/site/HomeScreen";
import MarketingPage from "@/components/site/MarketingPage";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "North County San Diego Realtor | Veteran-Led HomeFront",
	description: "Find your next home with HomeFront's veteran-led team in Fallbrook, Oceanside, Temecula, and nearby.",
	path: "/",
});

export default function HomePage() {
	return (
		<MarketingPage overlay>
			<main>
				<ContactTrackingReady />
				<HomeHero />
				<HomeScreen />
			</main>
		</MarketingPage>
	);
}
