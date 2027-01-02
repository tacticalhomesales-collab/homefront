"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	BUYING_CONSENT,
	BUYING_CONTACT_LABEL,
	BUYING_HEADLINE,
	BUYING_HERO_LINE_ONE,
	BUYING_HERO_LINE_TWO,
	BUYING_SUBMIT_LABEL,
	BUYING_THANKS,
	BUYING_WHAT_YOU_GET,
	BUYING_WHAT_YOU_GET_POINTS,
	buyingLeadName,
} from "@/lib/buyingPage";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import PartialSaveNotice from "./PartialSaveNotice";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { buyingServingBadge, type VisitorLocation } from "@/lib/visitorLocation";
import BuyerConsentLine from "./BuyerConsentLine";
import LeadFullTerms from "./LeadFullTerms";
import QuickSearchWidget from "@/components/idx/QuickSearchWidget";
import { IDX_PUBLIC } from "@/lib/ihfKestrel";
import { BuyerContactButtons, BuyerLandingShell, BuyerWhatYouGet } from "./BuyerLandingChrome";
import LocalListingsCarousel from "./LocalListingsCarousel";
import { LEAD_IDENTITY_EVENT, prefillFromCapturedIdentity, readPrefillIdentity } from "@/lib/leadIdentityPrefill";

const field =
	"h-[34px] min-h-[34px] w-full appearance-none rounded-[10px] border border-[#d7e0ea] bg-white px-3 py-0 text-base font-semibold leading-none text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[16px] border border-[#2b4568] bg-[#172840] p-1.5 text-white shadow-xl";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

function buyingPartialDraft(name: string, contact: string) {
	const value = contact.trim();
	if (value.includes("@")) return { name, email: value };
	return { name, phone: value };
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
			belowHero={
				IDX_PUBLIC ? (
					<div className="mt-2 flex flex-col items-stretch gap-2 md:flex-row md:items-center">
						<p className="shrink-0 text-center md:text-left">
							<Link
								href="/homes-for-sale"
								className="inline-flex min-h-11 items-center justify-center rounded-[12px] border border-[#2b4568] bg-[#172840] px-4 text-sm font-extrabold text-white"
							>
								Search Homes
							</Link>
						</p>
						<QuickSearchWidget className="hf-idx-embed hf-idx-quick-search min-w-0 flex-1" />
					</div>
				) : undefined
			}
			afterForm={<BuyerWhatYouGet heading={BUYING_WHAT_YOU_GET} points={BUYING_WHAT_YOU_GET_POINTS} />}
			listings={<LocalListingsCarousel pagePath="/buying" />}
			terms={<LeadFullTerms id="buying-full-terms">{BUYING_CONSENT}</LeadFullTerms>}
		>
			<BuyingForm badge={badge} />
			<span className="sr-only">{BUYING_HEADLINE}</span>
		</BuyerLandingShell>
	);
}

function BuyingForm({ badge }: { badge: string | null }) {
	const sent = useRef(false);
	const partialTimer = useRef<number | null>(null);
	const idleTimer = useRef<number | null>(null);
	const draftRef = useRef({ name: "", phone: "", email: "" });
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const draft = buyingPartialDraft(name, contact);
	draftRef.current = { name, phone: draft.phone || "", email: draft.email || "" };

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
		const next = buyingPartialDraft(name, contact);
		schedulePartialLeadSave("buying", next, timer);
		const idle = idleTimer;
		schedulePartialIdleAlert("buying", next, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [name, contact]);

	useEffect(() => {
		const flush = () => {
			if (sent.current) return;
			if (partialTimer.current) window.clearTimeout(partialTimer.current);
			partialTimer.current = null;
			flushPartialLeadBeacon("buying", draftRef.current);
			sendPartialIdleAlert("buying", draftRef.current, true);
		};
		const unbind = bindPartialPageExit(flush);
		return () => {
			flush();
			unbind();
		};
	}, []);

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
						area: null,
						budget: null,
						notes: "Buyer search",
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
		void markPartialLeadSubmitted("buying", { name, phone: resolved.phone, email: resolved.email });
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
		<form className={card} data-partial-managed="buying" data-hf-buyer-form="" onSubmit={(event) => void submit(event)}>
			<label className="block">
				<span className="sr-only">Name</span>
				<input
					id="name"
					name="name"
					type="text"
					className={field}
					value={name}
					onChange={(event) => setName(event.target.value)}
					onBlur={() => flushPartialLeadSave("buying", buyingPartialDraft(name, contact), partialTimer)}
					autoComplete="name"
					maxLength={100}
					placeholder="Name"
					aria-label="Name"
				/>
			</label>
			<label className="mt-0.5 block">
				<span className="sr-only">{BUYING_CONTACT_LABEL}</span>
				<input
					id="tel"
					name="tel"
					type="text"
					inputMode="text"
					className={field}
					value={contact}
					onChange={(event) => setContact(event.target.value)}
					onBlur={() => flushPartialLeadSave("buying", buyingPartialDraft(name, contact), partialTimer)}
					autoComplete="tel"
					maxLength={200}
					placeholder={BUYING_CONTACT_LABEL}
					aria-label={BUYING_CONTACT_LABEL}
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
				aria-describedby="buying-lead-consent"
				data-hf-cta=""
				className="mt-1.5 flex h-10 min-h-[40px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYING_SUBMIT_LABEL}
			</button>
			<BuyerConsentLine id="buying-lead-consent" termsId="buying-full-terms" />
			<BuyerContactButtons />
			{badge ? <p className="mt-2 text-center text-xs text-slate-400">{badge}</p> : null}
			<PartialSaveNotice />
		</form>
	);
}
