import Image from "next/image";
import { HERO_DRAFTS, type HeroDraft, type HeroDraftId } from "@/lib/heroDrafts";
import HeroActions from "./HeroActions";
import { homeDisplay } from "./homeFont";

function Headline({ text, className = "" }: { text: string; className?: string }) {
	const lines = text.split("\n");
	return (
		<h1 className={`${homeDisplay.className} hf-hero-title max-w-xl text-[34px] leading-[1.05] text-white md:text-6xl ${className}`}>
			{lines.map((line, index) => (
				<span key={line}>
					{line}
					{index < lines.length - 1 ? <br /> : null}
				</span>
			))}
		</h1>
	);
}

function CenteredBeach({ draft }: { draft: HeroDraft }) {
	return (
		<section className="hf-hero relative flex flex-col justify-end overflow-hidden">
			<Image src={draft.image} alt={draft.alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: draft.focus || "center" }} />
			<div className="hf-hero-shade pointer-events-none absolute inset-0" />
			<div className="relative z-10 px-4 pt-28 pb-[calc(5.75rem+env(safe-area-inset-bottom))] text-center md:px-10 md:pb-28">
				<div className="mx-auto flex w-full max-w-3xl flex-col items-center">
					<Headline text={draft.headline} className="hf-hero-in" />
					<p className="hf-hero-in hf-hero-d1 mt-3 max-w-md text-base leading-snug text-white md:text-lg">{draft.subtext}</p>
					<p className="hf-hero-in hf-hero-d1 mt-2 max-w-md text-[13px] leading-snug text-white/90">{draft.trust}</p>
					<HeroActions className="mx-auto" />
				</div>
			</div>
		</section>
	);
}

/** Preview-only alternates. The default hero stays in HomeHero. */
export default function HeroDraftView({ id }: { id: HeroDraftId }) {
	const draft = HERO_DRAFTS[id];
	if (draft.layout === "center") return <CenteredBeach draft={draft} />;
	if (draft.layout === "split") {
		return (
			<section className="flex min-h-[100svh] flex-col bg-[#0e1c33]">
				<div className="px-4 pt-28 pb-5 md:px-10">
					<div className="mx-auto w-full max-w-6xl">
						<Headline text={draft.headline} />
						<p className="mt-3 max-w-md text-base leading-snug text-white/90 md:text-lg">{draft.subtext}</p>
						<p className="mt-2 max-w-md text-[13px] leading-snug text-white/90">{draft.trust}</p>
						<HeroActions />
					</div>
				</div>
				<div className="relative min-h-[220px] flex-1">
					<Image src={draft.image} alt={draft.alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover object-center" />
				</div>
			</section>
		);
	}

	const shade = id === "a" ? "hf-draft-bright-shade" : "hf-draft-warm-shade";
	return (
		<section className="hf-hero relative flex flex-col justify-end overflow-hidden">
			<Image src={draft.image} alt={draft.alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover object-center" />
			<div className={`${shade} pointer-events-none absolute inset-0`} />
			<div className="relative z-10 px-4 pt-28 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:px-10 md:pb-28">
				<div className="mx-auto w-full max-w-6xl">
					<Headline text={draft.headline} />
					<p className="mt-3 max-w-md text-base leading-snug text-white md:text-lg">{draft.subtext}</p>
					<p className="mt-2 max-w-md text-[13px] leading-snug text-white/90">{draft.trust}</p>
					<HeroActions />
				</div>
			</div>
		</section>
	);
}
