"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import ContactTiles from "./ContactTiles";
import {
	SELLER_ADDRESS_ERROR,
	SELLER_CMA_BADGE_SUFFIX,
	SELLER_CMA_POINTS,
	SELLER_CMA_REVEAL_SUBHEAD,
	SELLER_CMA_REVEAL_TITLE,
	SELLER_CMA_VALUE,
	SELLER_CONSENT,
	SELLER_CONTACT_LABEL,
	SELLER_ESTIMATE_FALLBACK,
	SELLER_ESTIMATE_LABEL,
	SELLER_ESTIMATE_NOTE,
	SELLER_LOADING_LABEL,
	SELLER_PREVIEW_LABEL,
	SELLER_SUBHEAD,
	SELLER_SUBMIT_LABEL,
	SELLER_THANKS,
	sellerAddressOk,
} from "@/lib/sellerLanding";

const field = "mt-0.5 w-full rounded-full border-0 bg-[#f3f6fa] px-3 py-1 text-base font-normal leading-tight text-[#14233a] focus:outline-2 focus:outline-[#1f6fa8]";
const card = "rounded-[18px] border border-white/10 bg-white text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

type Step = "address" | "loading" | "result";

type HomeValueEstimate = { low: number; high: number; mid: number };

type HomeValuePayload = {
	ok?: boolean;
	estimate?: HomeValueEstimate | null;
	specsLine?: string | null;
	preview?: boolean;
	label?: string | null;
	note?: string | null;
	fallback?: string | null;
};

