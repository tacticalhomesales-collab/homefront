"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import {
	SELLER_ADDRESS_ERROR,
	SELLER_CMA_REVEAL_BODY,
	SELLER_CMA_REVEAL_TITLE,
	SELLER_CONSENT,
	SELLER_CONTACT_LABEL,
	SELLER_ESTIMATE_FALLBACK,
	SELLER_ESTIMATE_LABEL,
	SELLER_ESTIMATE_NOTE,
	SELLER_LOADING_LABEL,
	SELLER_PREVIEW_LABEL,
	SELLER_SUBMIT_LABEL,
	SELLER_THANKS,
	sellerAddressOk,
} from "@/lib/sellerLanding";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-3 py-1 text-base font-normal leading-tight text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";

type Step = "address" | "loading" | "result";

type HomeValueEstimate = { low: number; high: number; mid: number };

type HomeValuePayload = {
	ok?: boolean;
	estimate?: HomeValueEstimate | null;
	preview?: boolean;
	label?: string | null;
	note?: string | null;
	fallback?: string | null;
};

function money(value: number): string {
	return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

export default function SellerLeadForm() {
	const sent = useRef(false);
	const looking = useRef(false);
	const [step, setStep] = useState<Step>("address");
	const [address, setAddress] = useState("");
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [consent, setConsent] = useState(false);
	const [revealOpen, setRevealOpen] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const [estimate, setEstimate] = useState<HomeValueEstimate | null>(null);
	const [preview, setPreview] = useState(false);
	const [label, setLabel] = useState<string | null>(null);
	const [fallback, setFallback] = useState<string | null>(null);

	useEffect(() => {
		if (step !== "result") return;
		window.dispatchEvent(new Event("resize"));
	}, [step, revealOpen, estimate]);

	async function lookup(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (looking.current) return;
		const propertyAddress = address.trim();
		if (!sellerAddressOk(propertyAddress)) {
			setError(SELLER_ADDRESS_ERROR);
			return;
		}
		if (company.trim()) {
			setStep("result");
			setFallback(SELLER_ESTIMATE_FALLBACK);
			return;
		}
		looking.current = true;
		setStep("loading");
		setError("");
		rememberLandingAttribution(window.location.href);
		const stored = readLandingAttribution();
		const attribution = attributionWithLanding(window.location.search, stored);
		try {
			const response = await fetch(buildApiUrl("/api/home-value"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					property_address: propertyAddress,
					company,
					page_url: window.location.href,
					...attribution,
				}),
			});
			const payload = (await response.json().catch(() => null)) as HomeValuePayload | null;
			if (!response.ok || payload?.ok !== true) throw new Error("lookup");
			setEstimate(payload.estimate ?? null);
			setPreview(payload.preview === true);
			setLabel(payload.label ?? (payload.preview ? SELLER_PREVIEW_LABEL : null));
			setFallback(payload.estimate ? null : payload.fallback || SELLER_ESTIMATE_FALLBACK);
			setRevealOpen(true);
			setStep("result");
		} catch {
			setEstimate(null);
			setPreview(false);
			setLabel(null);
			setFallback(SELLER_ESTIMATE_FALLBACK);
			setRevealOpen(true);
			setStep("result");
		} finally {
			looking.current = false;
		}
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		const consentedAt = new Date().toISOString();
		logSiteEvent("submit_clicked");
		const propertyAddress = address.trim();
		if (!sellerAddressOk(propertyAddress)) {
			setError(SELLER_ADDRESS_ERROR);
			logSiteEvent("submit_error", { error: "missing_address" });
			return;
		}
		const resolved = contactFromSingleField(contact);
		if (!resolved.ok) {
			setError(resolved.message);
			logSiteEvent("submit_error", { error: resolved.message === "Add a phone number or email so we can reply." ? "missing_contact" : "invalid_contact" });
			return;
		}
		if (!consent) {
			setError("Please confirm you agree to be contacted about this request.");
			logSiteEvent("submit_error", { error: "missing_consent" });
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
					lead_name: name.trim() || "Homeowner",
					lead_phone: resolved.phone,
					lead_email: resolved.email,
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
		return <p className="mt-3 text-base font-bold text-[#14233a]">{SELLER_THANKS}</p>;
	}

	if (step === "address" || step === "loading") {
		return (
			<form className="mt-3" onSubmit={(event) => void lookup(event)}>
				<label className="block text-[13px] font-bold leading-tight">
					Property address
					<input
						className={field}
						value={address}
						onChange={(event) => setAddress(event.target.value)}
						autoComplete="street-address"
						maxLength={200}
						placeholder="Street address, city or ZIP"
					/>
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
					disabled={step === "loading"}
					data-hf-cta=""
					className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:opacity-60"
				>
					{step === "loading" ? SELLER_LOADING_LABEL : SELLER_ESTIMATE_LABEL}
				</button>
			</form>
		);
	}

	return (
		<div className="mt-2">
			{estimate ? (
				<section className="rounded-[16px] bg-white px-3 py-2 shadow-[0_8px_20px_rgba(20,35,58,0.08)]" data-hf-estimate="">
					{preview && label ? <p className="text-[11px] font-bold leading-tight text-[#1f6fa8]">{label}</p> : null}
					<p className="text-[12px] font-bold leading-tight text-[#3e5166]">Estimated value range</p>
					<p className="text-lg font-bold leading-tight text-[#14233a]">
						{money(estimate.low)} – {money(estimate.high)}
					</p>
					<p className="text-[13px] leading-tight text-[#14233a]">Midpoint {money(estimate.mid)}</p>
					<p className="mt-0.5 text-[11px] leading-[14px] text-[#5c6b7c]">{SELLER_ESTIMATE_NOTE}</p>
				</section>
			) : (
				<p className="rounded-[16px] bg-white px-3 py-2 text-sm leading-snug text-[#14233a] shadow-[0_8px_20px_rgba(20,35,58,0.08)]">
					{fallback || SELLER_ESTIMATE_FALLBACK}
				</p>
			)}

			<details
				className="mt-1.5 rounded-[16px] bg-white px-3 py-1.5 shadow-[0_8px_20px_rgba(20,35,58,0.08)]"
				open={revealOpen}
				onToggle={(event) => setRevealOpen(event.currentTarget.open)}
			>
				<summary className="cursor-pointer list-none text-[15px] font-bold leading-tight text-[#14233a] [&::-webkit-details-marker]:hidden">
					{SELLER_CMA_REVEAL_TITLE}
					<span className="mt-0.5 block text-[12px] font-medium leading-snug text-[#3e5166]">
						Free, in-depth 8+ page detailed Comparative Market Analysis
					</span>
				</summary>
				<p className="mt-1 text-[12px] leading-[15px] text-[#3e5166]">{SELLER_CMA_REVEAL_BODY}</p>
				<form className="mt-1.5" onSubmit={(event) => void submit(event)}>
					<label className="block text-[13px] font-bold leading-tight">
						Name
						<input className={field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
					</label>
					<label className="mt-1 block text-[13px] font-bold leading-tight">
						{SELLER_CONTACT_LABEL}
						<input
							className={field}
							value={contact}
							onChange={(event) => setContact(event.target.value)}
							autoComplete="tel"
							maxLength={200}
						/>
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
						data-hf-cta=""
						className="mt-1.5 flex min-h-11 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:opacity-60"
					>
						{saving ? "Sending…" : SELLER_SUBMIT_LABEL}
					</button>
					<label id="seller-lead-consent" data-hf-consent="" className="mt-1 flex items-start gap-2 pr-[4.75rem] text-[11px] font-normal leading-[14px] text-[#5c6b7c]">
						<input
							className="mt-0.5"
							type="checkbox"
							checked={consent}
							onChange={(event) => setConsent(event.target.checked)}
						/>
						<span>{SELLER_CONSENT}</span>
					</label>
				</form>
			</details>
		</div>
	);
}
