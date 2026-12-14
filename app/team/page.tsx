import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { pageMeta } from "@/lib/pageMeta";
import { ROSTER, formatPhone } from "@/lib/site/roster";

export const metadata: Metadata = pageMeta({
	title: "The HomeFront team | North County San Diego",
	description: "Meet Kienan Wubs, Leo Corda, Levi Cueto, and Michael Mariande of HomeFront Realty Group, brokered by Stemmerman Realty Group.",
	path: "/team",
});

export default function TeamPage() {
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Team", path: "/team" }]} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">The team</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					HomeFront Realty Group is a veteran-led team in Fallbrook, brokered by Stemmerman Realty Group. Choose an agent to read a short bio and text or call that person.
				</p>
				<ul className="mt-6 grid gap-3">
					{ROSTER.map((member) => (
						<li key={member.id}>
							<Link href={`/team/${member.id}`} className="block rounded-[18px] border border-[rgba(20,35,58,0.14)] bg-white p-4">
								<div className="flex gap-3">
									<Image src={member.photo} alt="" width={72} height={72} className="h-[72px] w-[72px] rounded-full object-cover" />
									<div>
										<h2 className="text-lg font-bold text-[#14233a]">{member.name}</h2>
										<p className="text-sm font-semibold text-[#3e5166]">{member.title}</p>
										<p className="text-sm text-[#3e5166]">{member.license}</p>
										<p className="text-sm font-semibold text-[#14233a]">{formatPhone(member.phone)}</p>
									</div>
								</div>
								<p className="mt-3 text-sm leading-relaxed text-[#3e5166]">{member.note}</p>
								<p className="mt-3 text-sm font-bold text-[#1f6fa8]">View profile</p>
							</Link>
						</li>
					))}
				</ul>
				<ContactTiles offer="general" />
			</main>
		</MarketingPage>
	);
}
