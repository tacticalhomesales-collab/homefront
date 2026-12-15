import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketingPage from "@/components/site/MarketingPage";
import VaAssumableLead from "@/components/site/VaAssumableLead";
import { pageMeta } from "@/lib/pageMeta";
import {
	BUYER_TEAM_PHOTO_HEIGHT,
	BUYER_TEAM_PHOTO_JPEG,
	BUYER_TEAM_PHOTO_WEBP,
	BUYER_TEAM_PHOTO_WIDTH,
} from "@/lib/buyerLanding";
import { VA_ASSUMABLE_PATH, VA_PAGE } from "@/lib/vaAssumable";

export const metadata: Metadata = {
	...pageMeta({
		title: VA_PAGE.title,
		description: VA_PAGE.description,
		path: VA_ASSUMABLE_PATH,
	}),
	robots: { index: true, follow: true },
};

export default function VaAssumableLoansPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 pb-10 pt-1 md:px-8 md:pt-6">
				<h1 className="text-[24px] font-bold leading-none tracking-[-0.03em] text-[#1f6fa8] sm:text-[32px] sm:leading-[1.15]">{VA_PAGE.h1}</h1>
				<p className="mt-1 text-[15px] font-semibold leading-tight text-[#14233a]">{VA_PAGE.hook}</p>
				<p className="mt-0.5 text-[13px] leading-tight text-[#3e5166]">
					Source:{" "}
					<a href={VA_PAGE.pmmsHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
						{VA_PAGE.pmmsLink}
					</a>
					{VA_PAGE.pmmsNote}
				</p>
				<p className="mt-0.5 text-[13px] leading-tight text-[#3e5166]">{VA_PAGE.disclaimer}</p>
				<VaAssumableLead />
				<ul className="mt-6 grid max-w-lg gap-1.5 text-[15px] leading-snug text-[#14233a]">
					{VA_PAGE.bullets.map((item) => (
						<li key={item} className="flex gap-2">
							<span aria-hidden="true" className="text-[#1f6fa8]">•</span>
							<span>{item}</span>
						</li>
					))}
				</ul>
				<div className="mt-4 max-w-lg divide-y divide-[rgba(20,35,58,0.14)] border-y border-[rgba(20,35,58,0.14)]">
					{VA_PAGE.faqs.map((item) => (
						<details key={item.q} className="group">
							<summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-bold text-[#14233a] [&::-webkit-details-marker]:hidden">
								{item.q}
								<span aria-hidden="true" className="text-xl leading-none text-[#1f6fa8] group-open:rotate-45">+</span>
							</summary>
							<p className="pb-3 text-[15px] leading-snug text-[#3e5166]">{item.a}</p>
						</details>
					))}
				</div>
				<figure className="mt-6 max-w-lg">
					<TeamPhoto />
					<figcaption className="mt-2 text-sm leading-snug text-[#3e5166]">{VA_PAGE.photoCaption}</figcaption>
				</figure>
				<section className="mt-6 max-w-lg">
					<h2 className="text-sm font-bold text-[#14233a]">Sources</h2>
					<ul className="mt-1 grid gap-1 text-sm leading-snug">
						{VA_PAGE.sources.map((source) => (
							<li key={source.href}>
								<a href={source.href} className="font-bold text-[#1f6fa8] underline underline-offset-2" rel="noopener noreferrer">
									{source.label}
								</a>
							</li>
						))}
					</ul>
				</section>
			</main>
		</MarketingPage>
	);
}

function TeamPhoto() {
	return (
		<picture>
			<source srcSet={BUYER_TEAM_PHOTO_WEBP} type="image/webp" />
			<img
				src={BUYER_TEAM_PHOTO_JPEG}
				alt="The four members of the HomeFront real estate team"
				width={BUYER_TEAM_PHOTO_WIDTH}
				height={BUYER_TEAM_PHOTO_HEIGHT}
				loading="lazy"
				decoding="async"
				sizes="(min-width: 768px) 512px, 100vw"
				className="h-auto w-full max-w-lg rounded-[18px]"
			/>
		</picture>
	);
}
