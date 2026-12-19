"use client";

import Link from "next/link";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { HOME_KIENAN_NOTE } from "@/lib/homeIntro";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD, MARKET_REPORT_TITLE } from "@/lib/marketReport";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import { ChartIcon, FlagWatermark, IconBadge, KeyHomeIcon, ShieldStarIcon, TrendIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import Reveal from "./Reveal";
import TeamSection from "./TeamSection";

const HOME_TEAM = ["kienan", "leo", "levi", "michael", "krista"] as const;
const HOME_TEAM_NOTES = { kienan: HOME_KIENAN_NOTE } as const;
const OPTION3_CARD = "relative overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840]";
const OPTION3_CTA = "flex min-h-[52px] items-center justify-center rounded-full bg-[#1d6fa5] text-base font-bold text-white";

export default function HomeScreen({ founderCredentials }: { founderCredentials: readonly string[] }) {
	useEffect(() => {
		document.body.classList.add("hf-navy-page");
		return () => document.body.classList.remove("hf-navy-page");
	}, []);

	return (
		<>
			<div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-28 max-md:pr-[5.5rem] md:px-8 md:pt-12 md:pb-28 lg:pt-16">
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<OfferCard href="/buying" label="Homes for sale" icon={<KeyHomeIcon />} />
					<OfferCard
						href="/consultation?offer=seller"
						label="Free home estimate"
						icon={<TrendIcon />}
						onClick={(event) => {
							event.currentTarget.href = consultationOfferHref("seller", window.location.search);
						}}
					/>
					<OfferCard href="/market-report" label="Market report" icon={<ChartIcon />} />
				</div>
				<Reveal className="mt-5">
					<Link href="/market-report" className={`${OPTION3_CARD} block p-4 text-white md:p-5`}>
						<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<div className="flex items-start gap-3">
							<IconBadge>
								<ChartIcon />
							</IconBadge>
							<div className="min-w-0">
								<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">{MARKET_REPORT_PERIOD} closed sales</p>
								<h2 className={`${homeDisplay.className} mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.03em] text-white`}>{MARKET_REPORT_TITLE}</h2>
							</div>
						</div>
						<ul className="mt-4 grid gap-2 sm:grid-cols-3">
							{MARKET_REPORT_CITIES.map((city) => (
								<li key={city.id} className="rounded-[12px] border border-[#2b4568] bg-[#101c2e] px-3 py-2.5">
									<p className="text-sm font-bold text-white">{city.name}</p>
									<p className="mt-0.5 text-[15px] font-bold text-[#fbbf24]">{city.medianSalePrice}</p>
									<p className="text-[12px] text-[#cbd5e1]">{city.homesSold} homes sold</p>
								</li>
							))}
						</ul>
						<p className="mt-3 text-sm font-bold text-[#38bdf8]">See the full market update →</p>
					</Link>
				</Reveal>
				<Reveal className="mt-10 md:mt-16">
					<article className={`${OPTION3_CARD} p-6 md:p-8`}>
						<FlagWatermark />
						<span className="absolute inset-y-0 left-0 z-10 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<div className="relative z-10">
							<div className="flex items-start gap-3">
								<IconBadge tone="gold">
									<ShieldStarIcon />
								</IconBadge>
								<h2 className={`${homeDisplay.className} hf-section-title hf-on-navy`}>{HERO_SAVINGS_TITLE}</h2>
							</div>
							<p className="mt-4 max-w-3xl text-base leading-relaxed text-white">{HERO_SAVINGS_BODY}</p>
							<Link href="/find-programs" className={`mt-6 max-w-md ${OPTION3_CTA}`}>See if you qualify</Link>
							<p className="mt-4 max-w-3xl text-xs leading-snug text-[#cbd5e1]">{HERO_SAVINGS_FINE}</p>
						</div>
					</article>
				</Reveal>
				<Reveal className="mt-10 md:mt-16">
					<TeamSection founderCredentials={founderCredentials} notes={HOME_TEAM_NOTES} onNavy memberIds={HOME_TEAM} showFullTeamLink={false} />
				</Reveal>
			</div>
		</>
	);
}

function OfferCard({
	href,
	label,
	icon,
	onClick,
}: {
	href: string;
	label: string;
	icon: ReactNode;
	onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
	return (
		<a
			href={href}
			onClick={onClick}
			className={`${OPTION3_CARD} flex min-h-[92px] items-center gap-3 px-4 py-3 text-white sm:min-h-[112px] sm:flex-col sm:justify-center sm:gap-2 sm:px-3 sm:text-center`}
		>
			<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8] sm:inset-x-0 sm:inset-y-auto sm:top-0 sm:h-1 sm:w-auto" aria-hidden="true" />
			<IconBadge>{icon}</IconBadge>
			<span className="text-[15px] font-bold leading-tight">{label}</span>
		</a>
	);
}
