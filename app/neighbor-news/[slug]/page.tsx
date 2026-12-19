import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import HomeWorthCta from "@/components/site/HomeWorthCta";
import OrganicPage from "@/components/site/OrganicPage";
import { homeDisplay } from "@/components/site/homeFont";
import {
	NEIGHBOR_NEWS,
	NEIGHBOR_NEWS_WORTH_CTA,
	neighborNewsBySlug,
	neighborNewsDescription,
	neighborNewsHeadline,
	neighborNewsJsonLd,
	neighborNewsPath,
	neighborNewsStaticSlugs,
} from "@/lib/neighborNews";
import { pageMeta } from "@/lib/pageMeta";

export const dynamicParams = false;

export function generateStaticParams() {
	return neighborNewsStaticSlugs(NEIGHBOR_NEWS);
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const entry = neighborNewsBySlug(slug);
	if (!entry) return { title: "Neighbor News | HomeFront", robots: { index: false, follow: false } };
	return pageMeta({
		title: `${neighborNewsHeadline(entry)} | HomeFront`,
		description: neighborNewsDescription(entry),
		path: neighborNewsPath(entry.slug),
	});
}

export default async function NeighborNewsEntryPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const entry = neighborNewsBySlug(slug);
	if (!entry) notFound();
	const facts = [
		entry.beds != null ? `${entry.beds} beds` : null,
		entry.baths != null ? `${entry.baths} baths` : null,
		entry.sqft != null ? `${entry.sqft.toLocaleString("en-US")} sq ft` : null,
		entry.lotAcres != null ? `${entry.lotAcres} acres` : null,
	].filter((item): item is string => Boolean(item));
	return (
		<OrganicPage>
			<ContactTrackingReady />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(neighborNewsJsonLd(entry)) }} />
			<main className="mx-auto max-w-3xl px-4 pb-8 pt-4 md:px-8 md:pt-8">
				<p className="text-sm font-bold">
					<Link href="/neighbor-news" className="inline-flex min-h-11 items-center text-white underline underline-offset-2">
						← Neighbor News
					</Link>
				</p>
				<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">
					{entry.kind === "just-sold" ? "Just sold" : "Listed"}
				</p>
				<h1 className={`${homeDisplay.className} mt-2 text-[30px] leading-[1.1] font-extrabold tracking-[-0.04em] text-white md:text-[40px]`}>
					{neighborNewsHeadline(entry)}
				</h1>
				<section className="relative mt-6 overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-5">
					<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
					<p className="text-lg font-bold text-white">
						{entry.streetAddress}
						<br />
						{entry.city}, {entry.state}
						{entry.zip ? ` ${entry.zip}` : ""}
					</p>
					{entry.priceLabel ? <p className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] text-[#fbbf24]">{entry.priceLabel}</p> : null}
					{entry.eventDate ? <p className="mt-1 text-sm text-[#cbd5e1]">{entry.eventDate}</p> : null}
					{facts.length > 0 ? <p className="mt-3 text-sm font-semibold text-white">{facts.join(" · ")}</p> : null}
					<p className="mt-3 text-base leading-relaxed text-[#e2e8f0]">{entry.summary}</p>
				</section>
				{entry.neighborhoodNotes.length > 0 ? (
					<section className="mt-8">
						<h2 className="text-[24px] font-semibold tracking-[-0.02em] text-white">Neighborhood notes</h2>
						<ul className="mt-3 grid gap-2 text-[15px] leading-relaxed text-[#e2e8f0]">
							{entry.neighborhoodNotes.map((note) => (
								<li key={note} className="flex gap-2">
									<span aria-hidden="true" className="text-[#38bdf8]">
										•
									</span>
									<span>{note}</span>
								</li>
							))}
						</ul>
					</section>
				) : null}
				<HomeWorthCta label={NEIGHBOR_NEWS_WORTH_CTA} />
			</main>
		</OrganicPage>
	);
}
