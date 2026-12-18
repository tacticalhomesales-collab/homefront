"use client";

import { useId } from "react";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";

export default function ContactTiles({ offer, className = "mt-6", layout = "stack", onNavy = false }: { offer: SmsOffer; className?: string; layout?: "stack" | "row"; onNavy?: boolean }) {
	const draft = SMS_DRAFTS[offer];
	const noteId = useId();
	const text = (
		<a
			href={smsHref(draft)}
			data-hf-text-us=""
			aria-describedby={noteId}
			onClick={(event) => onTextUsClick(draft, event)}
			className={
				layout === "row"
					? "flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
					: "flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
			}
		>
			Text us
		</a>
	);
	const call = (
		<a
			href="tel:+14424368161"
			onClick={onCallUsClick}
			aria-label="Call (442) 436-8161"
			className={
				layout === "row"
					? "flex min-h-12 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
					: "mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-4 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
			}
		>
			{layout === "row" ? "Call" : "Call (442) 436-8161"}
		</a>
	);
	return (
		<div className={className} data-hf-contact-cta="" data-sms-offer={offer}>
			{layout === "row" ? <div className="grid grid-cols-2 gap-2">{text}{call}</div> : text}
			<p id={noteId} className={layout === "row" ? "sr-only" : `mt-2 text-center text-[13px] leading-snug ${onNavy ? "text-white/80" : "text-[#3e5166]"}`}>
				Opens your Messages app with a draft you can edit.
			</p>
			{layout === "row" ? null : call}
		</div>
	);
}
