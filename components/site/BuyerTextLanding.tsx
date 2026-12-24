"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
	buyerTapConsent,
} from "@/lib/buyerLanding";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import ContactTiles from "./ContactTiles";
import PartialSaveNotice from "./PartialSaveNotice";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import TcpaDisclosure from "./TcpaDisclosure";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";
import SavingsCard from "./SavingsCard";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-1 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "mt-2 rounded-[18px] border border-[#2b4568] bg-[#172840] p-3 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

export default function BuyerTextLanding({ headline = BUYER_HEADLINE }: { headline?: string }) {
	return (
		<div className={`${homeDisplay.variable} hf-site min-h-screen bg-[#101c2e] text-white`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-4 pt-2">
				<h1 className={`${homeDisplay.className} text-[32px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]`}>{headline}</h1>
				<BuyerForm />
				<SavingsCard className="mt-3 !pb-3" />
				<TeamPhoto className="mt-4 block" />
				<ContactTiles offer="buyer" className="mt-3" layout="row" onNavy draft={BUYER_ADDRESS_DRAFT} />
				<LeadFullTerms id="buyer-full-terms">
					<TcpaDisclosure id="buyer-full-terms-text" buttonLabel={BUYER_SUBMIT_LABEL} />
				</LeadFullTerms>
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224
			</footer>
		</div>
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
		<form className={card} data-partial-managed="buyer" onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-none text-white">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} onBlur={() => flushPartialLeadSave("buyer", draft, partialTimer)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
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
			<label className="mt-1.5 block text-[13px] font-bold leading-none text-white">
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
				className="mt-1.5 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
			>
				{saving ? "Sending…" : BUYER_SUBMIT_LABEL}
			</button>
			<PartialSaveNotice />
		</form>
	);
}
