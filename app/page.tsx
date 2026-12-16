import type { Metadata } from "next";
import HeroDraftGate from "@/components/site/HeroDraftGate";
import HeroDraftView from "@/components/site/HeroDraftView";
import HomeHero from "@/components/site/HomeHero";
import HomeScreen from "@/components/site/HomeScreen";
import MarketingPage from "@/components/site/MarketingPage";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { heroDraftFromSearch } from "@/lib/heroDrafts";
import { heroPhotoFromSearch } from "@/lib/heroOptions";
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

export default async function HomePage({ searchParams }: { searchParams: Promise<{ draft?: string; photo?: string }> }) {
	const params = await searchParams;
	const draft = heroDraftFromSearch(params.draft ? `?draft=${params.draft}` : "");
	const photo = heroPhotoFromSearch(params.photo ? `?photo=${params.photo}` : "");
	return (
		<MarketingPage overlay>
			<main>
				<ContactTrackingReady />
				{draft ? (
					<HeroDraftView id={draft} />
				) : (
					<HeroDraftGate>
						<HomeHero photo={photo} />
					</HeroDraftGate>
				)}
				<div className="bg-[#f6f4f0]">
					<HomeScreen />
				</div>
			</main>
		</MarketingPage>
	);
}
