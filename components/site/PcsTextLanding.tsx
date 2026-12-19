"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import {
	PCS_CONSENT,
	PCS_HEADLINE,
	PCS_SMS,
	PCS_SUBHEAD,
	PCS_SUBMIT_LABEL,
	PCS_THANKS,
} from "@/lib/pcsLanding";
import { buildApiUrl } from "@/lib/publicApp";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { smsHref } from "@/lib/smsLink";
import { homeDisplay } from "./homeFont";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-1.5 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

export default function PcsTextLanding({ headline = PCS_HEADLINE }: { headline?: string }) {
	return (
		<div className="min-h-screen bg-[#f6f4f0] text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-10 pt-2">
				<h1 className={`${homeDisplay.className} text-[28px] leading-[1.08] tracking-[-0.03em] text-[#14233a] sm:text-[32px] sm:leading-[1.15]`}>{headline}</h1>
				<p className="mt-1 text-base leading-snug text-[#3e5166]">{PCS_SUBHEAD}</p>
				<div className="mt-2 grid grid-cols-2 gap-2" data-hf-contact-cta="" data-sms-offer="general" data-sms-body={PCS_SMS}>
					<a
						href={smsHref(PCS_SMS)}
						data-hf-text-us=""
						onClick={(event) => onTextUsClick(PCS_SMS, event)}
						className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
					>
						Text us
					</a>
					<a
						href="tel:+14424368161"
						onClick={onCallUsClick}
						aria-label="Call (442) 436-8161"
						className="flex min-h-12 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
					>
						Call
					</a>
				</div>
				<PcsForm />
				<TeamPhoto />
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}

function PcsForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		const consentedAt = new Date().toISOString();
		logSiteEvent("submit_clicked");
		const leadName = name.trim();
		const digits = normalizeMobilePhone(phone);
		if (leadName.length < 2) {
			setError("Enter your name.");
			logSiteEvent("submit_error", { error: "invalid_name" });
			return;
		}
		if (!digits) {
			setError("Enter a mobile number including the area code.");
			logSiteEvent("submit_error", { error: "invalid_phone" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: leadName,
					lead_phone: digits,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "pcs_move_form",
						offer: "pcs",
						notes: "PCS move / military relocation",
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
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return <p className="mt-4 text-lg font-bold text-[#14233a]">{PCS_THANKS}</p>;
	}

	return (
		<form className="mt-2" onSubmit={(event) => void submit(event)}>
			<label className="block text-sm font-bold leading-none">
				Name
				<input
					className={field}
					value={name}
					onChange={(event) => setName(event.target.value)}
					autoComplete="name"
					maxLength={100}
				/>
			</label>
			<label className="mt-2 block text-sm font-bold leading-none">
				Mobile phone
				<input
					className={field}
					value={phone}
					onChange={(event) => setPhone(event.target.value)}
					inputMode="tel"
					autoComplete="tel"
					maxLength={24}
				/>
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			{error ? (
				<p role="alert" className="mt-2 text-sm">
					{error}
				</p>
			) : null}
			<button disabled={saving} className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white disabled:opacity-60">
				{saving ? "Sending…" : PCS_SUBMIT_LABEL}
			</button>
			<p data-hf-consent="" className="mt-1 text-center text-[12px] leading-[16px] text-[#5c6b7c]">
				{PCS_CONSENT}
			</p>
		</form>
	);
}
