"use client";

import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";

function TextIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M7 18.5 3.8 21V6.4A2.4 2.4 0 0 1 6.2 4h11.6A2.4 2.4 0 0 1 20.2 6.4v8.2a2.4 2.4 0 0 1-2.4 2.4H7Z" />
		</svg>
	);
}

function PhoneIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M8 4.8h2.2l1.2 2.9-1.6 1.1a12 12 0 0 0 5.4 5.4l1.1-1.6 2.9 1.2V16c0 .8-.6 1.5-1.4 1.6A15.2 15.2 0 0 1 6.4 6.2c.1-.8.8-1.4 1.6-1.4Z" />
		</svg>
	);
}

export default function ContactTiles({ offer }: { offer: SmsOffer }) {
	const draft = SMS_DRAFTS[offer];
	return (
		<div className="mt-6">
			<div className="grid grid-cols-2 gap-2">
				<a
					href={smsHref(draft)}
					aria-describedby="sms-draft-note"
					onClick={(event) => {
						event.currentTarget.href = smsHref(draft, detectSmsPlatform());
						trackContactAction("sms");
					}}
					className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white px-2 text-[11px] font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
				>
					<TextIcon />
					Text us
				</a>
				<a
					href="tel:+14424368161"
					onClick={() => trackContactAction("call")}
					className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white px-2 text-[11px] font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
				>
					<PhoneIcon />
					Call
				</a>
			</div>
			<p id="sms-draft-note" className="mt-2 text-center text-[13px] leading-snug text-[#3e5166]">
				Opens your Messages app with a draft you can edit.
			</p>
		</div>
	);
}
