"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { EITHER_CHANNEL_CONSENT, resolveLeadContact } from "@/lib/leadContact";
import {
	MARKET_REPORT_CUSTOM_SOURCE,
	MARKET_REPORT_CUSTOM_SUBMIT,
	MARKET_REPORT_CUSTOM_THANKS,
} from "@/lib/marketReport";
import { buildApiUrl } from "@/lib/publicApp";
import { formatVisitorPlace, type VisitorLocation } from "@/lib/visitorLocation";

const field =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-2 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function CustomMarketReportForm({ location }: { location: VisitorLocation }) {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const place = formatVisitorPlace(location);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		if (name.trim().length < 2) {
			setError("Enter your name.");
			logSiteEvent("submit_error", { error: "missing_name" });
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
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: MARKET_REPORT_CUSTOM_SOURCE,
						offer: "seller",
						city: location.city,
						state: location.state,
						area: place,
						notes: `Custom market report request for ${place}`,
						page_path: "/market-report",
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
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return (
			<p className="mt-3 text-base font-bold text-white" role="status">
				{MARKET_REPORT_CUSTOM_THANKS}
			</p>
		);
	}

	return (
		<form className="mt-3" onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-none text-white">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-2 block text-[13px] font-bold leading-none text-white">
				Phone or email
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
			<button
				disabled={saving}
				aria-describedby="market-report-custom-consent"
				data-hf-cta=""
				className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
			>
				{saving ? "Sending…" : MARKET_REPORT_CUSTOM_SUBMIT}
			</button>
			<p id="market-report-custom-consent" data-hf-consent="" className="mt-1.5 text-center text-[11px] leading-[14px] text-slate-400">
				{EITHER_CHANNEL_CONSENT}
			</p>
		</form>
	);
}
