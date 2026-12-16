"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { trackContactAction, logSiteEvent } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution } from "@/lib/landingAttribution";
import { EITHER_CHANNEL_CONSENT, PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import ContactTiles from "@/components/site/ContactTiles";
import { type SmsOffer } from "@/lib/smsLink";
import { SHOWING_CHOICES, SHOWING_TIMES, showingTiming, upcomingShowingDays, type ShowingChoice, type ShowingTime } from "@/lib/showingSchedule";

const field =
	"mt-1 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-3 text-base text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

function dayChipClass(selected: boolean) {
	return selected
		? "min-h-11 shrink-0 rounded-full border border-transparent bg-[#1f6fa8] px-3 text-[13px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
		: "min-h-11 shrink-0 rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-[13px] font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]";
}

function choiceClass(selected: boolean) {
	return selected
		? "flex min-h-11 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white"
		: "flex min-h-11 w-full items-center justify-center rounded-full bg-[#f3f6fa] px-4 text-base font-bold text-[#14233a]";
}

export default function ShowingRequest({
	pagePath,
	initialNeighborhood,
	smsOffer,
}: {
	pagePath: string;
	initialNeighborhood: string;
	smsOffer?: SmsOffer;
}) {
	const locked = useRef(false);
	const opened = useRef(false);
	const [days] = useState(() => upcomingShowingDays());
	const [saved, setSaved] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [firstName, setFirstName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [neighborhood, setNeighborhood] = useState(initialNeighborhood);
	const [choice, setChoice] = useState<ShowingChoice | null>(null);
	const [pickDay, setPickDay] = useState(false);
	const [day, setDay] = useState<string | null>(null);
	const [timeOfDay, setTimeOfDay] = useState<ShowingTime | null>(null);
	const [textConsent, setTextConsent] = useState(false);
	const [savedConsent, setSavedConsent] = useState(false);
	const [company, setCompany] = useState("");

	function noteStart() {
		if (opened.current) return;
		opened.current = true;
		logSiteEvent("form_start");
	}

	function chooseWindow(next: ShowingChoice) {
		setChoice(next);
		if (next === "Just looking") {
			setDay(null);
			setTimeOfDay(null);
			setPickDay(false);
		}
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (locked.current) return;
		if (company.trim()) {
			setSaved(true);
			return;
		}
		const name = firstName.trim();
		const place = neighborhood.trim();
		const timing = showingTiming({ choice, day, time: timeOfDay });
		if (name.length < 1) {
			setError("Enter your first name.");
			return;
		}
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message);
			return;
		}
		if (place.length < 2) {
			setError("Enter the home or neighborhood.");
			return;
		}
		locked.current = true;
		setSaving(true);
		setError("");
		const journey: Record<string, string> = {
			...attributionWithLanding(window.location.search, readLandingAttribution()),
			source: "showing_request",
			lead_type: "showing request",
			offer: "showing request",
			area: place,
			neighborhood: place,
			timing,
			page_path: pagePath,
		};
		if (timing) journey.timing = timing;
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name,
					lead_phone: contact.phone,
					lead_email: contact.email,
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

	return (
		<div id="showing-request" className="scroll-mt-4">
			{smsOffer ? <ContactTiles offer={smsOffer} className="mb-3" /> : null}
			<section className="min-w-0 max-w-full rounded-[18px] bg-white p-4 text-[#14233a] shadow-[0_14px_32px_rgba(0,0,0,0.28)]">
				<p className="text-2xl font-bold tracking-[-0.02em] text-[#14233a]">I want to see a house</p>
				{saved && !savedConsent ? (
					<div className="mt-4">
						<p role="status" className="text-sm leading-snug">Got it.</p>
						<a
							href="tel:+14424368161"
							onClick={() => trackContactAction("call")}
							className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] text-base font-bold text-[#14233a]"
						>
							Call (442) 436-8161
						</a>
						<SavedLinks />
					</div>
				) : null}
				{saved && savedConsent ? (
					<div className="mt-4">
						<p role="status" className="text-base leading-snug text-[#3e5166]">
							{phone.trim() ? "Got it. An agent will text you shortly to set up a showing." : "Got it."}
						</p>
						<SavedLinks />
					</div>
				) : null}
				{!saved ? (
					<form data-site-form-start="logged" noValidate onFocus={noteStart} onSubmit={submit} className="mt-4 grid min-w-0 gap-4 text-sm font-medium">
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
						<fieldset className="min-w-0">
							<legend className="font-semibold">When would you like to see it?</legend>
							<div className="mt-2 grid gap-2">
								{SHOWING_CHOICES.map((item) => (
									<button
										key={item}
										type="button"
										aria-pressed={choice === item}
										onClick={() => chooseWindow(item)}
										className={choiceClass(choice === item)}
									>
										{item}
									</button>
								))}
							</div>
							<button
								type="button"
								aria-expanded={pickDay}
								onClick={() => setPickDay((value) => !value)}
								className="mt-3 min-h-11 text-left text-sm font-bold text-[#1f6fa8]"
							>
								Pick a specific day (optional)
							</button>
							{pickDay ? (
								<>
									<div className="mt-2 flex min-w-0 flex-wrap gap-2">
										{days.map((item) => (
											<button
												key={item.key}
												type="button"
												aria-pressed={day === item.label}
												onClick={() => setDay(item.label)}
												className={dayChipClass(day === item.label)}
											>
												{item.label}
											</button>
										))}
									</div>
									<div className="mt-2 flex min-w-0 flex-wrap gap-2">
										{SHOWING_TIMES.map((time) => (
											<button
												key={time}
												type="button"
												aria-pressed={timeOfDay === time}
												onClick={() => setTimeOfDay(time)}
												className={dayChipClass(timeOfDay === time)}
											>
												{time}
											</button>
										))}
									</div>
								</>
							) : null}
						</fieldset>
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
							{PHONE_OR_EMAIL_LABEL}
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
							Email
							<input
								className={field}
								name="email"
								type="email"
								inputMode="email"
								autoComplete="email"
								maxLength={200}
								value={email}
								onChange={(event) => setEmail(event.target.value)}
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
						<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
							<input
								className="mt-1"
								type="checkbox"
								name="sms_consent"
								checked={textConsent}
								onChange={(event) => setTextConsent(event.target.checked)}
							/>
							<span>{EITHER_CHANNEL_CONSENT}</span>
						</label>
						{error ? <p role="alert">{error}</p> : null}
						<button
							disabled={saving}
							className="scroll-mb-6 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] px-5 text-base font-bold text-white shadow-[0_6px_16px_rgba(20,40,75,0.08)] hover:bg-[#1a6296] disabled:opacity-60"
						>
							{saving ? "Sending…" : "Send"}
						</button>
					</form>
				) : null}
			</section>
		</div>
	);
}

function SavedLinks() {
	return (
		<div className="mt-3 grid gap-2">
			<Link href="/areas" className="flex min-h-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] text-sm font-bold text-[#14233a]">
				Browse areas
			</Link>
			<Link href="/" className="flex min-h-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] text-sm font-bold text-[#14233a]">
				Back to home
			</Link>
		</div>
	);
}
