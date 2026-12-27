"use client";

import type { ReactNode } from "react";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { ChatBubbleIcon, PhoneHandsetIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import BuyerVideo from "./BuyerVideo";
import NavyPageClass from "./NavyPageClass";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

export const BUYER_LANDING_FOOTER =
	"Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224";

export function BuyerHero({ lineOne, lineTwo }: { lineOne: string; lineTwo: string }) {
	return (
		<h1 className={`${homeDisplay.className} text-center text-[24px] leading-[1.02] text-white md:text-6xl md:leading-[0.98]`}>
			{lineOne}
			<br />
			<span className="text-[#38bdf8]">{lineTwo}</span>
		</h1>
	);
}

export function BuyerCheckLines({ lines }: { lines: readonly string[] }) {
	return (
		<ul className="mt-2 space-y-0.5">
			{lines.map((line) => (
				<li key={line} className="flex items-start gap-1.5 text-[13px] font-medium leading-snug text-slate-200">
					<span className="font-extrabold text-[#38bdf8]" aria-hidden="true">
						✓
					</span>
					<span>{line}</span>
				</li>
			))}
		</ul>
	);
}

export function BuyerWhatYouGet({ heading, points }: { heading: string; points: readonly string[] }) {
	return (
		<section className="mt-3 text-white" data-hf-buyer-offer="">
			<h2 className="text-[15px] font-extrabold leading-tight text-white">{heading}</h2>
			<ul className="mt-2 space-y-1.5">
				{points.map((point) => (
					<li key={point} className="flex items-start gap-2 text-[13px] font-medium leading-snug text-slate-100">
						<span className="font-extrabold text-[#38bdf8]" aria-hidden="true">
							✓
						</span>
						<p>{point}</p>
					</li>
				))}
			</ul>
		</section>
	);
}

export function BuyerContactButtons({ draft = SMS_DRAFTS.buyer }: { draft?: string }) {
	return (
		<div className="grid grid-cols-2 gap-2" data-hf-contact-cta="" data-sms-offer="buyer" data-sms-body={draft}>
			<a
				href={smsHref(draft)}
				data-hf-cta=""
				data-hf-text-us=""
				onClick={(event) => onTextUsClick(draft, event)}
				className="flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-[#2b4568] bg-[#172840] px-3 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
			>
				<ChatBubbleIcon className="h-4 w-4 text-[#38bdf8]" />
				Text us
			</a>
			<a
				href="tel:+14424368161"
				data-hf-cta=""
				onClick={onCallUsClick}
				aria-label="Call (442) 436-8161"
				className="flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>
				<PhoneHandsetIcon />
				Call us
			</a>
		</div>
	);
}

export function BuyerLandingShell({
	lineOne,
	lineTwo,
	videoReady,
	videoSrc,
	videoPoster,
	videoPosterWidth,
	videoPosterHeight,
	talkPrompt,
	children,
	afterForm,
	listings,
	terms,
}: {
	lineOne: string;
	lineTwo: string;
	videoReady: boolean;
	videoSrc?: string;
	videoPoster?: string;
	videoPosterWidth?: number;
	videoPosterHeight?: number;
	talkPrompt: string;
	children: ReactNode;
	afterForm?: ReactNode;
	listings?: ReactNode;
	terms?: ReactNode;
}) {
	return (
		<div
			className={`${homeDisplay.variable} min-h-screen bg-[#101c2e] text-white`}
			data-hf-buyer-page=""
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
		>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-xl px-4 pb-8 pt-1 md:max-w-5xl">
				<div className="pb-16">
					<BuyerHero lineOne={lineOne} lineTwo={lineTwo} />
					<div className="mt-1 md:grid md:grid-cols-[minmax(220px,320px)_minmax(0,1fr)] md:items-start md:gap-8">
						<BuyerVideo
							ready={videoReady}
							src={videoSrc}
							poster={videoPoster}
							posterWidth={videoPosterWidth}
							posterHeight={videoPosterHeight}
						/>
						<div className="mt-1.5 md:mt-0">
							{children}
							{afterForm}
						</div>
					</div>
					{listings}
					<TeamPhoto className="mt-4 block overflow-hidden rounded-[18px] border border-[#2b4568]" />
					<div className="mt-5">
						<p className="text-center text-sm text-white/60">{talkPrompt}</p>
						<div className="mt-2">
							<BuyerContactButtons />
						</div>
					</div>
					{terms}
				</div>
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">{BUYER_LANDING_FOOTER}</footer>
		</div>
	);
}
