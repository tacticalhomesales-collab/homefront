import Link from "next/link";
import ContactTiles from "@/components/site/ContactTiles";
import { CITY_GUIDES } from "@/lib/site/cityGuides";
import { QUALIFY_AREAS } from "@/lib/qualify/match";

const NEXT_LINKS = [
	{ href: "/buying", label: "Buying a home" },
	{ href: "/sell", label: "Selling a home" },
	{ href: "/military-va", label: "Military and VA" },
	{ href: "/team", label: "Meet the team" },
	{ href: "/areas", label: "All areas" },
] as const;

const NAV_CARD = "block rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 py-3 text-sm font-bold text-white";

export default function CityGuide({ slug }: { slug: string }) {
	const guide = CITY_GUIDES[slug];
	if (!guide) return null;
	const others = QUALIFY_AREAS.filter((area) => area.id !== slug);
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: guide.faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: { "@type": "Answer", text: faq.answer },
		})),
	};
	return (
		<section className="mt-10 border-t border-[#2b4568] pt-8" aria-labelledby={`${slug}-guide-heading`}>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
			{guide.sections.map((section, index) => (
				<div key={section.heading} className={index === 0 ? "" : "mt-6"}>
					<h2
						id={index === 0 ? `${slug}-guide-heading` : undefined}
						className="text-lg font-semibold tracking-[-0.02em] text-white"
					>
						{section.heading}
					</h2>
					<ul className="mt-2 grid gap-1.5 text-[15px] leading-snug text-white/80">
						{section.paragraphs.map((paragraph) => (
							<li key={paragraph.slice(0, 48)} className="flex gap-2">
								<span aria-hidden="true" className="text-[#38bdf8]">•</span>
								<span>{paragraph}</span>
							</li>
						))}
					</ul>
				</div>
			))}
			<div className="mt-8 border-t border-[#2b4568]">
				<h2 className="pt-4 text-[26px] font-semibold tracking-[-0.02em] text-white">Questions</h2>
				{guide.faqs.map((faq) => (
					<details key={faq.question} className="border-b border-[#2b4568] py-3">
						<summary className="cursor-pointer text-[15px] font-semibold leading-snug text-white">{faq.question}</summary>
						<p className="mt-1.5 text-[15px] leading-relaxed text-white/80">{faq.answer}</p>
					</details>
				))}
			</div>
			<nav className="mt-8" aria-label="Related pages">
				<h2 className="text-[26px] font-semibold tracking-[-0.02em] text-white">Keep going</h2>
				<ul className="mt-3 grid gap-2 sm:grid-cols-2">
					{NEXT_LINKS.map((item) => (
						<li key={item.href}>
							<Link href={item.href} className={NAV_CARD}>
								{item.label}
							</Link>
						</li>
					))}
					{others.map((area) => (
						<li key={area.id}>
							<Link href={area.path} className={NAV_CARD}>
								{area.name} homes
							</Link>
						</li>
					))}
				</ul>
			</nav>
			<ContactTiles offer="general" layout="row" onNavy />
			<Link
				href="/consultation?offer=seller"
				className="mt-4 flex min-h-11 items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-4 text-sm font-bold text-white"
			>
				What&apos;s My Home Worth?
			</Link>
		</section>
	);
}
