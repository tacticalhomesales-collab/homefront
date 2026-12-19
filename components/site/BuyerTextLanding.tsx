"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	BUYER_ADDRESS_DRAFT,
	BUYER_HEADLINE,
	BUYER_SEND_DISCLOSURE,
	BUYER_SUBMIT_LABEL,
	BUYER_THANKS,
	buyerLeadName,
} from "@/lib/buyerLanding";
import { PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import ContactTiles from "./ContactTiles";
import GiveBackNote from "./GiveBackNote";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";
import SavingsCard from "./SavingsCard";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

const field =
	"mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-3 py-1.5 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

export default function BuyerTextLanding({ headline = BUYER_HEADLINE }: { headline?: string }) {
	return (
		<div className={`${homeDisplay.variable} hf-site min-h-screen bg-[#101c2e] text-white`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-4 pt-2">
				<h1 className={`${homeDisplay.className} text-[32px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]`}>{headline}</h1>
				<BuyerForm />
				<SavingsCard className="mt-4" />
				<TeamPhoto className="mt-4 block" />
				<ContactTiles offer="buyer" className="mt-3" layout="row" onNavy draft={BUYER_ADDRESS_DRAFT} />
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				<GiveBackNote />
				<p className="mt-2">Kienan Wubs, DRE #02044387, Stemmerman Realty Group</p>
			</footer>
		</div>
	);
}

function BuyerForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [consent, setConsent] = useState(false);
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const consentedAt = consent ? new Date().toISOString() : "";
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: buyerLeadName(name),
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: consent,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "buyer_contact_form",
						offer: "buyer",
						notes: "Buyer consultation",
						page_path: window.location.pathname,
						sms_consent: consent,
						consent_text: BUYER_SEND_DISCLOSURE,
						consented_at: consentedAt,
					},
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
			if (!response.ok || payload?.ok !== true) throw new Error("save");
		} catch {
			setSaving(false);
			setError("We couldn't save that. Please try again or text us.");
			logSiteEvent("submit_error", { error: "save_failed" });
			return;
		}
		sent.current = true;
		setSaving(false);
		setDone(true);
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className="mt-3 rounded-[18px] border border-white/10 bg-white p-3 text-base font-bold text-[#14233a]" role="status">
				{BUYER_THANKS}
			</p>
		);
	}

	return (
		<form
			className="mt-3 rounded-[18px] border border-white/10 bg-white p-3 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
			onSubmit={(event) => void submit(event)}
		>
			<label className="block text-[13px] font-bold leading-none">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none">
				{PHONE_OR_EMAIL_LABEL}
				<input
					className={field}
					value={phone}
					onChange={(event) => setPhone(event.target.value)}
					inputMode="tel"
					autoComplete="tel"
					maxLength={24}
				/>
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none">
				Email
				<input
					className={field}
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					inputMode="email"
					autoComplete="email"
					maxLength={120}
				/>
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			<label data-hf-consent="" className="mt-2 flex items-start gap-2 text-[11px] font-normal leading-[14px] text-[#5c6b7c]">
				<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5" />
				<span>{BUYER_SEND_DISCLOSURE}</span>
			</label>
			{error ? (
				<p role="alert" className="mt-1.5 text-sm">
					{error}
				</p>
			) : null}
			<button
				disabled={saving}
				className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[#1d6fa5] px-4 text-base font-bold text-white disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYER_SUBMIT_LABEL}
			</button>
		</form>
	);
}
