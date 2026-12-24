"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	BUYING_AREA_ERROR,
	BUYING_AREA_LABEL,
	BUYING_AREA_PLACEHOLDER,
	BUYING_CONSENT,
	BUYING_CONTACT_LABEL,
	BUYING_HEADLINE,
	BUYING_LOOKING_LABEL,
	BUYING_LOOKING_PLACEHOLDER,
	BUYING_SUBHEAD,
	BUYING_SUBMIT_LABEL,
	BUYING_THANKS,
	buyingAreaOk,
	buyingLeadName,
	buyingLeadNotes,
} from "@/lib/buyingPage";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { buyingServingBadge, formatVisitorPlace, type VisitorLocation } from "@/lib/visitorLocation";
import { homeDisplay } from "./homeFont";
import LocalListingsCarousel from "./LocalListingsCarousel";
import NavyPageClass from "./NavyPageClass";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import SavingsCard from "./SavingsCard";
import SiteHeader from "./SiteHeader";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-1 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[18px] border border-[#2b4568] bg-[#172840] p-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function BuyingLanding({ visitor = null }: { visitor?: VisitorLocation | null }) {
	const badge = buyingServingBadge(visitor);
	return (
		<div className={`${homeDisplay.variable} hf-site min-h-screen bg-[#101c2e] text-white`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-6 pt-2 max-md:pr-[5.5rem] md:max-w-xl">
				<h1 className={`${homeDisplay.className} text-[30px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]`}>
					{BUYING_HEADLINE}
				</h1>
				<p className="mt-1.5 text-[15px] leading-snug text-white/80">{BUYING_SUBHEAD}</p>
				{badge ? (
					<p className="mt-1.5 inline-flex rounded-full border border-[#38bdf8]/40 bg-[#172840] px-3 py-1 text-[12px] font-bold tracking-[0.02em] text-[#38bdf8]">
						{badge}
					</p>
				) : null}
				<div className={badge ? "mt-2" : "mt-3"}>
					<BuyingForm visitor={visitor} />
				</div>
				<div className="mt-4">
					<SavingsCard compact className="!p-4" />
				</div>
				<LocalListingsCarousel pagePath="/buying" />
				<LeadFullTerms id="buying-full-terms">{BUYING_CONSENT}</LeadFullTerms>
			</main>
			<footer className="px-4 pb-32 text-center text-xs leading-relaxed text-white/80 max-md:pr-[10.75rem]">
				Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224
			</footer>
		</div>
	);
}

function BuyingForm({ visitor }: { visitor: VisitorLocation | null }) {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [area, setArea] = useState(visitor ? formatVisitorPlace(visitor) : "");
	const [looking, setLooking] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		if (!buyingAreaOk(area)) {
			setError(BUYING_AREA_ERROR);
			logSiteEvent("submit_error", { error: "missing_area" });
			return;
		}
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
		const place = area.trim();
		const want = looking.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: buyingLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "buying_page",
						offer: "buyer",
						area: place,
						budget: want || undefined,
						notes: buyingLeadNotes(place, want),
						page_path: "/buying",
						sms_consent: true,
						consent_text: BUYING_CONSENT,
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
		rememberLeadFormSubmit({ name: buyingLeadName(name), email: resolved.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{BUYING_THANKS}
			</p>
		);
	}

	return (
		<form className={card} onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-none text-white">
				{BUYING_AREA_LABEL}
				<input
					className={field}
					value={area}
					onChange={(event) => setArea(event.target.value)}
					placeholder={BUYING_AREA_PLACEHOLDER}
					autoComplete="address-level2"
					maxLength={80}
				/>
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				{BUYING_LOOKING_LABEL}
				<input
					className={field}
					value={looking}
					onChange={(event) => setLooking(event.target.value)}
					placeholder={BUYING_LOOKING_PLACEHOLDER}
					maxLength={120}
				/>
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
				{BUYING_CONTACT_LABEL}
				<input
					className={field}
					value={contact}
					onChange={(event) => setContact(event.target.value)}
					autoComplete="tel"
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
			<LeadConsentShort id="buying-lead-consent" buttonLabel={BUYING_SUBMIT_LABEL} about="your homes" termsId="buying-full-terms" />
			<button
				disabled={saving}
				aria-describedby="buying-lead-consent"
				data-hf-cta=""
				className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYING_SUBMIT_LABEL}
			</button>
		</form>
	);
}
