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
				<p className="mt-1 text-[14px] leading-tight text-[#3e5166]">{VA_PAGE.intro}</p>
				<p className="mt-0.5 text-[13px] leading-tight text-[#3e5166]">{VA_PAGE.disclaimer}</p>
				<VaAssumableLead />
				{VA_PAGE.sections.map((section) => (
					<section key={section.heading} className="mt-8 max-w-3xl">
						<h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[#1f6fa8]">{section.heading}</h2>
						{section.paragraphs.map((paragraph) => (
							<p key={paragraph} className="mt-2 text-base leading-relaxed text-[#3e5166]">
								{paragraph}
							</p>
						))}
						{section.heading === "How HomeFront helps" ? <TeamPhoto /> : null}
					</section>
				))}
				<section className="mt-8">
					<h2 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[#1f6fa8]">Sources</h2>
					<ul className="mt-2 grid gap-3 text-sm leading-snug text-[#3e5166]">
						{VA_PAGE.sources.map((source) => (
							<li key={source.href}>
								<a href={source.href} className="font-bold text-[#1f6fa8] underline underline-offset-2" rel="noopener noreferrer">
									{source.label}
								</a>
								<span>. {source.note}</span>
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
				className="mt-4 h-auto w-full max-w-lg rounded-[18px]"
			/>
		</picture>
	);
}
