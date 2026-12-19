"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { resolveLeadContact } from "@/lib/leadContact";
import {
	LOCAL_LISTINGS_CONSENT,
	LOCAL_LISTINGS_CONTACT_LABEL,
	LOCAL_LISTINGS_SUBMIT,
	LOCAL_LISTINGS_THANKS,
	customMarketReportHeading,
	localListingsLeadName,
	normalizeCity,
	normalizeState,
} from "@/lib/localListings";
import { buildApiUrl } from "@/lib/publicApp";
import { homeDisplay } from "./homeFont";

const CARD = "relative overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840]";
const FIELD =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-2 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function CustomMarketReportCard({
	city,
	state,
}: {
	city: string | null;
	state: string | null;
}) {
	const sent = useRef(false);
	const [pickedCity, setPickedCity] = useState(city || "");
	const [pickedState, setPickedState] = useState(state || "");
	const [cityDraft, setCityDraft] = useState(city || "");
	const [stateDraft, setStateDraft] = useState(state || "");
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	const activeCity = normalizeCity(pickedCity);
	const activeState = normalizeState(pickedState);
	const heading = activeCity && activeState ? customMarketReportHeading(activeCity, activeState) : "Get a custom city market report";

	function applyCity(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const nextCity = normalizeCity(cityDraft);
		const nextState = normalizeState(stateDraft) || (nextCity ? "CA" : null);
		if (!nextCity || !nextState) {
			setError("Enter a city and state.");
			return;
		}
		setError("");
		setPickedCity(nextCity);
		setPickedState(nextState);
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		if (!activeCity || !activeState) {
			setError("Enter a city and state.");
			return;
		}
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
					lead_name: localListingsLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "market_report_custom",
						offer: "buyer",
						area: `${activeCity}, ${activeState}`,
						notes: `Custom ${activeCity} market report request`,
						page_path: "/market-report",
						sms_consent: true,
						consent_text: LOCAL_LISTINGS_CONSENT,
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
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	return (
		<section className={`${CARD} mt-4 p-4 md:p-5`} aria-labelledby="custom-market-report-heading" data-hf-custom-market-report="">
			<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
			<h2 id="custom-market-report-heading" className={`${homeDisplay.className} text-[20px] leading-tight font-extrabold tracking-[-0.03em] text-white`}>
				{heading}
			</h2>
			<form className="mt-3 grid grid-cols-[minmax(0,1fr)_4.5rem_auto] gap-2" onSubmit={applyCity}>
				<label className="sr-only" htmlFor="custom-market-city">
					City
				</label>
				<input
					id="custom-market-city"
					className={FIELD}
					value={cityDraft}
					onChange={(event) => setCityDraft(event.target.value)}
					placeholder="City"
					autoComplete="address-level2"
					maxLength={60}
				/>
				<label className="sr-only" htmlFor="custom-market-state">
					State
				</label>
				<input
					id="custom-market-state"
					className={FIELD}
					value={stateDraft}
					onChange={(event) => setStateDraft(event.target.value.toUpperCase())}
					placeholder="ST"
					autoComplete="address-level1"
					maxLength={2}
				/>
				<button type="submit" data-hf-cta="" className="min-h-11 rounded-full border border-[#2b4568] bg-[#101c2e] px-3 text-sm font-bold text-white">
					Go
				</button>
			</form>
			{done ? (
				<p className="mt-3 text-base font-bold text-white" role="status">
					{LOCAL_LISTINGS_THANKS}
				</p>
			) : activeCity && activeState ? (
				<form className="mt-3" onSubmit={(event) => void submit(event)}>
					<label className="block text-[13px] font-bold leading-none text-white">
						Name
						<input className={FIELD} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
					</label>
					<label className="mt-2 block text-[13px] font-bold leading-none text-white">
						{LOCAL_LISTINGS_CONTACT_LABEL}
						<input className={FIELD} value={contact} onChange={(event) => setContact(event.target.value)} autoComplete="tel" maxLength={200} />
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
						aria-describedby="custom-market-consent"
						data-hf-cta=""
						className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
					>
						{saving ? "Sending…" : LOCAL_LISTINGS_SUBMIT}
					</button>
					<p id="custom-market-consent" data-hf-consent="" className="mt-1 text-center text-[11px] leading-[14px] text-slate-400">
						{LOCAL_LISTINGS_CONSENT}
					</p>
				</form>
			) : error ? (
				<p role="alert" className="mt-1.5 text-sm text-[#fbbf24]">
					{error}
				</p>
			) : (
				<p className="mt-2 text-sm text-[#cbd5e1]">Enter a city to request a custom report.</p>
			)}
		</section>
	);
}
