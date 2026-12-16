"use client";

import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";

const NOTE_ID = "hf-hero-sms-note";
const draft = SMS_DRAFTS.general;

/** Outline offers plus the Text / Call row. Query params are copied on the tap, before navigation. */
export default function HeroActions({ className = "", compact = false }: { className?: string; compact?: boolean }) {
	return (
		<div className={`${compact ? "mt-2" : "mt-3 md:mt-6"} w-full max-w-md ${className}`}>
			<div className="hf-hero-in hf-hero-d2 grid grid-cols-2 gap-3">
				<a
					href="/consultation?offer=seller"
					onClick={(event) => {
						event.currentTarget.href = consultationOfferHref("seller", window.location.search);
					}}
					className="flex min-h-11 items-center justify-center rounded-full border border-white/80 bg-transparent px-3 text-[13px] font-medium tracking-[0.12em] text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Sell with us
				</a>
				<a
					href="/consultation?offer=buyer"
					onClick={(event) => {
						event.currentTarget.href = consultationOfferHref("buyer", window.location.search);
					}}
					className="flex min-h-11 items-center justify-center rounded-full border border-white/80 bg-transparent px-3 text-[13px] font-medium tracking-[0.12em] text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Buy with us
				</a>
			</div>
			<div className={`hf-hero-in hf-hero-d3 ${compact ? "mt-2" : "mt-2.5 md:mt-3"} grid grid-cols-2 gap-3`}>
				<a
					href={smsHref(draft)}
					data-hf-text-us=""
					aria-describedby={NOTE_ID}
					onClick={(event) => onTextUsClick(draft, event)}
					className="flex min-h-11 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-[13px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Text us
				</a>
				<a
					href={telHref(TEAM_LINE_DIGITS)}
					onClick={onCallUsClick}
					aria-label="Call (442) 436-8161"
					className="flex min-h-11 items-center justify-center rounded-full bg-white px-2 text-[13px] font-bold whitespace-nowrap text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Call (442) 436-8161
				</a>
			</div>
			<p id={NOTE_ID} className="sr-only">
				Opens your Messages app with a draft you can edit.
			</p>
		</div>
	);
}
