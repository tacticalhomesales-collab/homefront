import Image from "next/image";
import { HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST } from "@/lib/homeIntro";
import HeroActions from "./HeroActions";
import { homeDisplay } from "./homeFont";

function TrustLine({ text }: { text: string }) {
	return (
		<>
			<span className="hf-trust-stars mb-1 block text-[15px] leading-none tracking-[0.18em]" role="img" aria-label="5 star reviews">
				★★★★★
			</span>
			{text}
		</>
	);
}

/** Team photo already on the site. It is not faded in, so it can paint immediately. */
export default function HomeHero() {
	return (
		<section className="hf-hero flex flex-col overflow-hidden bg-[#101c2e] max-md:h-[100svh] max-md:max-h-[100svh]">
			<div className="relative shrink-0 pt-[max(4.25rem,calc(env(safe-area-inset-top)+3rem))]">
				<div className="relative aspect-[4/3] w-full">
					<Image src="/photos/team-four.jpg" alt="The four members of the HomeFront real estate team" fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-contain object-top" />
				</div>
			</div>
			<div className="flex min-h-0 flex-1 flex-col items-center justify-start bg-[#101c2e] px-5 pt-2 pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-center md:px-10 md:pt-8 md:pb-28">
				<div className="mx-auto flex w-full max-w-xl flex-col items-center">
					<p className="hf-hero-in hf-hero-eyebrow text-[12px] font-semibold tracking-[0.18em] text-white uppercase sm:text-[13px] sm:tracking-[0.22em]">North San Diego County</p>
					<h1
						className={`${homeDisplay.className} hf-lux-slide hf-hero-title mt-2 max-w-[22rem] text-[34px] leading-[1.02] text-white md:mt-4 md:max-w-md md:text-6xl md:leading-[0.98]`}
					>
						{HOME_HEADLINE.split(". ").map((line, index, lines) => (
							<span key={line}>
								{index === 0 ? `${line}.` : line}
								{index < lines.length - 1 ? <br /> : null}
							</span>
						))}
					</h1>
					<p className="hf-hero-in hf-hero-d1 mt-2 max-w-sm text-[14px] leading-snug text-white md:mt-4 md:text-[15px] md:leading-relaxed">{HOME_SUBTEXT}</p>
					<p className="hf-hero-in hf-hero-d1 mt-1.5 max-w-sm text-[12px] leading-snug text-white sm:text-[13px] md:mt-3">
						<TrustLine text={HOME_TRUST} />
					</p>
					<HeroActions />
				</div>
			</div>
		</section>
	);
}