type AddressSuggestion = {
	address: string;
	radarId?: string | null;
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
	const [radarId, setRadarId] = useState<string | null>(null);
	const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
	const [suggestOpen, setSuggestOpen] = useState(false);
	const [activeSuggestion, setActiveSuggestion] = useState(-1);
	const suggestBox = useRef<HTMLDivElement>(null);
	const pickedAddress = useRef("");
	const suggestSeq = useRef(0);
	const [lookedUpAddress, setLookedUpAddress] = useState("");
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [consent, setConsent] = useState(false);
	const [revealOpen, setRevealOpen] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const [estimate, setEstimate] = useState<HomeValueEstimate | null>(null);
	const [specsLine, setSpecsLine] = useState<string | null>(null);
	const [preview, setPreview] = useState(false);
	const [label, setLabel] = useState<string | null>(null);
	const [fallback, setFallback] = useState<string | null>(null);

	useEffect(() => {
		document.body.classList.add("hf-navy-page");
		return () => document.body.classList.remove("hf-navy-page");
	}, []);

	useEffect(() => {
		if (step !== "result") return;
		window.dispatchEvent(new Event("resize"));
	}, [step, revealOpen, estimate]);

	useEffect(() => {
		const query = address.trim();
		if (query.length < 4 || step === "loading" || (step === "result" && query === lookedUpAddress) || query === pickedAddress.current) {
			setSuggestions([]);
			setSuggestOpen(false);
			return;
		}
		const seq = ++suggestSeq.current;
		const handle = window.setTimeout(() => {
			void fetch(buildApiUrl(`/api/address-suggest?q=${encodeURIComponent(query)}`))
				.then((response) => response.json())
				.then((payload: { suggestions?: AddressSuggestion[] }) => {
					if (seq !== suggestSeq.current) return;
					const next = Array.isArray(payload.suggestions) ? payload.suggestions.filter((item) => item.address) : [];
					setSuggestions(next.slice(0, 5));
					setSuggestOpen(next.length > 0);
					setActiveSuggestion(-1);
				})
				.catch(() => {
					if (seq !== suggestSeq.current) return;
					setSuggestions([]);
					setSuggestOpen(false);
				});
		}, 275);
		return () => window.clearTimeout(handle);
	}, [address, step, lookedUpAddress]);

	useEffect(() => {
		function closeOnOutside(event: PointerEvent) {
			if (!suggestBox.current?.contains(event.target as Node)) setSuggestOpen(false);
		}
		document.addEventListener("pointerdown", closeOnOutside);
		return () => document.removeEventListener("pointerdown", closeOnOutside);
	}, []);

	function pickSuggestion(suggestion: AddressSuggestion) {
		suggestSeq.current += 1;
		pickedAddress.current = suggestion.address;
		setAddress(suggestion.address);
		setRadarId(suggestion.radarId || null);
		setSuggestions([]);
		setSuggestOpen(false);
		setActiveSuggestion(-1);
	}

	async function lookup(event?: FormEvent<HTMLFormElement>) {
		event?.preventDefault();
		if (looking.current) return;
		const propertyAddress = address.trim();
		if (!sellerAddressOk(propertyAddress)) {
			setError(SELLER_ADDRESS_ERROR);
			return;
		}
		if (company.trim()) {
			setLookedUpAddress(propertyAddress);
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
					radar_id: radarId,
					company,
					page_url: window.location.href,
					...attribution,
				}),
			});
			const payload = (await response.json().catch(() => null)) as HomeValuePayload | null;
			if (!response.ok || payload?.ok !== true) throw new Error("lookup");
			setEstimate(payload.estimate ?? null);
			setSpecsLine(payload.estimate ? payload.specsLine ?? null : null);
			setPreview(payload.preview === true);
			setLabel(payload.label ?? (payload.preview ? SELLER_PREVIEW_LABEL : null));
			setFallback(payload.estimate ? null : payload.fallback || SELLER_ESTIMATE_FALLBACK);
			setLookedUpAddress(propertyAddress);
			setRevealOpen(true);
			setStep("result");
		} catch {
			setEstimate(null);
			setSpecsLine(null);
			setPreview(false);
			setLabel(null);
			setFallback(SELLER_ESTIMATE_FALLBACK);
			setLookedUpAddress(propertyAddress);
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
		return <p className="mt-3 text-base font-bold text-white">{SELLER_THANKS}</p>;
	}

	const addressChanged = step === "result" && address.trim() !== lookedUpAddress;
	const showLookup = step === "address" || step === "loading" || addressChanged;

	return (
		<div className="mt-2">
			{step !== "result" ? <p className="text-base leading-snug text-white/80">{SELLER_SUBHEAD}</p> : null}
			<ContactTiles offer="seller" className="mt-2" layout="row" onNavy />
			<form className="mt-2" onSubmit={(event) => void lookup(event)}>
				<div className="relative" ref={suggestBox}>
					<label className="block text-[13px] font-bold leading-tight text-white">
						Property address
						<input
							className={field}
							value={address}
							onChange={(event) => {
								pickedAddress.current = "";
								setAddress(event.target.value);
								setRadarId(null);
							}}
							onFocus={() => {
								if (suggestions.length) setSuggestOpen(true);
							}}
							onKeyDown={(event) => {
								if (!suggestOpen || !suggestions.length) return;
								if (event.key === "ArrowDown") {
									event.preventDefault();
									setActiveSuggestion((current) => (current + 1) % suggestions.length);
								} else if (event.key === "ArrowUp") {
									event.preventDefault();
									setActiveSuggestion((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
								} else if (event.key === "Enter" && activeSuggestion >= 0) {
									event.preventDefault();
									pickSuggestion(suggestions[activeSuggestion]);
								} else if (event.key === "Escape") {
									setSuggestOpen(false);
								}
							}}
							role="combobox"
							aria-expanded={suggestOpen}
							aria-controls="seller-address-suggest"
							aria-autocomplete="list"
							autoComplete="off"
							maxLength={200}
							placeholder="Street address, city or ZIP"
						/>
					</label>
					{suggestOpen && suggestions.length ? (
						<ul
							id="seller-address-suggest"
							role="listbox"
							className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-[18px] border border-white/10 bg-white py-1 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
						>
							{suggestions.map((suggestion, index) => (
								<li key={`${suggestion.radarId || suggestion.address}-${index}`} role="option" aria-selected={index === activeSuggestion}>
									<button
										type="button"
										className={`flex min-h-11 w-full items-center px-3 text-left text-sm font-medium ${index === activeSuggestion ? "bg-[#f3f6fa]" : "bg-white"}`}
										onClick={() => pickSuggestion(suggestion)}
									>
										{suggestion.address}
									</button>
								</li>
							))}
						</ul>
					) : null}
				</div>
				<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
					Company
					<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
				</label>
				{error && showLookup ? (
					<p role="alert" className="mt-1 text-sm text-white">
						{error}
					</p>
				) : null}
				{showLookup ? (
					<button
						disabled={step === "loading"}
						data-hf-cta=""
						className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
					>
						{step === "loading" ? (
							<>
								<span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" aria-hidden="true" />
								{SELLER_LOADING_LABEL}
							</>
						) : addressChanged ? (
							"Update estimate"
						) : (
							SELLER_ESTIMATE_LABEL
						)}
					</button>
				) : null}
			</form>

			{step === "result" ? (
				<div className="mt-1.5">
					{estimate ? (
						<section className={`${card} px-3 py-1.5`} data-hf-estimate="">
							{preview && label ? <p className="text-[11px] font-bold leading-tight text-[#1d6fa5]">{label}</p> : null}
							<p className="text-[12px] font-bold leading-tight text-[#3e5166]">Estimated Home Value</p>
							<p className="mt-0.5 text-[30px] font-extrabold leading-none tracking-tight text-[#1d6fa5] sm:text-[40px]">
								{money(estimate.mid)}
							</p>
							<p className="mt-1 text-sm font-bold leading-tight text-[#1d6fa5]">
								{money(estimate.low)} – {money(estimate.high)}
							</p>
							{specsLine ? (
								<p className="mt-1 text-[12px] font-medium leading-snug text-[#3e5166]" data-hf-specs="">
									{specsLine}
								</p>
							) : null}
							<p className="mt-1 text-[11px] leading-[14px] text-[#5c6b7c] max-[390px]:hidden">{SELLER_ESTIMATE_NOTE}</p>
						</section>
					) : (
						<p className={`${card} px-3 py-3 text-sm leading-snug`}>{fallback || SELLER_ESTIMATE_FALLBACK}</p>
					)}

					<details
						className={`${card} mt-1.5 px-3 py-1.5`}
						open={revealOpen}
						onToggle={(event) => setRevealOpen(event.currentTarget.open)}
					>
						<summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
							<span className="inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full bg-[#fff4d6] px-2 py-0.5 text-[10px] font-bold leading-none tracking-tight text-[#7a4e00] min-[390px]:text-[11px]">
								<s className="font-semibold text-[#8a6a2f]">{SELLER_CMA_VALUE}</s>
								<span className="text-[#14233a]">{SELLER_CMA_REVEAL_TITLE}</span>
								<span aria-hidden="true">·</span>
								<span>{SELLER_CMA_BADGE_SUFFIX}</span>
							</span>
							<span className="mt-1 block text-[16px] font-extrabold leading-tight text-[#14233a]">
								{SELLER_CMA_REVEAL_SUBHEAD}
							</span>
						</summary>
						<ul className="mt-1 space-y-0.5">
							{SELLER_CMA_POINTS.map((point) => (
								<li key={point} className="flex items-start gap-1.5 text-[12px] font-medium leading-[15px] text-[#14233a]">
									<span className="mt-px font-extrabold text-[#1d6fa5]" aria-hidden="true">
										✓
									</span>
									<span>{point}</span>
								</li>
							))}
						</ul>
						<form className="mt-1" onSubmit={(event) => void submit(event)}>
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
							{error && !showLookup ? (
								<p role="alert" className="mt-1 text-sm">
									{error}
								</p>
							) : null}
							<button
								disabled={saving}
								aria-describedby="seller-lead-consent"
								data-hf-cta=""
								className="mt-1 flex min-h-11 w-[calc(100%-4.5rem)] items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:opacity-60"
							>
								{saving ? "Sending…" : SELLER_SUBMIT_LABEL}
							</button>
							<label id="seller-lead-consent" data-hf-consent="" className="mt-1 flex max-w-[calc(100%-4.75rem)] items-start gap-2 pr-1 text-[11px] font-normal leading-[13px] text-[#5c6b7c]">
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
			) : null}
		</div>
	);
}
