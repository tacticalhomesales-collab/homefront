"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { BUYER_ADDRESS_DRAFT, BUYER_TEAM_PHOTO_SRC, buyerHeadline } from "@/lib/buyerLanding";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { smsHref } from "@/lib/smsLink";
import MortgageTeaser from "./MortgageTeaser";
import SiteHeader from "./SiteHeader";

const TCPA =
	"By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.";

export default function BuyerTextLanding({ place, variant }: { place: string; variant: "a" | "b" }) {
	const headline = buyerHeadline(place);
	return (
		<div className="min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked />
			<main className="mx-auto max-w-lg px-4 pb-10 pt-3">
				<h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[#1f6fa8]">{headline}</h1>
				<p className="mt-2 text-base leading-snug text-[#3e5166]">
					Text me the address. I&apos;ll send what I know about it, plus 3 similar homes.
				</p>
				<TeamPhoto />
				<MortgageTeaser />
				<p className="mt-2 text-sm leading-snug text-[#14233a]">
					Marine Corps Veteran and local Realtor. A real local agent texts you back. Reply STOP anytime.
				</p>
				<div className="mt-3" data-hf-contact-cta="" data-sms-offer="buyer" data-sms-body={BUYER_ADDRESS_DRAFT}>
					<a
						href={smsHref(BUYER_ADDRESS_DRAFT)}
						data-hf-text-us=""
						onClick={(event) => onTextUsClick(BUYER_ADDRESS_DRAFT, event)}
						className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
					>
						Text me the address
					</a>
					<a
						href="tel:+14424368161"
						onClick={onCallUsClick}
						className="mt-2 flex min-h-11 w-full items-center justify-center text-base font-bold text-[#14233a] underline underline-offset-2"
					>
						Call (442) 436-8161
					</a>
				</div>
				{variant === "b" ? <PhoneFallback /> : null}
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}

function TeamPhoto() {
	if (!BUYER_TEAM_PHOTO_SRC) {
		return (
			<div className="mt-3 flex aspect-[4/3] w-full items-center justify-center rounded-[18px] bg-[#e7edf3] text-sm font-bold text-[#3e5166]" role="img" aria-label="Team photo">
				Team photo
			</div>
		);
	}
	return (
		<Image
			src={BUYER_TEAM_PHOTO_SRC}
			alt="The four members of the HomeFront real estate team"
			width={1728}
			height={1296}
			sizes="(min-width: 768px) 480px, 92vw"
			priority
			className="mt-3 h-auto w-full rounded-[18px]"
		/>
	);
}

function PhoneFallback() {
	const [phone, setPhone] = useState("");
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!consent) {
			setError("Check the box if you want a call or text back.");
			return;
		}
		const digits = normalizeMobilePhone(phone);
		if (!digits) {
			setError("Enter a mobile number including the area code.");
			return;
		}
		setSaving(true);
		setError("");
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: "Buyer",
					lead_phone: digits,
					sms_consent: true,
					journey: {
						...attributionFromSearch(window.location.search),
						source: "buyer_text_landing",
						offer: "buyer",
						lead_type: "address text request",
						page_path: window.location.pathname,
						consent_contact: "1",
					},
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
			if (!response.ok || payload?.ok !== true) throw new Error("save");
		} catch {
			setSaving(false);
			setError("We couldn't confirm your number. Please try again or call (442) 436-8161.");
			return;
		}
		setSaving(false);
		setDone(true);
		trackContactAction("lead");
	}

	if (done) {
		return <p className="mt-4 text-sm text-[#14233a]">Request received. A local agent will text you.</p>;
	}

	return (
		<form className="mt-4" onSubmit={(event) => void submit(event)}>
			<label className="block text-sm font-bold">
				Or leave your number
				<input
					value={phone}
					onChange={(event) => setPhone(event.target.value)}
					inputMode="tel"
					autoComplete="tel"
					className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal"
				/>
			</label>
			<label className="mt-3 flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
				<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
				<span>{TCPA}</span>
			</label>
			{error ? (
				<p role="alert" className="mt-2 text-sm">
					{error}
				</p>
			) : null}
			<button disabled={saving} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] text-sm font-bold text-[#14233a] disabled:opacity-60">
				{saving ? "Sending…" : "Send"}
			</button>
		</form>
	);
}
