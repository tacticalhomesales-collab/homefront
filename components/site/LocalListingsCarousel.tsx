"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { resolveLeadContact } from "@/lib/leadContact";
import {
	LOCAL_LISTINGS_CHANGE_CITY,
	LOCAL_LISTINGS_CONSENT,
	LOCAL_LISTINGS_CONTACT_LABEL,
	LOCAL_LISTINGS_CTA,
	LOCAL_LISTINGS_NOTE,
	LOCAL_LISTINGS_SUBMIT,
	LOCAL_LISTINGS_SWIPE,
	LOCAL_LISTINGS_THANKS,
	formatListingPrice,
	formatListingSpecs,
	listingInquiryPrompt,
	listingsNearHeading,
	localListingsLeadName,
	requestListingsPrompt,
	type PublicListing,
} from "@/lib/localListings";
import { buildApiUrl } from "@/lib/publicApp";
import LeadConsentShort from "./LeadConsentShort";
import LeadFullTerms from "./LeadFullTerms";
import { homeDisplay } from "./homeFont";

const CARD =
	"relative flex h-[180px] w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-3 text-left text-white";
const FIELD =
	"mt-0.5 w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-2 text-base font-normal text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const PLACE_KEY = "hf_local_listings_place";

type Place = { city: string; state: string };

type ListingsResponse = {
	ok?: boolean;
	city?: string;
	state?: string;
	listings?: PublicListing[];
};

function contactFromSingleField(raw: string) {
	const value = raw.trim();
	if (value.includes("@")) return resolveLeadContact("", value);
	return resolveLeadContact(value, "");
}

