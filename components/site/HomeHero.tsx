import Image from "next/image";
import { HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST } from "@/lib/homeIntro";
import type { HeroPhoto } from "@/lib/heroOptions";
import HeroActions from "./HeroActions";
import { homeDisplay } from "./homeFont";

function TrustLine({ text }: { text: string }) {
	const parts = text.split("★★★★★");
	if (parts.length < 2) return text;
	return (
		<>
			{parts[0]}
			<span className="hf-trust-stars">★★★★★</span>
			{parts[1]}
		</>
	);
}

function HeroCopy({ compact = false }: { compact?: boolean }) {
	return (
		<div className={`mx-auto flex w-full max-w-xl flex-col items-center ${compact ? "" : "hf-hero-copy"}`}>
			<p className="hf-hero-in hf-hero-eyebrow text-[13px] font-semibold tracking-[0.22em] text-white uppercase">North San Diego County</p>
			<h1
				className={`${homeDisplay.className} hf-lux-slide hf-hero-title ${compact ? "mt-2 text-[34px]" : "mt-4 text-[40px]"} max-w-md leading-[0.98] text-white md:text-6xl`}
				style={{ textShadow: compact ? "none" : "0 2px 16px rgba(0, 0, 0, 0.55)" }}
			>
				{HOME_HEADLINE.split(". ").map((line, index, lines) => (
					<span key={line}>
						{index === 0 ? `${line}.` : line}
						{index < lines.length - 1 ? <br /> : null}
					</span>
				))}
			</h1>
			<p className={`hf-hero-in hf-hero-d1 ${compact ? "mt-2" : "mt-4"} max-w-sm text-[15px] leading-relaxed text-white`}>{HOME_SUBTEXT}</p>
			<p className={`hf-hero-in hf-hero-d1 ${compact ? "mt-2" : "mt-3"} max-w-sm text-[13px] leading-relaxed text-white`}>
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
	if (photo?.layout === "panel") {
		return (
			<section className="hf-hero flex flex-col justify-start overflow-hidden bg-[#101c2e]">
				<div className="relative h-[55svh] shrink-0">
					<Image src={src} alt={alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: focus }} />
					<div className="hf-hero-panel-shade pointer-events-none absolute inset-0" />
				</div>
				<div className="flex flex-1 flex-col items-center justify-center bg-[#101c2e] px-5 pt-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-center">
					<HeroCopy compact />
				</div>
			</section>
		);
	}
	return (
		<section className="hf-hero relative flex flex-col justify-end overflow-hidden">
			<Image src={src} alt={alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: focus }} />
			<div className="hf-hero-shade pointer-events-none absolute inset-0" />
			<div className="relative z-10 px-5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] text-center md:px-10 md:pb-28">
				<HeroCopy />
			</div>
		</section>
	);
}
