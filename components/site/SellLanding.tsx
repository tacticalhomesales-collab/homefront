"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import {
	SELL_ADDRESS_LABEL,
	SELL_ADDRESS_PLACEHOLDER,
	SELL_CONSENT,
	SELL_CONTACT_LABEL,
	SELL_ESTIMATE_HREF,
	SELL_ESTIMATE_LINK,
	SELL_HEADLINE,
	SELL_NAME_LABEL,
	SELL_NOTES_LABEL,
	SELL_NOTES_PLACEHOLDER,
	SELL_SUBHEAD,
	SELL_SUBMIT_LABEL,
	SELL_THANKS,
	sellLeadName,
	sellLeadNotes,
} from "@/lib/sellPage";
import ContactTiles from "./ContactTiles";
import { homeDisplay } from "./homeFont";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import NavyPageClass from "./NavyPageClass";
import SiteHeader from "./SiteHeader";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-1 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[18px] border border-[#2b4568] bg-[#172840] p-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function SellLanding() {
	return (
		<div className={`${homeDisplay.variable} hf-site min-h-screen bg-[#101c2e] text-white`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-6 pt-2 md:max-w-xl">
				<h1 className={`${homeDisplay.className} text-[30px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]`}>
					{SELL_HEADLINE}
				</h1>
				<p className="mt-1.5 text-[15px] leading-snug text-white/80">{SELL_SUBHEAD}</p>
				<ContactTiles offer="seller" className="mt-3" layout="row" onNavy />
				<div className="mt-3">
					<SellForm />
				</div>
				<p className="mt-4 text-center">
					<Link href={SELL_ESTIMATE_HREF} className="text-sm font-bold text-[#38bdf8] underline-offset-2 hover:underline">
						{SELL_ESTIMATE_LINK}
					</Link>
				</p>
				<LeadFullTerms id="sell-full-terms">{SELL_CONSENT}</LeadFullTerms>
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224
			</footer>
		</div>
	);
}

function SellForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [address, setAddress] = useState("");
	const [notes, setNotes] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		const resolved = contactFromSingleField(contact);
		if (!resolved.ok) {
			setError(resolved.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		if (company.trim()) {
			setDone(true);
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const consentedAt = new Date().toISOString();
		const property = address.trim();
		const extra = notes.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: sellLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "sell_page",
						offer: "seller",
						property_address: property || undefined,
						timing: extra || undefined,
						notes: sellLeadNotes(property, extra),
						page_path: "/sell",
						sms_consent: true,
						consent_text: SELL_CONSENT,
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
		rememberLeadFormSubmit({ name: sellLeadName(name), email: resolved.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{SELL_THANKS}
			</p>
		);
	}

	return (
		<form className={card} onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-none text-white">
				{SELL_NAME_LABEL}
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				{SELL_CONTACT_LABEL}
				<input
					className={field}
					value={contact}
					onChange={(event) => setContact(event.target.value)}
					autoComplete="tel"
					maxLength={200}
				/>
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				{SELL_ADDRESS_LABEL}
				<input
					className={field}
					value={address}
					onChange={(event) => setAddress(event.target.value)}
					placeholder={SELL_ADDRESS_PLACEHOLDER}
					autoComplete="street-address"
					maxLength={200}
				/>
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				{SELL_NOTES_LABEL}
				<input
					className={field}
					value={notes}
					onChange={(event) => setNotes(event.target.value)}
					placeholder={SELL_NOTES_PLACEHOLDER}
					maxLength={200}
				/>
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			{error ? (
				<p role="alert" className="mt-1.5 text-sm text-[#fbbf24]">
					{error}
				</p>
			) : null}
			<LeadConsentShort id="sell-lead-consent" buttonLabel={SELL_SUBMIT_LABEL} about="your home" termsId="sell-full-terms" />
			<button
				disabled={saving}
				aria-describedby="sell-lead-consent"
				data-hf-cta=""
				className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
			>
				{saving ? "Sending…" : SELL_SUBMIT_LABEL}
			</button>
		</form>
	);
}
