"use client";

import Image from "next/image";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { HERO_DRAFTS, type HeroDraft, type HeroDraftId } from "@/lib/heroDrafts";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";
import HeroActions from "./HeroActions";
import { homeDisplay, luxurySerif } from "./homeFont";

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

function LuxActions({ tone }: { tone: "ink" | "light" }) {
	const line = tone === "ink" ? "border-[#14233a]/55 text-[#14233a]" : "border-white/75 text-white";
	return (
		<div className="hf-lux-in hf-lux-d3 mt-8 w-full max-w-sm">
			<div className="grid grid-cols-2 gap-3">
				<a href="/consultation?offer=seller" onClick={(event) => { event.currentTarget.href = consultationOfferHref("seller", window.location.search); }} className={`flex min-h-11 items-center justify-center rounded-full border bg-transparent px-3 text-[13px] font-medium tracking-[0.12em] uppercase ${line}`}>Sell with us</a>
				<a href="/consultation?offer=buyer" onClick={(event) => { event.currentTarget.href = consultationOfferHref("buyer", window.location.search); }} className={`flex min-h-11 items-center justify-center rounded-full border bg-transparent px-3 text-[13px] font-medium tracking-[0.12em] uppercase ${line}`}>Buy with us</a>
			</div>
			<div className="mt-3 grid grid-cols-2 gap-3">
				<a href={smsHref(SMS_DRAFTS.general)} data-hf-text-us="" onClick={(event) => onTextUsClick(SMS_DRAFTS.general, event)} className={`flex min-h-11 items-center justify-center text-[13px] font-semibold tracking-[0.14em] uppercase ${tone === "ink" ? "text-[#102033]" : "text-white"}`}>Text us</a>
				<a href={telHref(TEAM_LINE_DIGITS)} onClick={onCallUsClick} aria-label="Call (442) 436-8161" className={`flex min-h-11 items-center justify-center text-[13px] font-semibold tracking-[0.04em] ${tone === "ink" ? "text-[#102033]" : "text-white"}`}>Call (442) 436-8161</a>
			</div>
		</div>
	);
}

function LuxuryHero({ draft }: { draft: HeroDraft }) {
	const dark = draft.layout === "lux-dark";
	const display = dark ? homeDisplay.className : luxurySerif.className;
	const ink = dark ? "text-white" : "text-[#14233a]";
	const mute = dark ? "text-white/80" : "text-[#14233a]/80";
	return (
		<section className={`hf-hero relative flex overflow-hidden ${dark ? "flex-col justify-end" : "flex-col justify-start"}`}>
			<Image src={draft.image} alt={draft.alt} fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover" style={{ objectPosition: draft.focus || "center" }} />
			<div className={`${dark ? "hf-lux-dark" : "hf-lux-light"} pointer-events-none absolute inset-0`} />
			<div className={`relative z-10 px-6 ${dark ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : "pt-32 pb-10"} md:px-12`}>
				<div className={`mx-auto flex w-full max-w-xl flex-col ${dark ? "items-center text-center" : "items-start text-left"}`}>
					<p className={`hf-lux-in text-[11px] font-medium tracking-[0.32em] text-[#b08968] uppercase ${dark ? "hf-lux-shadow" : ""}`}>North San Diego County</p>
					<h1 className={`${display} hf-lux-slide mt-4 max-w-md text-[46px] leading-[0.95] font-medium tracking-[-0.03em] ${ink} md:text-7xl ${dark ? "hf-lux-shadow" : ""}`}>
						{draft.headline.split("\n").map((line, index, lines) => (
							<span key={line}>{line}{index < lines.length - 1 ? <br /> : null}</span>
						))}
					</h1>
					<p className={`hf-lux-in hf-lux-d2 mt-5 max-w-sm text-[15px] leading-relaxed ${mute}`}>{draft.subtext}</p>
					<p className={`hf-lux-in hf-lux-d2 mt-3 max-w-sm text-[12px] leading-relaxed tracking-wide ${mute}`}>{draft.trust}</p>
					<LuxActions tone={dark ? "light" : "ink"} />
				</div>
			</div>
		</section>
	);
}

/** Preview-only alternates. The default hero stays in HomeHero. */
export default function HeroDraftView({ id }: { id: HeroDraftId }) {
	const draft = HERO_DRAFTS[id];
	if (draft.layout === "lux-light" || draft.layout === "lux-dark") return <LuxuryHero draft={draft} />;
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
