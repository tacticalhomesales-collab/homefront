import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import HomeWorthCta from "@/components/site/HomeWorthCta";
import NeighborNewsAlertForm from "@/components/site/NeighborNewsAlertForm";
import OrganicPage from "@/components/site/OrganicPage";
import { homeDisplay } from "@/components/site/homeFont";
import {
	NEIGHBOR_NEWS,
	NEIGHBOR_NEWS_HUB_DESCRIPTION,
	NEIGHBOR_NEWS_HUB_TITLE,
	NEIGHBOR_NEWS_WORTH_CTA,
	neighborNewsHeadline,
	neighborNewsPath,
} from "@/lib/neighborNews";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: `${NEIGHBOR_NEWS_HUB_TITLE} | HomeFront`,
	description: NEIGHBOR_NEWS_HUB_DESCRIPTION,
	path: "/neighbor-news",
});

export default function NeighborNewsIndexPage() {
	return (
		<OrganicPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 pb-8 pt-4 md:px-8 md:pt-8">
				<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">HomeFront Realty Group</p>
				<h1 className={`${homeDisplay.className} mt-2 text-[32px] leading-[1.08] font-extrabold tracking-[-0.04em] text-white md:text-[42px]`}>
					{NEIGHBOR_NEWS_HUB_TITLE}
				</h1>
				<p className="mt-3 max-w-2xl text-base leading-relaxed text-[#cbd5e1]">
					When a nearby home lists or sells, its street address can live here with a short neighborhood note. Until those updates are posted, start with what your own home may be worth.
				</p>
				<HomeWorthCta label={NEIGHBOR_NEWS_WORTH_CTA} />
				{NEIGHBOR_NEWS.length > 0 ? (
					<ul className="mt-6 grid gap-3">
						{NEIGHBOR_NEWS.map((entry) => (
							<li key={entry.slug}>
								<Link
									href={neighborNewsPath(entry.slug)}
									className="relative block overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-4"
								>
									<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
									<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">
										{entry.kind === "just-sold" ? "Just sold" : "Listed"}
									</p>
									<h2 className="mt-2 text-lg font-bold text-white">{neighborNewsHeadline(entry)}</h2>
									<p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">{entry.summary}</p>
								</Link>
							</li>
						))}
					</ul>
				) : (
					<section className="relative mt-6 overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-5">
						<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<h2 className="text-[22px] font-semibold tracking-[-0.02em] text-white">Neighborhood updates will land here</h2>
						<p className="mt-2 text-[15px] leading-relaxed text-[#cbd5e1]">
							This page stays ready for real street-address notes. No sample sales are listed. Ask for neighborhood alerts below, or check what your home may be worth now.
						</p>
					</section>
				)}
				<div className="mt-6">
					<NeighborNewsAlertForm />
				</div>
			</main>
		</OrganicPage>
	);
}
