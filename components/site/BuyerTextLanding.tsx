"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { GA4_GENERATE_LEAD, logSiteEvent, readTestMode, trackContactAction, trackGa4Event } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { browserVisitId } from "@/lib/funnelEvent";
import {
	BUYER_BENEFIT_LINE,
	BUYER_BROKER_LINE,
	BUYER_FIRST_NAME_LABEL,
	BUYER_HEADLINE,
	BUYER_HERO_LINE_ONE,
	BUYER_HERO_LINE_TWO,
	BUYER_MOBILE_OR_EMAIL_LABEL,
	BUYER_THANKS,
	BUYER_TOWN_CONSENT,
	BUYER_TOWN_PROMPT,
	BUYER_TOWNS,
	BUYER_WHAT_YOU_GET,
	BUYER_WHAT_YOU_GET_POINTS,
	buyerTapConsent,
	buyerTownSubmitLabel,
} from "@/lib/buyerLanding";
import { resolveBuyerContact } from "@/lib/buyerContact";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { buildApiUrl } from "@/lib/publicApp";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import PartialSaveNotice from "./PartialSaveNotice";
import LeadFullTerms from "./LeadFullTerms";
import { BuyerContactButtons, BuyerLandingShell, BuyerWhatYouGet } from "./BuyerLandingChrome";
import { LEAD_IDENTITY_EVENT, prefillFromCapturedIdentity, readPrefillIdentity } from "@/lib/leadIdentityPrefill";

const field =
	"h-[40px] min-h-[40px] w-full appearance-none rounded-[10px] border border-[#d7e0ea] bg-white px-3 py-0 text-base font-semibold leading-none text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[16px] border border-[#2b4568] bg-[#172840] p-2 text-white shadow-xl";

function buyerPartialDraft(name: string, contact: string, town: string) {
	const value = contact.trim();
	const draft: { name: string; phone?: string; email?: string; area?: string } = { name };
	if (town) draft.area = town;
	if (value.includes("@")) draft.email = value;
	else if (value) draft.phone = value;
	return draft;
}

export default function BuyerTextLanding({
	headline = BUYER_HEADLINE,
	videoReady = false,
	videoSrc,
	videoPoster,
	videoPosterWidth,
	videoPosterHeight,
}: {
	headline?: string;
	videoReady?: boolean;
	videoSrc?: string;
	videoPoster?: string;
	videoPosterWidth?: number;
	videoPosterHeight?: number;
}) {
	void headline;
	return (
		<BuyerLandingShell
			lineOne={BUYER_HERO_LINE_ONE}
			lineTwo={BUYER_HERO_LINE_TWO}
			videoReady={videoReady}
			videoSrc={videoSrc}
			videoPoster={videoPoster}
			videoPosterWidth={videoPosterWidth}
			videoPosterHeight={videoPosterHeight}
			formFirst
			benefit={BUYER_BENEFIT_LINE}
			afterForm={<BuyerWhatYouGet heading={BUYER_WHAT_YOU_GET} points={BUYER_WHAT_YOU_GET_POINTS} />}
			terms={
				<LeadFullTerms id="buyer-full-terms">
					<p id="buyer-full-terms-text">{BUYER_TOWN_CONSENT}</p>
				</LeadFullTerms>
			}
		>
			<BuyerForm />
		</BuyerLandingShell>
	);
}

