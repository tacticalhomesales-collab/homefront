import type { Metadata } from "next";
import HeroDraftGate from "@/components/site/HeroDraftGate";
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
		url: "/photos/hero-dusk.jpg",
		width: 1920,
		height: 1280,
		alt: "Modern brick home at dusk with warm light in the windows",
	},
});

export default function HomePage() {
	return (
		<MarketingPage overlay>
			<main>
				<ContactTrackingReady />
				<HeroDraftGate>
					<HomeHero />
				</HeroDraftGate>
				<div className="bg-[#f6f4f0]">
					<HomeScreen />
				</div>
			</main>
		</MarketingPage>
	);
}