function readStoredPlace(): Place | null {
	try {
		const raw = window.sessionStorage.getItem(PLACE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as { city?: unknown; state?: unknown };
		if (typeof parsed.city === "string" && typeof parsed.state === "string" && parsed.city.trim() && parsed.state.trim()) {
			return { city: parsed.city.trim(), state: parsed.state.trim().toUpperCase() };
		}
	} catch {
		// Private mode can block storage. IP lookup still works.
	}
	return null;
}

function writeStoredPlace(place: Place) {
	try {
		window.sessionStorage.setItem(PLACE_KEY, JSON.stringify(place));
	} catch {
		// Ignore storage failures.
	}
}

export default function LocalListingsCarousel({ pagePath }: { pagePath: string }) {
	const headingId = useId();
	const [place, setPlace] = useState<Place | null>(null);
	const [listings, setListings] = useState<PublicListing[]>([]);
	const [loading, setLoading] = useState(true);
	const [changing, setChanging] = useState(false);
	const [cityDraft, setCityDraft] = useState("");
	const [stateDraft, setStateDraft] = useState("");
	const [selected, setSelected] = useState<PublicListing | "city" | null>(null);

	useEffect(() => {
		const stored = readStoredPlace();
		void loadListings(stored);
	}, []);

	async function loadListings(override: Place | null) {
		setLoading(true);
		const params = new URLSearchParams();
		if (override) {
			params.set("city", override.city);
			params.set("state", override.state);
		}
		const query = params.toString();
		try {
			const response = await fetch(buildApiUrl(`/api/local-listings${query ? `?${query}` : ""}`), { cache: "no-store" });
			const payload = (await response.json().catch(() => null)) as ListingsResponse | null;
			const city = typeof payload?.city === "string" ? payload.city : override?.city || "Fallbrook";
			const state = typeof payload?.state === "string" ? payload.state : override?.state || "CA";
			setPlace({ city, state });
			setCityDraft(city);
			setStateDraft(state);
			setListings(Array.isArray(payload?.listings) ? payload.listings.filter((item) => item?.address) : []);
		} catch {
			setPlace(override || { city: "Fallbrook", state: "CA" });
			setListings([]);
		} finally {
			setLoading(false);
		}
	}

	function applyCity(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const city = cityDraft.trim();
		const state = stateDraft.trim().toUpperCase();
		if (city.length < 2 || state.length !== 2) return;
		const next = { city, state };
		writeStoredPlace(next);
		setChanging(false);
		void loadListings(next);
	}

	const heading = place ? listingsNearHeading(place.city, place.state) : "Listings near you";

	return (
		<section className="mt-10 md:mt-16" aria-labelledby={headingId} data-hf-local-listings="">
			<div className="flex items-end justify-between gap-3">
				<h2 id={headingId} className={`${homeDisplay.className} min-w-0 text-[22px] leading-tight font-extrabold tracking-[-0.03em] text-white`}>
					{heading}
				</h2>
				<p className="shrink-0 text-[12px] font-semibold tracking-[0.08em] text-[#38bdf8] uppercase">{LOCAL_LISTINGS_SWIPE}</p>
			</div>
			<div className="mt-2">
				<button
					type="button"
					data-hf-cta=""
					onClick={() => setChanging((open) => !open)}
					className="inline-flex min-h-9 items-center rounded-full border border-[#2b4568] bg-[#172840] px-3 text-[12px] font-bold text-white"
					aria-expanded={changing}
				>
					{LOCAL_LISTINGS_CHANGE_CITY}
				</button>
			</div>
			{changing ? (
				<form className="mt-2 grid grid-cols-[minmax(0,1fr)_4.5rem_auto] gap-2" onSubmit={applyCity}>
					<label className="sr-only" htmlFor={`${headingId}-city`}>
						City
					</label>
					<input
						id={`${headingId}-city`}
						className={FIELD}
						value={cityDraft}
						onChange={(event) => setCityDraft(event.target.value)}
						placeholder="City"
						autoComplete="address-level2"
						maxLength={60}
					/>
					<label className="sr-only" htmlFor={`${headingId}-state`}>
						State
					</label>
					<input
						id={`${headingId}-state`}
						className={FIELD}
						value={stateDraft}
						onChange={(event) => setStateDraft(event.target.value.toUpperCase())}
						placeholder="ST"
						autoComplete="address-level1"
						maxLength={2}
					/>
					<button type="submit" data-hf-cta="" className="min-h-11 rounded-full bg-[#38bdf8] px-3 text-sm font-bold text-[#101c2e]">
						Go
					</button>
				</form>
			) : null}

			{loading ? (
				<div className="mt-3 flex gap-3 overflow-hidden" aria-hidden="true">
					<div className={`${CARD} animate-pulse`} />
					<div className={`${CARD} animate-pulse opacity-70`} />
				</div>
			) : listings.length ? (
				<div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
					{listings.map((listing) => (
						<button
							key={`${listing.radarId || listing.address}-${listing.zip || ""}`}
							type="button"
							data-hf-cta=""
							onClick={() => setSelected(listing)}
							className={CARD}
						>
							<span className="absolute inset-x-0 top-0 h-1 bg-[#38bdf8]" aria-hidden="true" />
							<p className="mt-1 line-clamp-2 text-[15px] leading-tight font-bold text-white">{listing.address}</p>
							<p className="mt-1.5 text-[18px] leading-none font-extrabold text-[#fbbf24]">{formatListingPrice(listing.price)}</p>
							<p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-[#cbd5e1]">{formatListingSpecs(listing) || listing.city}</p>
							<p className="mt-auto pt-2 text-[13px] font-bold text-[#38bdf8]">{LOCAL_LISTINGS_CTA}</p>
						</button>
					))}
				</div>
			) : (
				<button
					type="button"
					data-hf-cta=""
					onClick={() => setSelected("city")}
					className="relative mt-3 flex min-h-[88px] w-full items-center overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 text-left text-white"
				>
					<span className="absolute inset-x-0 top-0 h-1 bg-[#38bdf8]" aria-hidden="true" />
					<span className="text-[15px] font-bold">{requestListingsPrompt(place?.city || "Fallbrook")}</span>
				</button>
			)}

			<p className="mt-2 text-[11px] leading-snug text-slate-400">{LOCAL_LISTINGS_NOTE}</p>

			{selected ? (
				<ListingInquiryModal
					pagePath={pagePath}
					place={place || { city: "Fallbrook", state: "CA" }}
					listing={selected === "city" ? null : selected}
					onClose={() => setSelected(null)}
				/>
			) : null}
		</section>
	);
}

function ListingInquiryModal({
	pagePath,
	place,
	listing,
	onClose,
}: {
	pagePath: string;
	place: Place;
	listing: PublicListing | null;
	onClose: () => void;
}) {
	const sent = useRef(false);
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [company, setCompany] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const prompt = listing ? listingInquiryPrompt(listing.address) : requestListingsPrompt(place.city);

	useEffect(() => {
		function onKey(event: KeyboardEvent) {
			if (event.key === "Escape") onClose();
		}
		document.addEventListener("keydown", onKey);
		const previous = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = previous;
		};
	}, [onClose]);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (sent.current || saving) return;
		logSiteEvent("submit_clicked");
		const resolved = contactFromSingleField(contact);
		if (!resolved.ok) {
			setError(resolved.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		if (company.trim()) {
			setDone(true);
			return;
		}
		setSaving(true);
		setError("");
		rememberLandingAttribution(window.location.href);
		const live = attributionFromSearch(window.location.search);
		const stored = readLandingAttribution() || {};
		const consentedAt = new Date().toISOString();
		const address = listing?.address || "";
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: localListingsLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: true,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					journey: {
						...stored,
						...live,
						source: "local_listings",
						offer: "buyer",
						area: `${place.city}, ${place.state}`,
						property_address: address || undefined,
						notes: listing ? prompt : `${prompt} (${place.city}, ${place.state})`,
						page_path: pagePath,
						sms_consent: true,
						consent_text: LOCAL_LISTINGS_CONSENT,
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

	if (typeof document === "undefined") return null;

	return createPortal(
		<div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-3 sm:items-center" role="presentation" onClick={onClose}>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="listing-inquiry-title"
				className="relative w-full max-w-md overflow-hidden rounded-[18px] border border-[#2b4568] bg-[#172840] p-4 text-white shadow-[0_18px_50px_rgba(0,0,0,0.4)]"
				onClick={(event) => event.stopPropagation()}
			>
				<span className="absolute inset-x-0 top-0 h-1 bg-[#38bdf8]" aria-hidden="true" />
				<div className="flex items-start justify-between gap-3">
					<h3 id="listing-inquiry-title" className="text-[16px] leading-snug font-bold text-white">
						{prompt}
					</h3>
					<button type="button" onClick={onClose} className="min-h-11 shrink-0 px-2 text-sm font-bold text-[#38bdf8]" aria-label="Close">
						Close
					</button>
				</div>
				{done ? (
					<p className="mt-4 text-base font-bold text-white" role="status">
						{LOCAL_LISTINGS_THANKS}
					</p>
				) : (
					<form className="mt-3" onSubmit={(event) => void submit(event)}>
						<label className="block text-[13px] font-bold leading-none text-white">
							Name
							<input className={FIELD} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} />
						</label>
						<label className="mt-2 block text-[13px] font-bold leading-none text-white">
							{LOCAL_LISTINGS_CONTACT_LABEL}
							<input
								className={FIELD}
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
							<p role="alert" className="mt-1.5 text-sm text-[#fbbf24]">
								{error}
							</p>
						) : null}
						<LeadConsentShort id="listing-lead-consent" buttonLabel={LOCAL_LISTINGS_SUBMIT} about="this listing" termsId="listing-full-terms" />
						<button
							disabled={saving}
							aria-describedby="listing-lead-consent"
							data-hf-cta=""
							className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[#38bdf8] px-4 text-base font-bold text-[#101c2e] disabled:opacity-60"
						>
							{saving ? "Sending…" : LOCAL_LISTINGS_SUBMIT}
						</button>
						<LeadFullTerms id="listing-full-terms">{LOCAL_LISTINGS_CONSENT}</LeadFullTerms>
					</form>
				)}
			</div>
		</div>,
		document.body,
	);
}
