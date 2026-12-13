"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackContactAction, logSiteEvent } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";
import { SHOWING_TIMES, showingTiming, upcomingShowingDays, type ShowingTime } from "@/lib/showingSchedule";

const field =
	"mt-1 w-full rounded-full border-0 bg-[#f3f6fa] px-4 py-3 text-base text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

function dayChipClass(selected: boolean) {
	return selected
		? "min-h-11 shrink-0 rounded-full border border-transparent bg-[#1f6fa8] px-3 text-[13px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
		: "min-h-11 shrink-0 rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-[13px] font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]";
}

function toggleChipClass(selected: boolean) {
	return selected
		? "shrink-0 rounded-full border-0 bg-[#1f6fa8] px-3 py-2 text-[13px] font-bold text-white"
		: "shrink-0 rounded-full border-0 bg-[#f3f6fa] px-3 py-2 text-[13px] font-bold text-[#14233a]";
}

function TextTileIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M7 18.5 3.8 21V6.4A2.4 2.4 0 0 1 6.2 4h11.6A2.4 2.4 0 0 1 20.2 6.4v8.2a2.4 2.4 0 0 1-2.4 2.4H7Z" />
		</svg>
	);
}

function CallTileIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M8 4.8h2.2l1.2 2.9-1.6 1.1a12 12 0 0 0 5.4 5.4l1.1-1.6 2.9 1.2V16c0 .8-.6 1.5-1.4 1.6A15.2 15.2 0 0 1 6.4 6.2c.1-.8.8-1.4 1.6-1.4Z" />
		</svg>
	);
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
	const [open, setOpen] = useState(false);
	const [saved, setSaved] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [firstName, setFirstName] = useState("");
	const [phone, setPhone] = useState("");
	const [neighborhood, setNeighborhood] = useState(initialNeighborhood);
	const [day, setDay] = useState<string | null>(null);
	const [timeOfDay, setTimeOfDay] = useState<ShowingTime | null>(null);
	const [justLooking, setJustLooking] = useState(false);
	const [textConsent, setTextConsent] = useState(false);
	const [savedConsent, setSavedConsent] = useState(false);
	const [company, setCompany] = useState("");

	function openForm() {
		setOpen(true);
		if (opened.current) return;
		opened.current = true;
		logSiteEvent("form_start");
	}

	function chooseDay(label: string) {
		setJustLooking(false);
		setDay(label);
	}

	function chooseTime(time: ShowingTime) {
		setJustLooking(false);
		setTimeOfDay(time);
	}

	function chooseJustLooking() {
		setJustLooking(true);
		setDay(null);
		setTimeOfDay(null);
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
		const timing = showingTiming(day, timeOfDay, justLooking);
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
		if (!timing) {
			setError("Choose a day and a time, or Just looking.");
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

	const draft = smsOffer ? SMS_DRAFTS[smsOffer] : "";

	return (
		<div id="showing-request" className="scroll-mt-4">
			<section className="min-w-0 max-w-full rounded-[18px] bg-white p-4 text-[#14233a] shadow-[0_14px_32px_rgba(0,0,0,0.28)]">
				{open || saved ? <p className="text-2xl font-bold tracking-[-0.02em] text-[#14233a]">I want to see a house</p> : null}
				{saved && !savedConsent ? (
					<div className="mt-4">
						<p role="status" className="text-sm leading-snug">Got it.</p>
						<a
							href="tel:+14424368161"
							className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] text-base font-bold text-[#14233a]"
						>
							Call (442) 436-8161
						</a>
					</div>
				) : null}
				{saved && savedConsent ? (
					<p role="status" className="mt-4 text-base leading-snug text-[#3e5166]">
						Got it. An agent will text you shortly to set up a showing.
					</p>
				) : null}
				{!saved && !open ? (
					<button
						type="button"
						onClick={openForm}
						aria-expanded={false}
						className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white shadow-[0_6px_16px_rgba(20,40,75,0.08)] hover:bg-[#1a6296]"
					>
						I want to see a house
					</button>
				) : null}
				{!saved && open ? (
					<form data-site-form-start="logged" noValidate onSubmit={submit} className="mt-4 grid min-w-0 gap-4 text-sm font-medium">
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
						<fieldset className="min-w-0">
							<legend className="font-semibold">When would you like to see it?</legend>
							<div className="mt-2 flex min-w-0 flex-wrap gap-2">
								{days.map((item) => (
									<button
										key={item.key}
										type="button"
										aria-pressed={day === item.label}
										onClick={() => chooseDay(item.label)}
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
										onClick={() => chooseTime(time)}
										className={toggleChipClass(timeOfDay === time)}
									>
										{time}
									</button>
								))}
								<button
									type="button"
									aria-pressed={justLooking}
									onClick={chooseJustLooking}
									className={toggleChipClass(justLooking)}
								>
									Just looking
								</button>
							</div>
						</fieldset>
						<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
							<input
								className="mt-1"
								type="checkbox"
								name="sms_consent"
								checked={textConsent}
								onChange={(event) => setTextConsent(event.target.checked)}
							/>
							<span>By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.</span>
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
			{smsOffer ? (
				<div className="mt-3">
					<div className="grid grid-cols-2 gap-2">
						<a
							href={smsHref(draft)}
							aria-describedby="sms-draft-note"
							onClick={(event) => {
								event.currentTarget.href = smsHref(draft, detectSmsPlatform());
								trackContactAction("sms");
							}}
							className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white text-[11px] font-bold leading-tight text-[#14233a]"
						>
							<TextTileIcon />
							Text us
						</a>
						<a
							href="tel:+14424368161"
							onClick={() => trackContactAction("call")}
							className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white text-[11px] font-bold leading-tight text-[#14233a]"
						>
							<CallTileIcon />
							Call
						</a>
					</div>
					<p id="sms-draft-note" className="mt-2 text-center text-[13px] leading-snug text-[#3e5166]">
						Opens your Messages app with a draft you can edit.
					</p>
				</div>
			) : null}
		</div>
	);
}
