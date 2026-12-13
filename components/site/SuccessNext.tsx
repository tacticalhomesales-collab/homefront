"use client";

import Link from "next/link";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";

/** Next step after a form is saved: text, call, areas, or home. */
export default function SuccessNext({
	message,
	offer = "general",
}: {
	message: string;
	offer?: SmsOffer;
}) {
	const draft = SMS_DRAFTS[offer];
	return (
		<div>
			<p role="status" className="text-base leading-relaxed text-[#14233a]">
				{message}
			</p>
			<div className="mt-4 grid gap-2">
				<a
					href={smsHref(draft)}
					onClick={(event) => {
						event.currentTarget.href = smsHref(draft, detectSmsPlatform());
						trackContactAction("sms");
					}}
					className="flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white"
				>
					Text us
				</a>
				<a
					href="tel:+14424368161"
					onClick={() => trackContactAction("call")}
					className="flex min-h-[52px] items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-4 text-base font-bold text-[#14233a]"
				>
					Call (442) 436-8161
				</a>
				<Link href="/areas" className="flex min-h-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] px-4 text-sm font-bold text-[#14233a]">
					Browse areas
				</Link>
				<Link href="/" className="flex min-h-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] px-4 text-sm font-bold text-[#14233a]">
					Back to home
				</Link>
			</div>
		</div>
	);
}
