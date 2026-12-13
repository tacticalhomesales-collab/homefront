"use client";

import { useId } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";

export default function ContactTiles({ offer, className = "mt-6" }: { offer: SmsOffer; className?: string }) {
	const draft = SMS_DRAFTS[offer];
	const noteId = useId();
	return (
		<div className={className}>
			<a
				href={smsHref(draft)}
				aria-describedby={noteId}
				onClick={(event) => {
					event.currentTarget.href = smsHref(draft, detectSmsPlatform());
					trackContactAction("sms");
				}}
				className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
			>
				Text us
			</a>
			<p id={noteId} className="mt-2 text-center text-[13px] leading-snug text-[#3e5166]">
				Opens your Messages app with a draft you can edit.
			</p>
			<a
				href="tel:+14424368161"
				onClick={() => trackContactAction("call")}
				className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-4 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
			>
				Call (442) 436-8161
			</a>
		</div>
	);
}
