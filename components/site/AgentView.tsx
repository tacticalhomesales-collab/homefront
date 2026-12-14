import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketingPage from "@/components/site/MarketingPage";
import AgentContact from "@/components/site/AgentContact";
import { BreadcrumbJsonLd, PersonJsonLd } from "@/components/seo/JsonLd";
import { pageMeta } from "@/lib/pageMeta";
import { ROSTER, formatPhone } from "@/lib/site/roster";

export function agentMetadata(id: string): Metadata {
	const member = ROSTER.find((item) => item.id === id);
	if (!member) return {};
	const description = member.id === "kienan"
		? "Kienan Wubs leads HomeFront Realty Group in Fallbrook, North County San Diego."
		: member.bio[0];
	return pageMeta({
		title: `${member.name} | HomeFront Realty Group`,
		description,
		path: `/team/${member.id}`,
	});
}

export default function AgentView({ id }: { id: string }) {
	const member = ROSTER.find((item) => item.id === id);
	if (!member) notFound();
	return (
		<MarketingPage>
			<BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Team", path: "/team" }, { name: member.name, path: `/team/${member.id}` }]} />
			<PersonJsonLd name={member.name} path={`/team/${member.id}`} image={member.photo} telephone={`+1${member.phone}`} />
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<p className="text-sm font-bold">
					<Link href="/team" className="text-[#1f6fa8] underline underline-offset-2">
						Back to the team
					</Link>
				</p>
				<div className="mt-4 flex gap-4">
					<Image
						src={member.photo}
						alt={`Portrait of ${member.name}`}
						width={96}
						height={96}
						className="h-24 w-24 rounded-full object-cover"
					/>
					<div>
						<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">{member.name}</h1>
						<p className="mt-1 text-sm font-semibold text-[#3e5166]">{member.title}</p>
						<p className="text-sm text-[#3e5166]">{member.license}</p>
						<p className="text-sm font-semibold text-[#14233a]">{formatPhone(member.phone)}</p>
					</div>
				</div>
				{member.bio.map((paragraph) => (
					<p key={paragraph.slice(0, 40)} className="mt-4 text-base leading-relaxed text-[#3e5166]">
						{paragraph}
					</p>
				))}
				<p className="mt-4 text-[15px] font-semibold text-[#14233a]">Brokered by Stemmerman Realty Group.</p>
				<AgentContact phone={member.phone} />
				<p className="mt-6 text-sm font-bold">
					<Link href="/areas" className="text-[#1f6fa8] underline underline-offset-2">
						Browse areas
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/" className="text-[#1f6fa8] underline underline-offset-2">
						Back to home
					</Link>
				</p>
			</main>
		</MarketingPage>
	);
}
