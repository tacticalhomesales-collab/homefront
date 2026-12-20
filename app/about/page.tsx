import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import TeamSection from "@/components/site/TeamSection";
import { founderCredentialLines } from "@/lib/founderCredentials";
import { pageMeta } from "@/lib/pageMeta";

const description =
	"Kienan Wubs, founder of HomeFront Realty Group and TheHomeFront.ai, is a retired U.S. Marine with an MBA. He is a licensed California general contractor and a California REALTOR® serving North San Diego County.";

export const metadata: Metadata = pageMeta({
	title: "About the founder | HomeFront Realty Group",
	description,
	path: "/about",
});

export default function AboutPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">About the founder</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					Kienan Wubs is the founder of HomeFront Realty Group and TheHomeFront.ai. He is a retired U.S. Marine with an MBA, a licensed California general contractor (CSLB #1105949), and a licensed California real estate agent (REALTOR®).
				</p>
				<ContactTiles offer="general" layout="row" className="mt-4" />
				<Image
					src="/photos/team-four.jpg"
					width={1728}
					height={1296}
					quality={90}
					sizes="(min-width: 768px) 720px, 100vw"
					alt="The four members of the HomeFront real estate team"
					priority
					className="mt-4 h-auto w-full rounded-[18px]"
				/>
				<h2 className="mt-6 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Background</h2>
				<ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-[#3e5166]">
					<li>U.S. Marine (Ret.)</li>
					<li>MBA</li>
					<li>Licensed California general contractor, CSLB #1105949</li>
					<li>California REALTOR®</li>
				</ul>
				<p className="mt-4 text-[15px] leading-relaxed text-[#3e5166]">
					HomeFront Realty Group serves North San Diego County — Fallbrook, Temecula, Oceanside, and nearby — and military families, including Camp Pendleton.
				</p>
				<p className="mt-2 text-[15px] leading-relaxed text-[#3e5166]">
					The mission of TheHomeFront.ai is to build a nationwide home buyer network.
				</p>
				<div className="mt-8">
					<TeamSection founderCredentials={founderCredentialLines()} />
				</div>
				<p className="mt-6 text-sm">
					<Link href="/consultation" className="font-bold text-[#1f6fa8] underline">Request a free consultation</Link>
				</p>
			</main>
		</MarketingPage>
	);
}
