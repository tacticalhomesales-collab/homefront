"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	BUYER_CHECK_LINES,
	BUYER_HEADLINE,
	BUYER_HERO_LINE_ONE,
	BUYER_HERO_LINE_TWO,
	BUYER_SEND_DISCLOSURE,
	BUYER_SUBMIT_LABEL,
	BUYER_TALK_PROMPT,
	BUYER_THANKS,
	BUYER_WHAT_YOU_GET,
	BUYER_WHAT_YOU_GET_POINTS,
	buyerLeadName,
	buyerTapConsent,
} from "@/lib/buyerLanding";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import PartialSaveNotice from "./PartialSaveNotice";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import TcpaDisclosure from "./TcpaDisclosure";
import { BuyerCheckLines, BuyerLandingShell, BuyerWhatYouGet } from "./BuyerLandingChrome";

const field =
	"mt-0.5 h-11 min-h-[44px] w-full rounded-[12px] border border-[#d7e0ea] bg-white px-3 py-2 text-base font-semibold leading-tight text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[16px] border border-[#2b4568] bg-[#172840] p-3 text-white shadow-xl";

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
			talkPrompt={BUYER_TALK_PROMPT}
			afterForm={<BuyerWhatYouGet heading={BUYER_WHAT_YOU_GET} points={BUYER_WHAT_YOU_GET_POINTS} />}
			terms={
				<LeadFullTerms id="buyer-full-terms">
					<TcpaDisclosure id="buyer-full-terms-text" buttonLabel={BUYER_SUBMIT_LABEL} />
				</LeadFullTerms>
			}
		>
			<BuyerForm />
		</BuyerLandingShell>
	);
}

function BuyerForm() {
	const sent = useRef(false);
	const partialTimer = useRef<number | null>(null);
	const idleTimer = useRef<number | null>(null);
	const draftRef = useRef({ name: "", phone: "", email: "" });
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const draft = { name, phone, email };
	draftRef.current = draft;

	useEffect(() => {
		const timer = partialTimer;
		schedulePartialLeadSave("buyer", { name, phone, email }, timer);
		const idle = idleTimer;
		schedulePartialIdleAlert("buyer", { name, phone, email }, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [name, phone, email]);

	useEffect(() => {
		const flush = () => {
			if (sent.current) return;
			flushPartialLeadBeacon("buyer", draftRef.current);
			sendPartialIdleAlert("buyer", draftRef.current, true);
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
		const consentedAt = new Date().toISOString();
		const consent = buyerTapConsent(consentedAt, BUYER_SEND_DISCLOSURE);
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: buyerLeadName(name),
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: true,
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
		rememberLeadFormSubmit({ name: buyerLeadName(name), email: contact.email });
		void markPartialLeadSubmitted("buyer", { name, phone: contact.phone, email: contact.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{BUYER_THANKS}
			</p>
		);
	}

	return (
		<form className={card} data-partial-managed="buyer" data-hf-buyer-form="" onSubmit={(event) => void submit(event)}>
			<label className="block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} onBlur={() => flushPartialLeadSave("buyer", draft, partialTimer)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
				{PHONE_OR_EMAIL_LABEL}
				<input
					className={field}
					value={phone}
					onChange={(event) => setPhone(event.target.value)}
					onBlur={() => flushPartialLeadSave("buyer", draft, partialTimer)}
					inputMode="tel"
					autoComplete="tel"
					maxLength={24}
				/>
			</label>
			<label className="mt-1.5 block text-[11px] font-bold leading-tight tracking-wider text-slate-400">
				Email
				<input
					className={field}
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					onBlur={() => flushPartialLeadSave("buyer", draft, partialTimer)}
					inputMode="email"
					autoComplete="email"
					maxLength={120}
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
			<LeadConsentShort id="buyer-lead-consent" buttonLabel={BUYER_SUBMIT_LABEL} about="your homes" termsId="buyer-full-terms" />
			<button
				disabled={saving}
				aria-describedby="buyer-lead-consent"
				data-hf-cta=""
				className="mt-2 flex h-11 min-h-[44px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYER_SUBMIT_LABEL}
			</button>
			<BuyerCheckLines lines={BUYER_CHECK_LINES} />
			<PartialSaveNotice />
		</form>
	);
}
