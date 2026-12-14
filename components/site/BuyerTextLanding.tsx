"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import {
	BUYER_ADDRESS_DRAFT,
	BUYER_AREAS,
	BUYER_BUDGETS,
	BUYER_BUTTON_NOTE,
	BUYER_CONSENT_LABEL,
	BUYER_HEADLINE,
	BUYER_SUBHEAD,
	BUYER_SUBMIT_LABEL,
	BUYER_TEAM_PHOTO_HEIGHT,
	BUYER_TEAM_PHOTO_JPEG,
	BUYER_TEAM_PHOTO_WEBP,
	BUYER_TEAM_PHOTO_WIDTH,
	BUYER_TEXT_LABEL,
	BUYER_THANKS,
	BUYER_TRUST,
	buyerRequestNotes,
} from "@/lib/buyerLanding";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { smsHref } from "@/lib/smsLink";
import SiteHeader from "./SiteHeader";

const field = "mt-1 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-3 text-base font-normal text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

export default function BuyerTextLanding({
	headline = BUYER_HEADLINE,
	initialAreas = [],
}: {
	headline?: string;
	initialAreas?: string[];
}) {
	return (
		<div className="min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked />
			<main className="mx-auto max-w-lg px-4 pb-10 pt-3">
				<h1 className="text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-[#1f6fa8] sm:text-[32px]">{headline}</h1>
				<p className="mt-2 text-base leading-snug text-[#3e5166]">{BUYER_SUBHEAD}</p>
				<div className="mt-3 grid grid-cols-2 gap-2" data-hf-contact-cta="" data-sms-offer="buyer" data-sms-body={BUYER_ADDRESS_DRAFT}>
					<a
						href={smsHref(BUYER_ADDRESS_DRAFT)}
						data-hf-text-us=""
						onClick={(event) => onTextUsClick(BUYER_ADDRESS_DRAFT, event)}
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
				<BuyerHomesForm initialAreas={initialAreas} />
				<TeamPhoto />
				<p className="mt-2 text-sm leading-snug text-[#14233a]">{BUYER_TRUST}</p>
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}

function BuyerHomesForm({ initialAreas }: { initialAreas: string[] }) {
	const sent = useRef(false);
	const [areas, setAreas] = useState<string[]>(initialAreas);
	const [budget, setBudget] = useState("");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [consent, setConsent] = useState(false);
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	function toggleArea(area: string) {
		setAreas((current) => (current.includes(area) ? current.filter((item) => item !== area) : [...current, area]));
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		const leadName = name.trim();
		const digits = normalizeMobilePhone(phone);
		if (areas.length === 0) {
			setError("Choose at least one area.");
			return;
		}
		if (!budget) {
			setError("Choose a budget.");
			return;
		}
		if (leadName.length < 2) {
			setError("Enter your name.");
			return;
		}
		if (!digits) {
			setError("Enter a mobile number including the area code.");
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
					sms_consent: consent,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "buyer_homes_form",
						offer: "buyer",
						area: areas.join(", "),
						budget,
						notes: buyerRequestNotes(areas, budget),
						page_path: window.location.pathname,
					},
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
			if (!response.ok || payload?.ok !== true) throw new Error("save");
		} catch {
			setSaving(false);
			setError("We couldn't save that. Please try again or text us.");
			return;
		}
		sent.current = true;
		setSaving(false);
		setDone(true);
		trackContactAction("lead");
	}

	if (done) {
		return <p className="mt-4 text-lg font-bold text-[#14233a]">{BUYER_THANKS}</p>;
	}

	return (
		<form className="mt-4" onSubmit={(event) => void submit(event)}>
			<fieldset>
				<legend className="text-sm font-bold">Area</legend>
				<div className="mt-2 flex flex-wrap gap-2">
					{BUYER_AREAS.map((area) => {
						const selected = areas.includes(area);
						return (
							<button
								key={area}
								type="button"
								aria-pressed={selected}
								onClick={() => toggleArea(area)}
								className={`min-h-11 rounded-full border px-3 text-sm font-bold ${selected ? "border-[#1f6fa8] bg-[#1f6fa8] text-white" : "border-[rgba(20,35,58,0.16)] bg-white text-[#14233a]"}`}
							>
								{area}
							</button>
						);
					})}
				</div>
			</fieldset>
			<fieldset className="mt-4">
				<legend className="text-sm font-bold">Budget</legend>
				<div className="mt-2 flex flex-wrap gap-2">
					{BUYER_BUDGETS.map((option) => {
						const selected = budget === option;
						return (
							<button
								key={option}
								type="button"
								aria-pressed={selected}
								onClick={() => setBudget(option)}
								className={`min-h-11 rounded-full border px-3 text-sm font-bold ${selected ? "border-[#1f6fa8] bg-[#1f6fa8] text-white" : "border-[rgba(20,35,58,0.16)] bg-white text-[#14233a]"}`}
							>
								{option}
							</button>
						);
					})}
				</div>
			</fieldset>
			<label className="mt-4 block text-sm font-bold">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-3 block text-sm font-bold">
				Mobile phone
				<input className={field} value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" maxLength={24} />
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			<label className="mt-4 flex items-start gap-3 text-sm font-normal leading-snug text-[#3e5166]">
				<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
				<span>{BUYER_CONSENT_LABEL}</span>
			</label>
			{error ? (
				<p role="alert" className="mt-2 text-sm">
					{error}
				</p>
			) : null}
			<button disabled={saving} className="mt-4 flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-lg font-bold text-white disabled:opacity-60">
				{saving ? "Sending…" : BUYER_SUBMIT_LABEL}
			</button>
			<p className="mt-2 text-xs leading-snug text-[#3e5166]">{BUYER_BUTTON_NOTE}</p>
		</form>
	);
}

function TeamPhoto() {
	return (
		<picture>
			<source srcSet={BUYER_TEAM_PHOTO_WEBP} type="image/webp" />
			<img
				src={BUYER_TEAM_PHOTO_JPEG}
				alt="The four members of the HomeFront real estate team"
				width={BUYER_TEAM_PHOTO_WIDTH}
				height={BUYER_TEAM_PHOTO_HEIGHT}
				decoding="async"
				className="mt-6 h-auto w-full rounded-[18px]"
			/>
		</picture>
	);
}
