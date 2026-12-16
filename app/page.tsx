import type { Metadata } from "next";
import HomeHero from "@/components/site/HomeHero";
import HomeScreen from "@/components/site/HomeScreen";
import MarketingPage from "@/components/site/MarketingPage";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: "North County San Diego Realtor | Veteran-Led HomeFront",
	description: "Find your next home with HomeFront's veteran-led team in Fallbrook, Oceanside, Temecula, and nearby.",
	path: "/",
	image: {
		url: "/photos/hero-luxury.jpg",
		width: 1600,
		height: 1067,
		alt: "A modern glass house at dusk with warm interior light",
	},
});

export default function HomePage() {
	return (
		<MarketingPage overlay>
			<main>
				<ContactTrackingReady />
				<HomeHero />
				<div className="bg-[#f6f4f0]">
					<HomeScreen />
				</div>
			</main>
		</MarketingPage>
	);
}
