"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { CONTACT_EITHER_MESSAGE, PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import {
	BUYER_AREAS,
	BUYER_BUDGETS,
	BUYER_BUTTON_NOTE,
	BUYER_HEADLINE,
	BUYER_SUBHEAD,
	BUYER_SEND_DISCLOSURE,
	BUYER_SUBMIT_LABEL,
	BUYER_TEXT_LABEL,
	BUYER_THANKS,
	BUYER_TRUST,
	buyerLeadName,
	buyerRequestNotes,
	buyerSmsDraft,
	buyerTapConsent,
} from "@/lib/buyerLanding";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { smsHref } from "@/lib/smsLink";
import { homeDisplay } from "./homeFont";
import SiteHeader from "./SiteHeader";
import TeamPhoto from "./TeamPhoto";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-1 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";
const chip = "min-h-8 rounded-full border px-2 text-xs leading-none font-bold";

export default function BuyerTextLanding({
	headline = BUYER_HEADLINE,
	initialAreas = [],
}: {
	headline?: string;
	initialAreas?: string[];
}) {
	const [areas, setAreas] = useState<string[]>(initialAreas);
	const [budget, setBudget] = useState("");
	const draft = buyerSmsDraft(areas, budget);

	return (
		<div className="min-h-screen bg-[#f6f4f0] text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked dense homeLink />
			<main className="mx-auto max-w-lg px-4 pb-10 pt-2">
				<h1 className={`${homeDisplay.className} text-[28px] leading-[1.08] tracking-[-0.03em] text-[#14233a] sm:text-[32px] sm:leading-[1.15]`}>{headline}</h1>
				<p className="mt-1 text-base leading-snug text-[#3e5166]">{BUYER_SUBHEAD}</p>
				<div className="mt-2 grid grid-cols-2 gap-2" data-hf-contact-cta="" data-sms-offer="buyer" data-sms-body={draft}>
					<a
						href={smsHref(draft)}
						data-hf-text-us=""
						onClick={(event) => onTextUsClick(draft, event)}
						className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
					>
						{BUYER_TEXT_LABEL}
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
				<BuyerHomesForm areas={areas} budget={budget} onAreas={setAreas} onBudget={setBudget} />
				<TeamPhoto />
				<p className="mt-2 text-sm leading-snug text-[#14233a]">{BUYER_TRUST}</p>
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}

function BuyerHomesForm({
	areas,
	budget,
	onAreas,
	onBudget,
}: {
	areas: string[];
	budget: string;
	onAreas: (areas: string[]) => void;
	onBudget: (budget: string) => void;
}) {
	const sent = useRef(false);
	const noted = useRef({ name: false, phone: false });
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	function toggleArea(area: string) {
		const selected = areas.includes(area);
		onAreas(selected ? areas.filter((item) => item !== area) : [...areas, area]);
		if (!selected) logSiteEvent("area_selected", { area });
	}

	function noteName(value: string) {
		if (noted.current.name || !value.trim()) return;
		noted.current.name = true;
		logSiteEvent("name_entered");
	}

	function notePhone(value: string) {
		if (noted.current.phone || !normalizeMobilePhone(value)) return;
		noted.current.phone = true;
		logSiteEvent("phone_entered");
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		const consentedAt = new Date().toISOString();
		logSiteEvent("submit_clicked");
		if (areas.length === 0) {
			setError("Choose at least one area.");
			logSiteEvent("submit_error", { error: "missing_area" });
			return;
		}
		if (!budget) {
			setError("Choose a budget.");
			logSiteEvent("submit_error", { error: "missing_budget" });
			return;
		}
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message);
			logSiteEvent("submit_error", { error: contact.message === CONTACT_EITHER_MESSAGE ? "missing_contact" : "invalid_contact" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const stored = readLandingAttribution();
		const consent = buyerTapConsent(consentedAt);
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: buyerLeadName(name),
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: consent.sms_consent,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...attributionWithLanding(window.location.search, stored),
						source: "buyer_homes_form",
						offer: "buyer",
						area: areas.join(", "),
						budget,
						notes: buyerRequestNotes(areas, budget),
						page_path: window.location.pathname,
						sms_consent: consent.sms_consent,
						consent_text: consent.consent_text,
						consented_at: consent.consented_at,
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
		return <p className="mt-4 text-lg font-bold text-[#14233a]">{BUYER_THANKS}</p>;
	}

	return (
		<form className="mt-2" onSubmit={(event) => void submit(event)}>
			<fieldset>
				<legend className="text-sm font-bold leading-none">Area</legend>
				<div className="mt-1 flex flex-wrap gap-1">
					{BUYER_AREAS.map((area) => {
						const selected = areas.includes(area);
						return (
							<button
								key={area}
								type="button"
								aria-pressed={selected}
								onClick={() => toggleArea(area)}
								className={`${chip} ${selected ? "border-[#1f6fa8] bg-[#1f6fa8] text-white" : "border-[rgba(20,35,58,0.16)] bg-white text-[#14233a]"}`}
							>
								{area}
							</button>
						);
					})}
				</div>
			</fieldset>
			<fieldset className="mt-1.5">
				<legend className="text-sm font-bold leading-none">Budget</legend>
				<div className="mt-1 flex flex-wrap gap-1">
					{BUYER_BUDGETS.map((option) => {
						const selected = budget === option;
						return (
							<button
								key={option}
								type="button"
								aria-pressed={selected}
								onClick={() => {
									onBudget(option);
									logSiteEvent("budget_selected", { budget: option });
								}}
								className={`${chip} ${selected ? "border-[#1f6fa8] bg-[#1f6fa8] text-white" : "border-[rgba(20,35,58,0.16)] bg-white text-[#14233a]"}`}
							>
								{option}
							</button>
						);
					})}
				</div>
			</fieldset>
			<label className="mt-1.5 block text-sm font-bold leading-none">
				Name <span className="font-normal text-[#5c6b7c]">(optional)</span>
				<input
					className={field}
					value={name}
					onChange={(event) => {
						setName(event.target.value);
						noteName(event.target.value);
					}}
					onBlur={(event) => noteName(event.target.value)}
					autoComplete="name"
					maxLength={100}
				/>
			</label>
			<label className="mt-1.5 block text-sm font-bold leading-none">
				{PHONE_OR_EMAIL_LABEL}
				<input
					className={field}
					value={phone}
					onChange={(event) => {
						setPhone(event.target.value);
						notePhone(event.target.value);
					}}
					onBlur={(event) => notePhone(event.target.value)}
					inputMode="tel"
					autoComplete="tel"
					maxLength={24}
				/>
			</label>
			<label className="mt-1.5 block text-sm font-bold leading-none">
				Email
				<input
					className={field}
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					type="email"
					inputMode="email"
					autoComplete="email"
					maxLength={200}
				/>
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			{error ? (
				<p role="alert" className="mt-1.5 text-sm">
					{error}
				</p>
			) : null}
			<button disabled={saving} className="mt-1.5 flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white disabled:opacity-60">
				{saving ? "Sending…" : BUYER_SUBMIT_LABEL}
			</button>
			<p data-hf-consent="" className="mt-1 text-center text-[12px] leading-[16px] text-[#5c6b7c]">{BUYER_SEND_DISCLOSURE}</p>
			<p className="mt-2 text-xs leading-snug text-[#3e5166]">{BUYER_BUTTON_NOTE}</p>
		</form>
	);
}
