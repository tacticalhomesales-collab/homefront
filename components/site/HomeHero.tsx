import Image from "next/image";
import { HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST } from "@/lib/homeIntro";
import type { HeroPhoto } from "@/lib/heroOptions";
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

function HeroCopy({ compact = false }: { compact?: boolean }) {
	return (
		<div className={`mx-auto flex w-full max-w-xl flex-col items-center ${compact ? "" : "hf-hero-copy"}`}>
			<p className="hf-hero-in hf-hero-eyebrow text-[12px] font-semibold tracking-[0.18em] text-white uppercase sm:text-[13px] sm:tracking-[0.22em]">North San Diego County</p>
			<h1
				className={`${homeDisplay.className} hf-lux-slide hf-hero-title ${compact ? "mt-1 text-[32px]" : "mt-2 text-[34px] md:mt-4"} max-w-[22rem] leading-[1.02] text-white md:max-w-md md:text-6xl md:leading-[0.98]`}
				style={{ textShadow: compact ? "none" : "0 2px 16px rgba(0, 0, 0, 0.55)" }}
			>
				{HOME_HEADLINE.split(". ").map((line, index, lines) => (
					<span key={line}>
						{index === 0 ? `${line}.` : line}
						{index < lines.length - 1 ? <br /> : null}
					</span>
				))}
			</h1>
			<p className={`hf-hero-in hf-hero-d1 ${compact ? "mt-1" : "mt-2 md:mt-4"} max-w-sm text-[14px] leading-snug text-white md:text-[15px] md:leading-relaxed`}>{HOME_SUBTEXT}</p>
			<p className={`hf-hero-in hf-hero-d1 ${compact ? "mt-1" : "mt-1.5 md:mt-3"} max-w-sm text-[12px] leading-snug text-white sm:text-[13px]`}>
				<TrustLine text={HOME_TRUST} />
			</p>
			<HeroActions compact={compact} />
		</div>
	);
}

/**
 * Full-viewport hero. The photo is not faded in, so it can paint immediately.
 * Source: https://www.pexels.com/photo/exterior-of-a-modern-villa-13752348/
 * Gustavo Galeano Maz, Pexels License, commercial use, no attribution required.
 */
export default function HomeHero({ photo = null }: { photo?: HeroPhoto | null }) {
	const src = photo?.src ?? "/photos/hero-luxury.jpg";
	const alt = photo?.alt ?? "A modern glass house at dusk with warm interior light";
	const focus = photo?.focus ?? "center";
	if (!photo || photo.id === "team") {
		return (
			<section className="hf-hero flex flex-col overflow-hidden bg-[#101c2e] max-md:h-[100svh] max-md:max-h-[100svh]">
				<div className="relative shrink-0 pt-[max(4.25rem,calc(env(safe-area-inset-top)+3rem))]">
					<div className="relative aspect-[4/3] w-full">
						<Image src={photo?.src ?? "/photos/team-four.jpg"} alt={photo?.alt ?? "The four members of the HomeFront real estate team"} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-contain object-top" />
					</div>
				</div>
				<div className="flex min-h-0 flex-1 flex-col items-center justify-start bg-[#101c2e] px-5 pt-2 pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-center">
					<HeroCopy compact />
				</div>
			</section>
		);
	}
	if (photo?.layout === "panel") {
		return (
			<section className="hf-hero flex h-[100svh] max-h-[100svh] flex-col overflow-hidden bg-[#101c2e]">
				<div className="relative h-[36svh] shrink-0">
					<div className="absolute inset-x-0 top-16 bottom-0">
						<Image src={src} alt={alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: focus }} />
					</div>
					<div className="hf-hero-panel-shade pointer-events-none absolute inset-0" />
				</div>
				<div className="flex min-h-0 flex-1 flex-col items-center justify-start bg-[#101c2e] px-5 pt-2.5 pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-center">
					<HeroCopy compact />
				</div>
			</section>
		);
	}
	return (
		<section className="hf-hero relative flex min-h-[100svh] flex-col justify-end overflow-hidden max-md:h-[100svh] max-md:max-h-[100svh]">
			<Image src={src} alt={alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: focus }} />
			<div className="hf-hero-shade pointer-events-none absolute inset-0" />
			<div className="relative z-10 px-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-center md:px-10 md:pb-28">
				<HeroCopy />
			</div>
		</section>
	);
}
