"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackContactAction, logSiteEvent } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";

const TIMING = ["This week", "This weekend", "Just looking"] as const;
const field =
	"mt-1 w-full rounded-lg border border-white/25 bg-[#151b22] px-3 py-3 text-base text-white focus:outline-2 focus:outline-rose-400";

export default function ShowingRequest({
	pagePath,
	initialNeighborhood,
}: {
	pagePath: string;
	initialNeighborhood: string;
}) {
	const locked = useRef(false);
	const opened = useRef(false);
	const [open, setOpen] = useState(false);
	const [saved, setSaved] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [firstName, setFirstName] = useState("");
	const [phone, setPhone] = useState("");
	const [neighborhood, setNeighborhood] = useState(initialNeighborhood);
	const [timing, setTiming] = useState("");
	const [textConsent, setTextConsent] = useState(false);
	const [savedConsent, setSavedConsent] = useState(false);
	const [company, setCompany] = useState("");

	function openForm() {
		setOpen(true);
		if (opened.current) return;
		opened.current = true;
		logSiteEvent("form_start");
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (locked.current) return;
		if (company.trim()) {
			setSaved(true);
			return;
		}
		const name = firstName.trim();
		const digits = normalizeMobilePhone(phone);
		const place = neighborhood.trim();
		if (name.length < 1) {
			setError("Enter your first name.");
			return;
		}
		if (!digits) {
			setError("Enter a mobile number including the area code.");
			return;
		}
		if (place.length < 2) {
			setError("Enter the home or neighborhood.");
			return;
		}
		if (!TIMING.includes(timing as (typeof TIMING)[number])) {
			setError("Choose when you'd like to see it.");
			return;
		}
		locked.current = true;
		setSaving(true);
		setError("");
		const journey: Record<string, string> = {
			...attributionFromSearch(window.location.search),
			source: "showing_request",
			lead_type: "showing request",
			offer: "showing request",
			area: place,
			neighborhood: place,
			timing,
			page_path: pagePath,
		};
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name,
					lead_phone: digits,
					sms_consent: textConsent,
					company: company.trim(),
					journey,
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
			if (!response.ok || payload?.ok !== true) throw new Error("Save failed");
		} catch {
			locked.current = false;
			setSaving(false);
			setError("We couldn't confirm your request. Please try again or call (442) 436-8161.");
			return;
		}
		setSavedConsent(textConsent);
		setSaved(true);
		trackContactAction("lead");
	}

	if (saved && !savedConsent) {
		return (
			<div className="mb-3 rounded-xl border border-white/20 p-4">
				<p role="status" className="text-sm leading-snug">Got it.</p>
				<a
					href="tel:+14424368161"
					className="mt-3 flex min-h-[56px] w-full items-center justify-center rounded-xl border border-white/35 px-4 py-4 text-base font-semibold text-white hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					Call (442) 436-8161
				</a>
			</div>
		);
	}

	if (saved) {
		return (
			<p role="status" className="mb-3 rounded-xl border border-white/20 p-4 text-sm leading-snug">
				Got it. An agent will text you shortly to set up a showing.
			</p>
		);
	}

	return (
		<div className="mb-3">
			<button
				type="button"
				onClick={openForm}
				aria-expanded={open}
				className="flex min-h-[56px] w-full items-center justify-center rounded-xl bg-white px-4 py-4 text-lg font-bold text-[#0b0f14] hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>
				I want to see a house
			</button>
			{open && (
				<form data-site-form-start="logged" noValidate onSubmit={submit} className="mt-3 grid gap-3 rounded-xl border border-white/20 p-4 text-sm font-medium">
					<div className="sr-only" aria-hidden="true">
						<label>
							Company
							<input
								name="company"
								tabIndex={-1}
								autoComplete="off"
								value={company}
								onChange={(event) => setCompany(event.target.value)}
							/>
						</label>
					</div>
					<label>
						First name
						<input
							className={field}
							name="first_name"
							autoComplete="given-name"
							maxLength={80}
							value={firstName}
							onChange={(event) => setFirstName(event.target.value)}
						/>
					</label>
					<label>
						Mobile phone
						<input
							className={field}
							name="phone"
							type="tel"
							inputMode="tel"
							autoComplete="tel"
							maxLength={24}
							value={phone}
							onChange={(event) => setPhone(event.target.value)}
						/>
					</label>
					<label>
						Which home or neighborhood?
						<input
							className={field}
							name="neighborhood"
							maxLength={120}
							value={neighborhood}
							onChange={(event) => setNeighborhood(event.target.value)}
						/>
					</label>
					<fieldset>
						<legend>When would you like to see it?</legend>
						{TIMING.map((choice) => (
							<label key={choice} className="mt-2 flex min-h-11 items-center gap-3 font-normal">
								<input
									type="radio"
									name="timing"
									value={choice}
									checked={timing === choice}
									onChange={() => setTiming(choice)}
								/>
								<span>{choice}</span>
							</label>
						))}
					</fieldset>
					<label className="flex items-start gap-3 text-xs font-normal leading-snug text-white/70">
						<input
							className="mt-1"
							type="checkbox"
							name="sms_consent"
							checked={textConsent}
							onChange={(event) => setTextConsent(event.target.checked)}
						/>
						<span>By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.</span>
					</label>
					{error && <p role="alert">{error}</p>}
					<button
						disabled={saving}
						className="rounded-lg bg-[#c32948] px-5 py-3.5 text-base font-bold text-white hover:bg-[#ac233e] disabled:opacity-60"
					>
						{saving ? "Sending…" : "Send"}
					</button>
				</form>
			)}
		</div>
	);
}
