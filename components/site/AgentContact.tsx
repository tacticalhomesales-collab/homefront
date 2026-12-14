"use client";

import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import { formatPhone, telHref } from "@/lib/site/roster";

export default function AgentContact({ phone, text = true }: { phone: string; text?: boolean }) {
	const draft = SMS_DRAFTS.general;
	const destination = `+1${phone.replace(/\D/g, "")}`;
	const call = (
		<a
			href={telHref(phone)}
			onClick={() => trackContactAction("call")}
			className={`${text ? "mt-3" : ""} flex min-h-[52px] w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-4 text-base font-bold text-[#14233a]`}
		>
			Call {formatPhone(phone)}
		</a>
	);
	if (!text) {
		return <div className="mt-6">{call}</div>;
	}
	return (
		<div className="mt-6" data-hf-contact-cta="" data-sms-offer="general" data-sms-phone={destination} data-tel={telHref(phone)}>
			<a
				href={smsHref(draft, "ios", destination)}
				data-hf-text-us=""
				onClick={(event) => {
					event.currentTarget.href = smsHref(draft, detectSmsPlatform(), destination);
					trackContactAction("sms");
				}}
				className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white"
			>
				Text
			</a>
			<p className="mt-2 text-center text-[13px] leading-snug text-[#3e5166]">Opens your Messages app with a draft you can edit.</p>
			{call}
		</div>
	);
}
