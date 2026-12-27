"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { EITHER_CHANNEL_CONSENT, resolveLeadContact } from "@/lib/leadContact";
import {
	NEIGHBOR_NEWS_ALERT_HEADING,
	NEIGHBOR_NEWS_ALERT_THANKS,
	NEIGHBOR_NEWS_CONTACT_LABEL,
	NEIGHBOR_NEWS_SUBMIT_LABEL,
} from "@/lib/neighborNews";
import { buildApiUrl } from "@/lib/publicApp";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-2 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[18px] border border-[#2b4568] bg-[#172840] p-4 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)] max-md:mr-14";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function NeighborNewsAlertForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [area, setArea] = useState("");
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
		const place = area.trim();
		const notes = place ? `Neighborhood sale alerts: ${place}` : "Neighborhood sale alerts";
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim() || "Website lead",
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					notes,
					journey: {
						...stored,
						...live,
						source: "neighbor_news_alerts",
						offer: "seller",
						area: place || undefined,
						notes,
						page_path: "/neighbor-news",
						sms_consent: true,
						consent_text: EITHER_CHANNEL_CONSENT,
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
		rememberLeadFormSubmit({ name: name.trim(), email: resolved.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className={`${card} text-base font-bold text-white`} role="status">
				{NEIGHBOR_NEWS_ALERT_THANKS}
			</p>
		);
	}

	return (
		<section className={card} aria-labelledby="neighbor-news-alert-heading">
			<h2 id="neighbor-news-alert-heading" className="text-[22px] font-semibold tracking-[-0.02em] text-white">
				{NEIGHBOR_NEWS_ALERT_HEADING}
			</h2>
			<p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">
				Leave a phone number or email, and a city or neighborhood if you want. We will follow up when there is news to share.
			</p>
			<form className="mt-3" onSubmit={(event) => void submit(event)}>
				<label className="block text-[13px] font-bold leading-none text-white">
					Name
					<input id="name" name="name" type="text" className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
				</label>
				<label className="mt-2 block text-[13px] font-bold leading-none text-white">
					{NEIGHBOR_NEWS_CONTACT_LABEL}
					<input
						id="tel"
						name="tel"
						type="text"
						inputMode="text"
						className={field}
						value={contact}
						onChange={(event) => setContact(event.target.value)}
						autoComplete="tel"
						maxLength={200}
					/>
				</label>
				<label className="mt-2 block text-[13px] font-bold leading-none text-white">
					City or neighborhood, optional
					<input
						id="address-level2"
						name="address-level2"
						type="text"
						className={field}
						value={area}
						onChange={(event) => setArea(event.target.value)}
						placeholder="Fallbrook, Oceanside, Temecula…"
						autoComplete="address-level2"
						maxLength={80}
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
				<LeadConsentShort id="neighbor-news-lead-consent" buttonLabel={NEIGHBOR_NEWS_SUBMIT_LABEL} about="your neighborhood alerts" termsId="neighbor-news-full-terms" />
				<button
					disabled={saving}
					aria-describedby="neighbor-news-lead-consent"
					data-hf-cta=""
					className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
				>
					{saving ? "Sending…" : NEIGHBOR_NEWS_SUBMIT_LABEL}
				</button>
			</form>
			<LeadFullTerms id="neighbor-news-full-terms">{EITHER_CHANNEL_CONSENT}</LeadFullTerms>
		</section>
	);
}
