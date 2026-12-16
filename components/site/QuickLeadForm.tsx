"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution } from "@/lib/landingAttribution";
import { EITHER_CHANNEL_CONSENT, PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import SuccessNext from "./SuccessNext";

const field = "mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal text-[#14233a]";

export default function QuickLeadForm({
	kind,
	source,
	pagePath,
}: {
	kind: "seller" | "buyer";
	source: string;
	pagePath: string;
}) {
	const seller = kind === "seller";
	const [step, setStep] = useState<"detail" | "contact" | "done">("detail");
	const [detail, setDetail] = useState("");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [consent, setConsent] = useState(false);
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const started = useRef(false);

	function noteStart() {
		if (started.current) return;
		started.current = true;
		logSiteEvent("form_start");
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (company.trim()) {
			setStep("done");
			return;
		}
		if (name.trim().length < 2) {
			setError("Enter your name.");
			return;
		}
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message);
			return;
		}
		setSaving(true);
		setError("");
		const journey: Record<string, string> = {
			...attributionWithLanding(window.location.search, readLandingAttribution()),
			source,
			lead_type: seller ? "home value request" : "home list request",
			offer: seller ? "seller" : "buyer",
			page_path: pagePath,
			consent_contact: consent ? "1" : "0",
		};
		if (seller) journey.property_address = detail.trim();
		else journey.area = detail.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: consent,
					company: company.trim(),
					journey,
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean } | null;
			if (!response.ok || payload?.ok !== true) throw new Error("save");
		} catch {
			setSaving(false);
			setError("We couldn't confirm your request. Please try again or call (442) 436-8161.");
			return;
		}
		setSaving(false);
		setStep("done");
		trackContactAction("lead");
	}

	if (step === "done") {
		return (
			<div className="mt-4">
				<SuccessNext
					message={
						phone.trim()
							? seller
								? "Request received. A local agent will text you a free home value report after reviewing nearby sales."
								: "Request received. A local agent will text you homes for sale in that area."
							: "Request received. A local agent will follow up."
					}
					offer={seller ? "seller" : "buyer"}
				/>
			</div>
		);
	}

	return (
		<div className="mt-4" onFocus={noteStart}>
			<p className="text-xs font-bold uppercase tracking-wide text-[#3e5166]">{step === "detail" ? "Step 1 of 2" : "Step 2 of 2"}</p>
			{step === "detail" ? (
				<form
					className="mt-3"
					onSubmit={(event) => {
						event.preventDefault();
						if (detail.trim().length < (seller ? 5 : 2)) {
							setError(seller ? "Enter the property address." : "Enter a city or area.");
							return;
						}
						setError("");
						setStep("contact");
					}}
				>
					<div className="sr-only" aria-hidden="true">
						<label>
							Company
							<input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
						</label>
					</div>
					<label className="block text-sm font-bold">
						{seller ? "Property address" : "City or area"}
						<input
							value={detail}
							onChange={(event) => setDetail(event.target.value)}
							className={field}
							placeholder={seller ? "Street, city" : "City or neighborhood"}
							autoComplete="off"
						/>
					</label>
					{error ? (
						<p role="alert" className="mt-2 text-sm text-[#14233a]">
							{error}
						</p>
					) : null}
					<button className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">Continue</button>
				</form>
			) : (
				<form className="mt-3 grid gap-3" onSubmit={(event) => void submit(event)}>
					<label className="text-sm font-bold">
						Name
						<input value={name} onChange={(event) => setName(event.target.value)} className={field} autoComplete="name" />
					</label>
					<label className="text-sm font-bold">
						{PHONE_OR_EMAIL_LABEL}
						<input value={phone} onChange={(event) => setPhone(event.target.value)} className={field} inputMode="tel" autoComplete="tel" />
					</label>
					<label className="text-sm font-bold">
						Email
						<input value={email} onChange={(event) => setEmail(event.target.value)} className={field} inputMode="email" autoComplete="email" />
					</label>
					<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
						<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
						<span>{EITHER_CHANNEL_CONSENT}</span>
					</label>
					{error ? (
						<p role="alert" className="text-sm text-[#14233a]">
							{error}
						</p>
					) : null}
					<button disabled={saving} className="flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white disabled:opacity-60">
						{saving ? "Sending…" : "Send"}
					</button>
					<button type="button" onClick={() => { setStep("detail"); setError(""); }} className="min-h-11 text-sm font-bold text-[#1f6fa8]">
						Back
					</button>
				</form>
			)}
		</div>
	);
}