function BuyerForm() {
	const sent = useRef(false);
	const started = useRef(false);
	const partialTimer = useRef<number | null>(null);
	const idleTimer = useRef<number | null>(null);
	const draftRef = useRef({ name: "", phone: "", email: "", area: "" });
	const [town, setTown] = useState("");
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const draft = buyerPartialDraft(name, contact, town);
	draftRef.current = { name, phone: draft.phone || "", email: draft.email || "", area: town };

	useEffect(() => {
		const apply = () => {
			const next = prefillFromCapturedIdentity(name, contact, readPrefillIdentity());
			if (next.name !== name) setName(next.name);
			if (next.contact !== contact) setContact(next.contact);
		};
		apply();
		window.addEventListener(LEAD_IDENTITY_EVENT, apply);
		return () => window.removeEventListener(LEAD_IDENTITY_EVENT, apply);
	}, [name, contact]);

	useEffect(() => {
		const timer = partialTimer;
		const next = buyerPartialDraft(name, contact, town);
		schedulePartialLeadSave("buyer", next, timer);
		const idle = idleTimer;
		schedulePartialIdleAlert("buyer", next, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [name, contact, town]);

	useEffect(() => {
		const flush = () => {
			if (sent.current) return;
			if (partialTimer.current) window.clearTimeout(partialTimer.current);
			partialTimer.current = null;
			flushPartialLeadBeacon("buyer", draftRef.current);
			sendPartialIdleAlert("buyer", draftRef.current, true);
		};
		const unbind = bindPartialPageExit(flush);
		return () => {
			flush();
			unbind();
		};
	}, []);

	function chooseTown(next: string) {
		setTown(next);
		setError("");
		if (!started.current) {
			started.current = true;
			logSiteEvent("form_start", { form: "buyer_town", area: next });
		}
		logSiteEvent("area_selected", { area: next, form: "buyer_town" });
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		if (!town) {
			setError(BUYER_TOWN_PROMPT);
			logSiteEvent("submit_error", { error: "missing_town" });
			return;
		}
		const resolved = resolveBuyerContact(name, contact);
		if (!resolved.ok) {
			setError(resolved.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const consentedAt = new Date().toISOString();
		const consent = buyerTapConsent(consentedAt, BUYER_TOWN_CONSENT);
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: resolved.name,
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: Boolean(resolved.phone),
					company,
					hf_test: readTestMode() ? "1" : undefined,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "buyer_contact_form",
						offer: "buyer",
						area: town,
						budget: null,
						notes: `Preferred area: ${town}`,
						page_path: window.location.pathname,
						session_id: browserVisitId(),
						...consent,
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
		rememberLeadFormSubmit({ name: resolved.name, email: resolved.email });
		void markPartialLeadSubmitted("buyer", { name: resolved.name, phone: resolved.phone, email: resolved.email, area: town });
		logSiteEvent("submit_success");
		trackContactAction("lead");
		trackGa4Event(GA4_GENERATE_LEAD);
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{BUYER_THANKS}
			</p>
		);
	}

	const submitLabel = buyerTownSubmitLabel(town);

	return (
		<form className={card} data-partial-managed="buyer" data-hf-buyer-form="" onSubmit={(event) => void submit(event)}>
			<p className="text-center text-[12px] font-semibold leading-snug text-white">{BUYER_BROKER_LINE}</p>
			{!town ? (
				<>
					<p className="mt-1.5 text-center text-[15px] font-extrabold leading-tight text-white">{BUYER_TOWN_PROMPT}</p>
					<div className="mt-1.5 grid grid-cols-2 gap-1.5">
						{BUYER_TOWNS.map((place) => (
							<button
								key={place}
								type="button"
								data-hf-cta=""
								onClick={() => chooseTown(place)}
								className="flex min-h-11 items-center justify-center rounded-[10px] border border-[#2b4568] bg-[#101c2e] px-2 text-[13px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
							>
								{place}
							</button>
						))}
					</div>
				</>
			) : (
				<>
					<p className="mt-1 text-center text-[13px] font-medium text-slate-200">{town}</p>
					<label className="mt-1.5 block">
						<span className="sr-only">{BUYER_FIRST_NAME_LABEL}</span>
						<input
							id="name"
							name="given-name"
							type="text"
							className={field}
							value={name}
							onChange={(event) => setName(event.target.value)}
							onBlur={() => {
								if (name.trim()) logSiteEvent("name_entered");
								flushPartialLeadSave("buyer", buyerPartialDraft(name, contact, town), partialTimer);
							}}
							autoComplete="given-name"
							maxLength={100}
							placeholder={BUYER_FIRST_NAME_LABEL}
							aria-label={BUYER_FIRST_NAME_LABEL}
						/>
					</label>
					<label className="mt-1 block">
						<span className="sr-only">{BUYER_MOBILE_OR_EMAIL_LABEL}</span>
						<input
							id="tel"
							name="tel"
							type="text"
							inputMode="text"
							className={field}
							value={contact}
							onChange={(event) => setContact(event.target.value)}
							onBlur={() => {
								if (contact.trim() && !contact.includes("@")) logSiteEvent("phone_entered");
								flushPartialLeadSave("buyer", buyerPartialDraft(name, contact, town), partialTimer);
							}}
							autoComplete="tel"
							maxLength={200}
							placeholder={BUYER_MOBILE_OR_EMAIL_LABEL}
							aria-label={BUYER_MOBILE_OR_EMAIL_LABEL}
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
					<button
						disabled={saving}
						aria-describedby="buyer-lead-consent"
						data-hf-cta=""
						className="mt-1.5 flex h-10 min-h-[40px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] disabled:opacity-60"
					>
						{saving ? "Sending…" : submitLabel}
					</button>
					<p id="buyer-lead-consent" data-hf-consent="" className="mt-1 text-center text-[10px] leading-[13px] text-slate-400">
						{BUYER_TOWN_CONSENT}{" "}
						<a href="#buyer-full-terms" className="text-slate-300 underline underline-offset-2">
							Terms
						</a>
					</p>
				</>
			)}
			{error && !town ? (
				<p role="alert" className="mt-1.5 text-sm text-[#fbbf24]">
					{error}
				</p>
			) : null}
			<BuyerContactButtons />
			<PartialSaveNotice />
		</form>
	);
}
