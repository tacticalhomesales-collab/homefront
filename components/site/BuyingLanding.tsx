"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	BUYING_AREA_ERROR,
	BUYING_AREA_LABEL,
	BUYING_AREA_PLACEHOLDER,
	BUYING_CHECK_LINES,
	BUYING_CONSENT,
	BUYING_CONTACT_LABEL,
	BUYING_HEADLINE,
	BUYING_HERO_LINE_ONE,
	BUYING_HERO_LINE_TWO,
	BUYING_LOOKING_LABEL,
	BUYING_LOOKING_PLACEHOLDER,
	BUYING_SUBMIT_LABEL,
	BUYING_TALK_PROMPT,
	BUYING_THANKS,
	BUYING_WHAT_YOU_GET,
	BUYING_WHAT_YOU_GET_POINTS,
	buyingAreaOk,
	buyingLeadName,
	buyingLeadNotes,
} from "@/lib/buyingPage";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { buyingServingBadge, formatVisitorPlace, type VisitorLocation } from "@/lib/visitorLocation";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import { BuyerCheckLines, BuyerLandingShell, BuyerWhatYouGet } from "./BuyerLandingChrome";

const field =
	"mt-0.5 h-11 min-h-[44px] w-full rounded-[12px] border border-[#d7e0ea] bg-white px-3 py-2 text-base font-semibold leading-tight text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[16px] border border-[#2b4568] bg-[#172840] p-3 text-white shadow-xl";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function BuyingLanding({
	visitor = null,
	videoReady = false,
	videoSrc,
	videoPoster,
	videoPosterWidth,
	videoPosterHeight,
}: {
	visitor?: VisitorLocation | null;
	videoReady?: boolean;
	videoSrc?: string;
	videoPoster?: string;
	videoPosterWidth?: number;
	videoPosterHeight?: number;
}) {
	const badge = buyingServingBadge(visitor);
	return (
		<BuyerLandingShell
			lineOne={BUYING_HERO_LINE_ONE}
			lineTwo={BUYING_HERO_LINE_TWO}
			videoReady={videoReady}
			videoSrc={videoSrc}
			videoPoster={videoPoster}
			videoPosterWidth={videoPosterWidth}
			videoPosterHeight={videoPosterHeight}
			talkPrompt={BUYING_TALK_PROMPT}
			afterForm={<BuyerWhatYouGet heading={BUYING_WHAT_YOU_GET} points={BUYING_WHAT_YOU_GET_POINTS} />}
			terms={<LeadFullTerms id="buying-full-terms">{BUYING_CONSENT}</LeadFullTerms>}
		>
			{badge ? (
				<p className="mb-2 inline-flex rounded-full border border-[#38bdf8]/40 bg-[#172840] px-3 py-1 text-[12px] font-bold tracking-[0.02em] text-[#38bdf8]">
					{badge}
				</p>
			) : null}
			<BuyingForm visitor={visitor} />
			<span className="sr-only">{BUYING_HEADLINE}</span>
		</BuyerLandingShell>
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
		<form className={card} data-hf-buyer-form="" onSubmit={(event) => void submit(event)}>
			<label className="block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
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
			<label className="mt-1.5 block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
				{BUYING_LOOKING_LABEL}
				<input
					className={field}
					value={looking}
					onChange={(event) => setLooking(event.target.value)}
					placeholder={BUYING_LOOKING_PLACEHOLDER}
					maxLength={120}
				/>
			</label>
			<label className="mt-1.5 block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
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
				className="mt-2 flex h-11 min-h-[44px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYING_SUBMIT_LABEL}
			</button>
			<BuyerCheckLines lines={BUYING_CHECK_LINES} />
		</form>
	);
}
