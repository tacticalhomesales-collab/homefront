import Image from "next/image";
import { HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST } from "@/lib/homeIntro";
import HeroActions from "./HeroActions";
import { homeDisplay } from "./homeFont";

/**
 * Full-viewport hero. The photo is the LCP element: it is not faded in.
 * Source: https://www.pexels.com/photo/modern-house-facade-with-glowing-lights-at-dusk-4626268/
 * Pexels License, commercial use, no attribution required.
 */
export default function HomeHero() {
	return (
		<section className="hf-hero relative flex flex-col justify-end overflow-hidden">
			<Image
				src="/photos/hero-dusk.jpg"
				alt="Modern brick home at dusk with warm light in the windows"
				fill
				priority
				fetchPriority="high"
				quality={60}
				sizes="100vw"
				className="object-cover object-center"
			/>
			<div className="hf-hero-shade pointer-events-none absolute inset-0" />
			<div className="relative z-10 px-4 pt-24 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:px-10 md:pb-28">
				<div className="mx-auto w-full max-w-6xl">
					<h1
						className={`${homeDisplay.className} hf-hero-in hf-hero-title max-w-xl text-[36px] leading-[1.05] text-white md:text-6xl`}
						style={{ textShadow: "0 2px 16px rgba(0,0,0,0.45)" }}
					>
						{HOME_HEADLINE.split(". ").map((line, index, lines) => (
							<span key={line}>
								{index === 0 ? `${line}.` : line}
								{index < lines.length - 1 ? <br /> : null}
							</span>
						))}
					</h1>
					<p className="hf-hero-in hf-hero-d1 mt-3 max-w-md text-base leading-snug text-white md:text-lg">{HOME_SUBTEXT}</p>
					<p className="hf-hero-in hf-hero-d1 mt-2 max-w-md text-[13px] leading-snug text-white/90">{HOME_TRUST}</p>
					<HeroActions />
				</div>
			</div>
		</section>
	);
}
