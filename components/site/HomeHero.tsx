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

/**
 * Full-viewport hero. The photo is not faded in, so it can paint immediately.
 * Source: https://www.pexels.com/photo/exterior-of-a-modern-villa-13752348/
 * Gustavo Galeano Maz, Pexels License, commercial use, no attribution required.
 */
export default function HomeHero() {
	return (
		<section className="hf-hero relative flex min-h-[100svh] flex-col justify-end overflow-hidden max-md:h-[100svh] max-md:max-h-[100svh]">
			<Image
				src="/photos/hero-luxury.jpg"
				alt="A modern glass house at dusk with warm interior light"
				fill
				priority
				fetchPriority="high"
				quality={60}
				sizes="100vw"
				className="object-cover object-center"
			/>
			<div className="hf-hero-shade pointer-events-none absolute inset-0" />
			<div className="relative z-10 px-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-center md:px-10 md:pb-28">
				<div className="hf-hero-copy mx-auto flex w-full max-w-xl flex-col items-center">
					<p className="hf-hero-in hf-hero-eyebrow text-[12px] font-semibold tracking-[0.18em] text-white uppercase sm:text-[13px] sm:tracking-[0.22em]">North San Diego County</p>
					<h1
						className={`${homeDisplay.className} hf-lux-slide hf-hero-title mt-2 max-w-[22rem] text-[34px] leading-[1.02] text-white md:mt-4 md:max-w-md md:text-6xl md:leading-[0.98]`}
						style={{ textShadow: "0 2px 16px rgba(0, 0, 0, 0.55)" }}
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
