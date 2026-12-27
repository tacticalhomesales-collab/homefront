"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import {
	SELLING_CONTACT_LABEL,
	SELLING_HEADLINE,
	SELLING_HERO_LINE_ONE,
	SELLING_HERO_LINE_TWO,
	SELLING_SUBMIT_LABEL,
	SELLING_THANKS,
	SELLING_WHAT_YOU_GET,
	SELLING_WHAT_YOU_GET_POINTS,
	sellingLeadName,
	sellingTapConsent,
} from "@/lib/sellingPage";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import PartialSaveNotice from "./PartialSaveNotice";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { SMS_DRAFTS } from "@/lib/smsLink";
import {
	SELLER_VIDEO_POSTER,
	SELLER_VIDEO_POSTER_HEIGHT,
	SELLER_VIDEO_POSTER_WIDTH,
	SELLER_VIDEO_SRC,
} from "@/lib/sellerVideo";
import BuyerConsentLine from "./BuyerConsentLine";
import LeadFullTerms from "./LeadFullTerms";
import TcpaDisclosure from "./TcpaDisclosure";
import SellerVideo from "./SellerVideo";
import { BuyerContactButtons, BuyerLandingShell, BuyerWhatYouGet } from "./BuyerLandingChrome";
import { LEAD_IDENTITY_EVENT, prefillFromCapturedIdentity, readPrefillIdentity } from "@/lib/leadIdentityPrefill";

const field =
	"h-[34px] min-h-[34px] w-full appearance-none rounded-[10px] border border-[#d7e0ea] bg-white px-3 py-0 text-base font-semibold leading-none text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[16px] border border-[#2b4568] bg-[#172840] p-1.5 text-white shadow-xl";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

function sellingPartialDraft(name: string, contact: string) {
	const value = contact.trim();
	if (value.includes("@")) return { name, email: value };
	return { name, phone: value };
}

export default function SellingLanding() {
	return (
		<BuyerLandingShell
			lineOne={SELLING_HERO_LINE_ONE}
			lineTwo={SELLING_HERO_LINE_TWO}
			videoReady
			video={
				<SellerVideo
					variant="seller"
					compact
					src={SELLER_VIDEO_SRC}
					poster={SELLER_VIDEO_POSTER}
					posterWidth={SELLER_VIDEO_POSTER_WIDTH}
					posterHeight={SELLER_VIDEO_POSTER_HEIGHT}
				/>
			}
			afterForm={<BuyerWhatYouGet heading={SELLING_WHAT_YOU_GET} points={SELLING_WHAT_YOU_GET_POINTS} />}
			terms={
				<LeadFullTerms id="selling-full-terms">
					<TcpaDisclosure id="selling-full-terms-text" buttonLabel={SELLING_SUBMIT_LABEL} />
				</LeadFullTerms>
			}
		>
			<SellingForm />
			<span className="sr-only">{SELLING_HEADLINE}</span>
		</BuyerLandingShell>
	);
}

function SellingForm() {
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
	const draft = sellingPartialDraft(name, contact);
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
		const next = sellingPartialDraft(name, contact);
		schedulePartialLeadSave("selling", next, timer);
		const idle = idleTimer;
		schedulePartialIdleAlert("selling", next, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [name, contact]);

	useEffect(() => {
		const flush = () => {
			if (sent.current) return;
			flushPartialLeadBeacon("selling", draftRef.current);
			sendPartialIdleAlert("selling", draftRef.current, true);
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
		const consent = sellingTapConsent(consentedAt);
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: sellingLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "selling_page",
						offer: "seller",
						property_address: null,
						notes: "Seller contact",
						page_path: "/selling",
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
		rememberLeadFormSubmit({ name: sellingLeadName(name), email: resolved.email });
		void markPartialLeadSubmitted("selling", { name, phone: resolved.phone, email: resolved.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{SELLING_THANKS}
			</p>
		);
	}

	return (
		<form className={card} data-partial-managed="selling" data-hf-buyer-form="" onSubmit={(event) => void submit(event)}>
			<label className="block">
				<span className="sr-only">Name</span>
				<input
					className={field}
					value={name}
					onChange={(event) => setName(event.target.value)}
					onBlur={() => flushPartialLeadSave("selling", sellingPartialDraft(name, contact), partialTimer)}
					autoComplete="name"
					maxLength={100}
					placeholder="Name"
					aria-label="Name"
				/>
			</label>
			<label className="mt-0.5 block">
				<span className="sr-only">{SELLING_CONTACT_LABEL}</span>
				<input
					className={field}
					value={contact}
					onChange={(event) => setContact(event.target.value)}
					onBlur={() => flushPartialLeadSave("selling", sellingPartialDraft(name, contact), partialTimer)}
					autoComplete="tel"
					maxLength={200}
					placeholder={SELLING_CONTACT_LABEL}
					aria-label={SELLING_CONTACT_LABEL}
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
				aria-describedby="selling-lead-consent"
				data-hf-cta=""
				className="mt-1.5 flex h-10 min-h-[40px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] disabled:opacity-60"
			>
				{saving ? "Sending…" : SELLING_SUBMIT_LABEL}
			</button>
			<BuyerConsentLine id="selling-lead-consent" termsId="selling-full-terms" />
			<BuyerContactButtons draft={SMS_DRAFTS.seller} offer="seller" />
			<PartialSaveNotice />
		</form>
	);
}
