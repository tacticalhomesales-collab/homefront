import type { Metadata } from "next";
import { headers } from "next/headers";
import HomeHero from "@/components/site/HomeHero";
import HomeScreen from "@/components/site/HomeScreen";
import MarketingPage from "@/components/site/MarketingPage";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { founderCredentialLines } from "@/lib/founderCredentials";
import { pageMeta } from "@/lib/pageMeta";
import { visitorLocationFromHeaders } from "@/lib/visitorLocation";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: "North County San Diego Realtor | Veteran-Led HomeFront",
	socialTitle: "HomeFront Realty Group",
	description:
		"Find your next home with HomeFront's veteran-led team in North County San Diego and nationwide, including Fallbrook, Oceanside, and Temecula.",
	path: "/",
	image: {
		url: "/photos/team-four.jpg",
		width: 1728,
		height: 1296,
		alt: "The four members of the HomeFront real estate team",
	},
});

export default async function HomePage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const visitor = visitorLocationFromHeaders(await headers(), await searchParams);
	return (
		<MarketingPage overlay surface="navy">
			<main className="bg-[#101c2e]">
				<ContactTrackingReady />
				<HomeHero />
				<HomeScreen founderCredentials={founderCredentialLines()} visitor={visitor} />
			</main>
		</MarketingPage>
	);
}
