"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackContactAction, logSiteEvent } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";
import { SHOWING_TIMES, showingTiming, upcomingShowingDays, type ShowingTime } from "@/lib/showingSchedule";

const field =
	"mt-1 w-full rounded-lg border border-[#e7e5e4] bg-white px-3 py-3 text-base text-[#1c1917] focus:outline-2 focus:outline-[#c32948]";

function chipClass(selected: boolean) {
	return selected
		? "shrink-0 rounded-full border border-[#c32948] bg-[#fdf2f4] px-3.5 py-2 text-sm font-semibold text-[#9f1239]"
		: "shrink-0 rounded-full border border-[#e7e5e4] bg-white px-3.5 py-2 text-sm font-semibold text-[#44403c] hover:border-[#d6d3d1]";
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

	function openForm(scroll: boolean) {
		setOpen(true);
		if (!opened.current) {
			opened.current = true;
			logSiteEvent("form_start");
		}
		if (scroll) {
			requestAnimationFrame(() => {
				document.getElementById("showing-request")?.scrollIntoView({ block: "start" });
			});
		}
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
			<section className="min-w-0 max-w-full rounded-2xl border border-[#e7e5e4] bg-white p-5 text-[#1c1917] shadow-[0_10px_30px_rgba(28,25,23,0.06)]">
				<p className="text-[13px] font-semibold text-[#c32948]">See a home</p>
				<p className="mt-1 text-lg font-semibold tracking-tight">Which home, and when?</p>
				{saved && !savedConsent ? (
					<div className="mt-4">
						<p role="status" className="text-sm leading-snug">Got it.</p>
						<a
							href="tel:+14424368161"
							className="mt-3 flex min-h-12 w-full items-center justify-center rounded-lg border border-[#d6d3d1] text-base font-semibold text-[#1c1917] hover:bg-[#fafaf9]"
						>
							Call (442) 436-8161
						</a>
					</div>
				) : null}
				{saved && savedConsent ? (
					<p role="status" className="mt-4 text-sm leading-snug">
						Got it. An agent will text you shortly to set up a showing.
					</p>
				) : null}
				{!saved && !open ? (
					<button
						type="button"
						onClick={() => openForm(false)}
						aria-expanded={false}
						className="mt-4 flex min-h-12 w-full items-center justify-center rounded-lg bg-[#c32948] px-4 text-base font-bold text-white hover:bg-[#ac233e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c1917]"
					>
						Request a showing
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
							<div className="mt-2 flex min-w-0 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
								{days.map((item) => (
									<button
										key={item.key}
										type="button"
										aria-pressed={day === item.label}
										onClick={() => chooseDay(item.label)}
										className={chipClass(day === item.label)}
									>
										{item.label}
									</button>
								))}
							</div>
							<div className="mt-2 flex min-w-0 gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
								{SHOWING_TIMES.map((time) => (
									<button
										key={time}
										type="button"
										aria-pressed={timeOfDay === time}
										onClick={() => chooseTime(time)}
										className={chipClass(timeOfDay === time)}
									>
										{time}
									</button>
								))}
							</div>
							<button
								type="button"
								aria-pressed={justLooking}
								onClick={chooseJustLooking}
								className={`mt-2 ${chipClass(justLooking)}`}
							>
								Just looking
							</button>
						</fieldset>
						<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#57534e]">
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
							className="scroll-mb-28 rounded-lg bg-[#c32948] px-5 py-3.5 text-base font-bold text-white hover:bg-[#ac233e] disabled:opacity-60"
						>
							{saving ? "Sending…" : "Send"}
						</button>
					</form>
				) : null}
			</section>
			{smsOffer ? (
				<div
					className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e7e5e4] bg-white/95 px-3 py-3 shadow-[0_-8px_24px_rgba(28,25,23,0.06)] backdrop-blur md:hidden"
					style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
				>
					<div className="mx-auto flex max-w-3xl items-center gap-2">
						<button
							type="button"
							onClick={() => openForm(true)}
							className="h-12 min-w-0 flex-1 rounded-lg bg-[#c32948] px-3 text-sm font-bold text-white hover:bg-[#ac233e]"
						>
							Request a showing
						</button>
						<a
							href={smsHref(draft)}
							aria-label="Text us"
							aria-describedby="sms-draft-note"
							onClick={(event) => {
								event.currentTarget.href = smsHref(draft, detectSmsPlatform());
								trackContactAction("sms");
							}}
							className="flex h-12 shrink-0 items-center rounded-lg border border-[#d6d3d1] px-3 text-sm font-semibold text-[#1c1917]"
						>
							Text
						</a>
						<a
							href="tel:+14424368161"
							aria-label="Call (442) 436-8161"
							onClick={() => trackContactAction("call")}
							className="flex h-12 shrink-0 items-center rounded-lg border border-[#d6d3d1] px-3 text-sm font-semibold text-[#1c1917]"
						>
							Call
						</a>
					</div>
				</div>
			) : null}
		</div>
	);
}
