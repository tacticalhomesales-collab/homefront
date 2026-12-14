import type { Metadata } from "next";
import HomeHero from "@/components/site/HomeHero";
import HomeLower from "@/components/site/HomeLower";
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
				<div className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 md:-mt-12 md:px-8">
					<HomeScreen />
					<HomeLower />
				</div>
			</main>
		</MarketingPage>
	);
}
