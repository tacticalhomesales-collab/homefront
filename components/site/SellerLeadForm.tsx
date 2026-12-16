"use client";

import { useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { PHONE_OR_EMAIL_LABEL, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { SELLER_ADDRESS_ERROR, SELLER_CONSENT, SELLER_SUBMIT_LABEL, SELLER_THANKS, sellerAddressOk } from "@/lib/sellerLanding";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-3 py-1.5 text-base font-normal leading-tight text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

export default function SellerLeadForm() {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [address, setAddress] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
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
		const propertyAddress = address.trim();
		if (leadName.length < 2) {
			setError("Enter your name.");
			logSiteEvent("submit_error", { error: "invalid_name" });
			return;
		}
		if (!sellerAddressOk(propertyAddress)) {
			setError(SELLER_ADDRESS_ERROR);
			logSiteEvent("submit_error", { error: "missing_address" });
			return;
		}
		const contact = resolveLeadContact(phone, email);
		if (!contact.ok) {
			setError(contact.message);
			logSiteEvent("submit_error", { error: contact.message === "Add a phone number or email so we can reply." ? "missing_contact" : "invalid_contact" });
			return;
		}
		if (company.trim()) {
			setDone(true);
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const stored = readLandingAttribution();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: leadName,
					lead_phone: contact.phone,
					lead_email: contact.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...attributionWithLanding(window.location.search, stored),
						source: "seller_consultation",
						offer: "seller",
						property_address: propertyAddress,
						notes: `Property for market analysis: ${propertyAddress}`,
						page_path: window.location.pathname,
						sms_consent: true,
						consent_text: SELLER_CONSENT,
						consented_at: consentedAt,
					},
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean; lead?: { id?: string } } | null;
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
		return <p className="mt-3 text-base font-bold text-[#14233a]">{SELLER_THANKS}</p>;
	}

	return (
		<form className="mt-3" onSubmit={(event) => void submit(event)}>
			<label className="block text-[13px] font-bold leading-tight">
				Name
				<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-tight">
				Property address
				<input className={field} value={address} onChange={(event) => setAddress(event.target.value)} autoComplete="street-address" maxLength={200} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-tight">
				{PHONE_OR_EMAIL_LABEL}
				<input className={field} value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" maxLength={24} />
			</label>
			<label className="mt-1.5 block text-[13px] font-bold leading-tight">
				Email
				<input className={field} value={email} onChange={(event) => setEmail(event.target.value)} type="email" inputMode="email" autoComplete="email" maxLength={200} />
			</label>
			<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
				Company
				<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
			</label>
			{error ? (
				<p role="alert" className="mt-1 text-sm">
					{error}
				</p>
			) : null}
			<button
				disabled={saving}
				aria-describedby="seller-lead-consent"
				className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:opacity-60"
			>
				{saving ? "Sending…" : SELLER_SUBMIT_LABEL}
			</button>
			<p id="seller-lead-consent" data-hf-consent="" className="mt-1 text-center text-[12px] leading-[16px] text-[#5c6b7c]">
				{SELLER_CONSENT}
			</p>
		</form>
	);
}
