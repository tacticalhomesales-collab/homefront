"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { buildApiUrl } from "@/lib/publicApp";
import { smsHref } from "@/lib/smsLink";
import {
	VA_AREAS,
	VA_ASSUMABLE_PATH,
	VA_PAGE,
	VA_SEND_DISCLOSURE,
	VA_SMS_DRAFT,
	isVaAssumableArea,
	optionalLeadEmail,
	vaAssumableLeadRequest,
} from "@/lib/vaAssumable";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-3 py-1 text-base font-normal leading-tight text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

export default function VaAssumableLead() {
	return (
		<div className="max-w-lg">
			<div className="mt-1.5 grid grid-cols-2 gap-1.5" data-hf-contact-cta="" data-sms-offer="buyer" data-sms-body={VA_SMS_DRAFT}>
				<a
					href={smsHref(VA_SMS_DRAFT)}
					data-hf-text-us=""
					onClick={(event) => onTextUsClick(VA_SMS_DRAFT, event)}
					className="flex min-h-10 items-center justify-center rounded-full bg-[#1f6fa8] px-3 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
				>
					Text us
				</a>
				<a
					href="tel:+14424368161"
					onClick={onCallUsClick}
					aria-label="Call (442) 436-8161"
					className="flex min-h-10 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-base font-bold text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8]"
				>
					Call
				</a>
			</div>
			<VaAssumableForm />
		</div>
	);
}

function VaAssumableForm() {
	const sent = useRef(false);
	const noted = useRef({ name: false, phone: false });
	const [area, setArea] = useState("");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);

	function chooseArea(next: string) {
		setArea(next);
		if (isVaAssumableArea(next)) logSiteEvent("area_selected", { area: next });
	}

	function noteName(value: string) {
		if (noted.current.name || value.trim().length < 2) return;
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
		const leadName = name.trim();
		const digits = normalizeMobilePhone(phone);
		const emailResult = optionalLeadEmail(email);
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
		if (!emailResult.ok) {
			setError("Enter a valid email, or leave it blank.");
			logSiteEvent("submit_error", { error: "invalid_email" });
			return;
		}
		if (!isVaAssumableArea(area)) {
			setError("Choose an area.");
			logSiteEvent("submit_error", { error: "missing_area" });
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const body = vaAssumableLeadRequest({
			leadName,
			leadPhone: digits,
			leadEmail: emailResult.email,
			area,
			company,
			refCode: new URLSearchParams(window.location.search).get("ref"),
			pageUrl: window.location.href,
			pagePath: window.location.pathname || VA_ASSUMABLE_PATH,
			consentedAt,
			attribution: { ...stored, ...live },
		});
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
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
		rememberLeadFormSubmit({ name: leadName, email: emailResult.email });
		logSiteEvent("submit_success");
		trackContactAction("lead");
	}

	if (done) {
		return <p className="mt-4 text-lg font-bold text-[#14233a]">{VA_PAGE.thanks}</p>;
	}

	return (
		<form className="mt-1.5" onSubmit={(event) => void submit(event)}>
			<h2 className="text-[13px] font-bold leading-tight text-[#14233a]">{VA_PAGE.formHeading}</h2>
			<label className="mt-1 block text-[13px] font-bold leading-tight">
				Name
				<input
					id="name"
					name="name"
					type="text"
					className={field}
					value={name}
					onChange={(event) => {
						setName(event.target.value);
						noteName(event.target.value);
					}}
					onBlur={(event) => noteName(event.target.value)}
					autoComplete="name"
					maxLength={100}
					required
				/>
			</label>
			<label className="mt-1 block text-[13px] font-bold leading-tight">
				Mobile phone
				<input
					id="tel"
					name="tel"
					type="tel"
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
					required
				/>
			</label>
			<label className="mt-1 block text-[13px] font-bold leading-tight">
				Email, optional
				<input
					id="email"
					name="email"
					className={field}
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					type="email"
					inputMode="email"
					autoComplete="email"
					maxLength={200}
				/>
			</label>
			<fieldset className="mt-1">
				<legend className="text-[13px] font-bold leading-tight">Area</legend>
				<div className="mt-0.5 flex flex-wrap gap-1">
					{VA_AREAS.map((option) => {
						const selected = area === option;
						return (
							<button
								key={option}
								type="button"
								aria-pressed={selected}
								onClick={() => chooseArea(option)}
								className={`min-h-7 rounded-full border px-2 text-[13px] font-bold leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6fa8] ${selected ? "border-[#1f6fa8] bg-[#1f6fa8] text-white" : "border-[rgba(20,35,58,0.16)] bg-white text-[#14233a]"}`}
							>
								{option}
							</button>
						);
					})}
				</div>
			</fieldset>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			{error ? (
				<p role="alert" className="mt-2 text-sm">
					{error}
				</p>
			) : null}
			<button
				disabled={saving}
				aria-describedby="va-assumable-consent"
				className="mt-1.5 flex min-h-10 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:opacity-60"
			>
				{saving ? "Sending…" : "Send"}
			</button>
			<p id="va-assumable-consent" className="mt-1 text-center text-[12px] leading-[16px] text-[#5c6b7c]">
				{VA_SEND_DISCLOSURE}
			</p>
		</form>
	);
}
