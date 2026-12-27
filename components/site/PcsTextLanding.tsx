"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { CONTACT_EITHER_MESSAGE, resolveLeadContact } from "@/lib/leadContact";
import {
	PCS_ARRIVAL_PLACEHOLDER,
	PCS_CONSENT,
	PCS_HEADLINE,
	PCS_LOCATION_PLACEHOLDER,
	PCS_SMS,
	PCS_SUBMIT_LABEL,
	PCS_THANKS,
	pcsLeadNotes,
	type PcsIntent,
} from "@/lib/pcsLanding";
import { buildApiUrl } from "@/lib/publicApp";
import ContactTiles from "./ContactTiles";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-1 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const pill =
	"flex min-h-8 flex-1 items-center justify-center rounded-full border px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]";
const card = "mt-2 rounded-[18px] border border-[#2b4568] bg-[#172840] p-2.5 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

export default function PcsTextLanding({ headline = PCS_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-4 pt-2">
				<h1 className={`${homeDisplay.className} text-[26px] leading-[1.08] tracking-[-0.03em] text-white sm:text-[36px]`}>{headline}</h1>
				<PcsForm />
				<TeamPhoto className="mt-4 block" />
				<ContactTiles offer="general" className="mt-3" layout="row" onNavy draft={PCS_SMS} />
				<LeadFullTerms id="pcs-full-terms">{PCS_CONSENT}</LeadFullTerms>
			</main>
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224
			</footer>
		</div>
	);
}

function PcsForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [arrival, setArrival] = useState("");
	const [location, setLocation] = useState("");
	const [intent, setIntent] = useState<PcsIntent | "">("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		const leadName = name.trim();
		const arrivalDate = arrival.trim();
		const place = location.trim();
		if (leadName.length < 2) {
			setError("Enter your name.");
			logSiteEvent("submit_error", { error: "invalid_name" });
			return;
		}
		if (!arrivalDate) {
			setError("Enter an approximate arrival date.");
			logSiteEvent("submit_error", { error: "invalid_arrival" });
			return;
		}
		if (!place) {
			setError("Enter a base, city, or area.");
			logSiteEvent("submit_error", { error: "invalid_location" });
			return;
		}
		if (intent !== "buy" && intent !== "rent") {
			setError("Choose buy or rent.");
			logSiteEvent("submit_error", { error: "invalid_intent" });
			return;
		}
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message === CONTACT_EITHER_MESSAGE ? "Add a mobile phone or email so we can reply." : contact.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const notes = pcsLeadNotes(arrivalDate, place, intent);
		const consentedAt = new Date().toISOString();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: leadName,
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					notes,
					journey: {
						...stored,
						...live,
						source: "pcs_move_form",
						offer: "pcs",
						area: place,
						timing: arrivalDate,
						intent,
						notes,
						page_path: window.location.pathname,
						sms_consent: true,
						consent_text: PCS_CONSENT,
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
		rememberLeadFormSubmit({ name: leadName, email: contact.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{PCS_THANKS}
			</p>
		);
	}

	return (
		<form className={card} onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-none text-white">
				Name
				<input id="name" name="name" type="text" className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1 block text-[13px] font-bold leading-none text-white">
				Approximate arrival date
				<input
					id="arrival"
					name="arrival"
					type="text"
					className={field}
					value={arrival}
					onChange={(event) => setArrival(event.target.value)}
					placeholder={PCS_ARRIVAL_PLACEHOLDER}
					autoComplete="off"
					maxLength={40}
				/>
			</label>
			<label className="mt-1 block text-[13px] font-bold leading-none text-white">
				Location
				<input
					id="address-level2"
					name="address-level2"
					type="text"
					className={field}
					value={location}
					onChange={(event) => setLocation(event.target.value)}
					placeholder={PCS_LOCATION_PLACEHOLDER}
					autoComplete="address-level2"
					maxLength={80}
				/>
			</label>
			<fieldset className="mt-1">
				<legend className="text-[13px] font-bold leading-none text-white">Looking to buy or rent?</legend>
				<div className="mt-1 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Looking to buy or rent?">
					<button
						type="button"
						role="radio"
						aria-checked={intent === "buy"}
						onClick={() => setIntent("buy")}
						className={`${pill} ${intent === "buy" ? "border-[#38bdf8] bg-[#38bdf8] text-[#101c2e]" : "border-[#2b4568] bg-[#0f1b2d] text-white"}`}
					>
						Buy
					</button>
					<button
						type="button"
						role="radio"
						aria-checked={intent === "rent"}
						onClick={() => setIntent("rent")}
						className={`${pill} ${intent === "rent" ? "border-[#38bdf8] bg-[#38bdf8] text-[#101c2e]" : "border-[#2b4568] bg-[#0f1b2d] text-white"}`}
					>
						Rent
					</button>
				</div>
			</fieldset>
			<label className="mt-1 block text-[13px] font-bold leading-none text-white">
				Mobile phone
				<input
					id="tel"
					name="tel"
					type="tel"
					className={field}
					value={phone}
					onChange={(event) => setPhone(event.target.value)}
					inputMode="tel"
					autoComplete="tel"
					maxLength={24}
				/>
			</label>
			<label className="mt-1 block text-[13px] font-bold leading-none text-white">
				Email <span className="font-normal text-slate-400">(optional)</span>
				<input
					id="email"
					name="email"
					type="email"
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
			{error ? (
				<p role="alert" className="mt-1.5 text-sm text-[#fbbf24]">
					{error}
				</p>
			) : null}
			<LeadConsentShort id="pcs-lead-consent" buttonLabel={PCS_SUBMIT_LABEL} about="your move" termsId="pcs-full-terms" />
			<button
				disabled={saving}
				aria-describedby="pcs-lead-consent"
				className="mt-1.5 flex min-h-10 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
			>
				{saving ? "Sending…" : PCS_SUBMIT_LABEL}
			</button>
		</form>
	);
}
