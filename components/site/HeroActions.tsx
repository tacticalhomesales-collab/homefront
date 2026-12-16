"use client";

import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { TEAM_LINE_DIGITS, telHref } from "@/lib/site/roster";

const NOTE_ID = "hf-hero-sms-note";
const draft = SMS_DRAFTS.general;

/** Outline offers plus the Text / Call row. Query params are copied on the tap, before navigation. */
export default function HeroActions({ className = "" }: { className?: string }) {
	return (
		<div className={`mt-5 w-full max-w-md ${className}`}>
			<div className="hf-hero-in hf-hero-d2 grid grid-cols-2 gap-2">
				<a
					href="/consultation?offer=seller"
					onClick={(event) => {
						event.currentTarget.href = consultationOfferHref("seller", window.location.search);
					}}
					className="flex min-h-12 items-center justify-center rounded-full border border-white bg-transparent px-2 text-[15px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Sell with us
				</a>
				<a
					href="/consultation?offer=buyer"
					onClick={(event) => {
						event.currentTarget.href = consultationOfferHref("buyer", window.location.search);
					}}
					className="flex min-h-12 items-center justify-center rounded-full border border-white bg-transparent px-2 text-[15px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Buy with us
				</a>
			</div>
			<div className="hf-hero-in hf-hero-d3 mt-3 grid grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] gap-2">
				<a
					href={smsHref(draft)}
					data-hf-text-us=""
					aria-describedby={NOTE_ID}
					onClick={(event) => onTextUsClick(draft, event)}
					className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-2 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Text us
				</a>
				<a
					href={telHref(TEAM_LINE_DIGITS)}
					onClick={onCallUsClick}
					aria-label="Call (442) 436-8161"
					className="flex min-h-12 items-center justify-center rounded-full border border-white/80 bg-white/10 px-2 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
