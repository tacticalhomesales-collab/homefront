"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { onCallUsClick, onTextUsClick } from "@/lib/contactTap";
import { logSiteEvent, trackContactAction } from "@/lib/contactTracking";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { logAnalyticsEvent } from "@/lib/analyticsEvents";
import { bindPartialPageExit, flushPartialLeadBeacon, flushPartialLeadSave, markPartialLeadSubmitted, schedulePartialIdleAlert, schedulePartialLeadSave, sendPartialIdleAlert } from "@/lib/partialLeadClient";
import {
	homeValueCaptureAlreadySaved,
	readHomeValueLeadId,
	rememberHomeValueCapture,
	rememberHomeValueSession,
} from "@/lib/homeValueCaptureClient";
import { EMAIL_INVALID_MESSAGE, resolveLeadContact } from "@/lib/leadContact";
import { buildApiUrl } from "@/lib/publicApp";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";
import { ChatBubbleIcon, PhoneHandsetIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import TeamPhoto from "./TeamPhoto";
import PartialSaveNotice from "./PartialSaveNotice";
import {
	SELLER_ADDRESS_ERROR,
	SELLER_CALL_NOW,
	SELLER_CMA_BADGE_SUFFIX,
	SELLER_CMA_POINTS,
	SELLER_CMA_REVEAL_SUBHEAD,
	SELLER_CMA_REVEAL_TITLE,
	SELLER_CMA_VALUE,
	SELLER_CONSENT,
	SELLER_CONSENT_SHORT,
	SELLER_ESTIMATE_FALLBACK,
	SELLER_ESTIMATE_LABEL,
	SELLER_ESTIMATE_NOTE,
	SELLER_LOADING_LABEL,
	SELLER_NEXT_LABEL,
	SELLER_NEXT_STEPS,
	SELLER_PREVIEW_LABEL,
	SELLER_ADDRESS_LABEL,
	SELLER_HEADLINE,
	SELLER_HERO_LINE_ONE,
	SELLER_HERO_LINE_TWO,
	SELLER_CHECK_LINES,
	SELLER_LOOKUP_NOTE,
	SELLER_SEND_TO_LABEL,
	SELLER_PHONE_LABEL,
	SELLER_EMAIL_REQUIRED,
	SELLER_FULL_TERMS_ID,
	SELLER_FULL_TERMS_LINK,
	SELLER_SUBMIT_LABEL,
	SELLER_TALK_PROMPT,
	SELLER_TEXT_NOW,
	SELLER_THANKS,
	SELLER_THANKS_BODY,
	sellerAddressOk,
	sellerEmailRequired,
	sellerPhoneEntered,
} from "@/lib/sellerLanding";
import { sellerLookupNoteFor, type VisitorLocation } from "@/lib/visitorLocation";
import { tapConsentRecord } from "@/lib/tcpaDisclosure";
import { SELLER_ADDRESS_FIELD_ID } from "@/lib/sampleCma";
import { sellLeadName } from "@/lib/sellPage";
import {
	HOME_VALUE_AB_ADDRESS_FORM,
	HOME_VALUE_AB_LEAD_FORM,
	HOME_VALUE_AB_REQUEST_CONTACT_HELP,
	HOME_VALUE_AB_REQUEST_HEADING,
	HOME_VALUE_AB_REQUEST_HERO_ONE,
	HOME_VALUE_AB_REQUEST_HERO_TWO,
	HOME_VALUE_AB_REQUEST_PHONE_LABEL,
	HOME_VALUE_AB_VIEW_FORM,
	homeValueAbRequestNote,
	homeValueAbShowsEstimate,
	type HomeValueAbVariant,
} from "@/lib/homeValueAb";
import { reportSellerEstimateOutcome } from "@/lib/sellerEstimateClient";
import {
	didYouMeanSuggestion,
	isBrowserAddressAutofill,
	pickSameHouseCityState,
	streetSpellingExact,
	type SellerAddressSuggestion,
} from "@/lib/sellerAddressMatch";
import SampleCmaDemo from "./SampleCmaDemo";
import SellerVideo from "./SellerVideo";
import TcpaDisclosure from "./TcpaDisclosure";

const field = "mt-0.5 h-11 min-h-[44px] w-full rounded-[12px] border border-[#2b4568] bg-[#0f1b2d] px-3 py-2 text-base font-normal leading-tight text-white placeholder:text-slate-400 focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const addressField = "h-14 min-h-[56px] w-full rounded-full border-2 border-[#2b4568] bg-white py-4 pl-12 pr-4 text-base font-semibold leading-none text-[#14233a] shadow-[0_10px_28px_rgba(0,0,0,0.22)] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const resultAddressField = "h-11 min-h-[44px] w-full rounded-full border-2 border-[#2b4568] bg-white py-2 pl-11 pr-4 text-base font-semibold leading-none text-[#14233a] shadow-[0_10px_28px_rgba(0,0,0,0.22)] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const step1AddressField = "h-11 min-h-[44px] w-full rounded-[12px] border border-[#d7e0ea] bg-white py-2 pl-10 pr-3 text-base font-semibold leading-none text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const step1EmailField = "h-11 min-h-[44px] w-full rounded-[12px] border border-[#d7e0ea] bg-white py-2 px-3 text-base font-semibold leading-none text-[#14233a] placeholder:font-medium placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none focus:ring-2 focus:ring-[#38bdf8]";
const card = "rounded-[18px] border border-white/10 bg-white text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]";

type Step = "address" | "loading" | "result";

type HomeValueEstimate = { low: number; high: number; mid: number };

type HomeValueSpecs = {
	beds: number | null;
	baths: number | null;
	sqft: number | null;
	lotAcres: number | null;
	yearBuilt: number | null;
	lastSoldYear: number | null;
	lastSoldValue: number | null;
};

type HomeValuePayload = {
	ok?: boolean;
	estimate?: HomeValueEstimate | null;
	specs?: HomeValueSpecs | null;
	specsLine?: string | null;
	preview?: boolean;
	label?: string | null;
	note?: string | null;
	fallback?: string | null;
	lead_id?: string | null;
	capture_session?: string | null;
	duplicate?: boolean;
	captured?: boolean;
};

type AddressSuggestion = SellerAddressSuggestion;

function money(value: number): string {
	return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function compactMoney(value: number): string {
	if (value >= 1_000_000) return `$${(Math.round((value / 1_000_000) * 100) / 100).toString()}M`;
	if (value >= 1000) return `$${Math.round(value / 1000)}K`;
	return money(value);
}

function formatAcres(value: number): string {
	const rounded = Math.round(value * 100) / 100;
	return `${rounded} ${rounded === 1 ? "Acre" : "Acres"}`;
}

function lastSaleLabel(specs: HomeValueSpecs): string | null {
	if (specs.lastSoldValue != null) return `Sold ${compactMoney(specs.lastSoldValue)}`;
	if (specs.lastSoldYear != null) return `Sold ${specs.lastSoldYear}`;
	return null;
}

function DidYouMeanChoice({
	suggestion,
	onAccept,
}: {
	suggestion: AddressSuggestion;
	onAccept: () => void;
}) {
	return (
		<div
			className="mt-2 rounded-[12px] border border-[#2b4568] bg-[#101c2e] px-3 py-2"
			data-hf-did-you-mean=""
		>
			<button
				type="button"
				onClick={onAccept}
				className="flex min-h-11 w-full items-center rounded-[12px] border border-[#2b4568] bg-[#172840] px-3 text-left text-[13px] font-bold leading-tight text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
			>
				<span>
					<span className="text-[#38bdf8]">Did you mean </span>
					<span className="text-[#fbbf24]">{suggestion.address}?</span>
				</span>
			</button>
		</div>
	);
}

function PinIcon({ className = "h-4 w-4" }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" className={className} fill="none" stroke="#1d6fa5" strokeWidth="1.8" aria-hidden="true">
			<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
			<circle cx="12" cy="11" r="2.2" />
		</svg>
	);
}

function OfferIcon({ name }: { name: "chart" | "calc" | "shield" }) {
	const common = { viewBox: "0 0 24 24", className: "h-3.5 w-3.5", fill: "none", stroke: "#38bdf8", strokeWidth: 1.8, "aria-hidden": true as const };
	if (name === "chart") {
		return (
			<svg {...common}>
				<path d="M5 19V10M12 19V5M19 19v-7" />
			</svg>
		);
	}
	if (name === "calc") {
		return (
			<svg {...common}>
				<rect x="5" y="3" width="14" height="18" rx="2" />
				<path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0" />
			</svg>
		);
	}
	return (
		<svg {...common}>
			<path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 8.5 4.2-1.3 7-4.3 7-8.5V6l-7-3Z" />
			<path d="m9 12 2 2 4-4" />
		</svg>
	);
}

function ConfirmCheckIcon() {
	return (
		<span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0284c7] bg-[#e0f2fe]">
			<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#0284c7" strokeWidth="2.4" aria-hidden="true">
				<path d="m6.5 12.5 3.5 3.5 7.5-8" />
			</svg>
		</span>
	);
}

function SellerConfirmCard({ address }: { address: string }) {
	return (
		<section className="mt-2 rounded-[18px] bg-white px-3 py-4 text-center text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]" data-hf-confirm="">
			<ConfirmCheckIcon />
			<h2 className="mt-2 text-[20px] font-extrabold leading-tight text-[#101c2e]">{SELLER_THANKS}</h2>
			<p className="mt-2 text-[13px] leading-[18px] text-[#3e5166]">{SELLER_THANKS_BODY}</p>
			{address ? (
				<p className="mx-auto mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#f1f5f9] px-3 py-1.5 text-[12px] font-bold leading-tight text-[#14233a]">
					<PinIcon />
					<span className="truncate">{address}</span>
				</p>
			) : null}
			<div className="mt-3 rounded-[12px] bg-[#f8fafc] px-3 py-2.5 text-left">
				<p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748b]">{SELLER_NEXT_LABEL}</p>
				<ul className="mt-1.5 max-w-[calc(100%-4.75rem)] space-y-1">
					{SELLER_NEXT_STEPS.map((step) => (
						<li key={step} className="flex items-start gap-1.5 text-[12px] font-medium leading-[16px] text-[#14233a]">
							<span className="mt-px font-extrabold text-[#1d6fa5]" aria-hidden="true">
								✓
							</span>
							<p>{step}</p>
						</li>
					))}
				</ul>
			</div>
			<div className="mt-3">
				<SellerContactButtons tone="light" />
			</div>
		</section>
	);
}

function SellerContactButtons({ tone }: { tone: "navy" | "light" | "step1" }) {
	const draft = SMS_DRAFTS.seller;
	const step1 = tone === "step1";
	const textClass = step1
		? "flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-[#2b4568] bg-[#172840] px-3 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
		: "flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#1d6fa5] px-3 text-[13px] font-bold whitespace-nowrap text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
	const callClass = step1
		? "flex h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
		: tone === "navy"
			? "flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-bold whitespace-nowrap text-[#14233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			: "flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-[#d7e0ea] bg-white px-3 text-[15px] font-bold whitespace-nowrap text-[#101c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5]";
	return (
		<div className="grid grid-cols-2 gap-2" data-hf-contact-cta="" data-sms-offer="seller" data-sms-body={draft}>
			<a
				href={smsHref(draft)}
				data-hf-cta=""
				data-hf-text-us=""
				onClick={(event) => onTextUsClick(draft, event)}
				className={textClass}
			>
				<ChatBubbleIcon className={step1 ? "h-4 w-4 text-[#38bdf8]" : "h-4 w-4"} />
				{SELLER_TEXT_NOW}
			</a>
			<a
				href="tel:+14424368161"
				data-hf-cta=""
				onClick={onCallUsClick}
				aria-label="Call (442) 436-8161"
				className={callClass}
			>
				<PhoneHandsetIcon />
				{SELLER_CALL_NOW}
			</a>
		</div>
	);
}

function sellerPartialContact(email: string, phone: string, address: string, name = "") {
	const draft: { email?: string; phone?: string; address: string; name?: string } = { address };
	const nextEmail = email.trim();
	const nextPhone = phone.trim();
	const nextName = name.trim();
	if (nextEmail) draft.email = nextEmail;
	if (nextPhone) draft.phone = nextPhone;
	if (nextName) draft.name = nextName;
	return draft;
}

export default function SellerLeadForm({
	headline = SELLER_HEADLINE,
	visitor = null,
	variant = "instant",
	expiredLayout = false,
}: {
	headline?: string;
	visitor?: VisitorLocation | null;
	variant?: HomeValueAbVariant;
	expiredLayout?: boolean;
}) {
	const sent = useRef(false);
	const looking = useRef(false);
	const addressLogged = useRef(false);
	const addressTimer = useRef<number | null>(null);
	const sellerTimer = useRef<number | null>(null);
	const addressIdleTimer = useRef<number | null>(null);
	const sellerIdleTimer = useRef<number | null>(null);
	const [step, setStep] = useState<Step>("address");
	const [address, setAddress] = useState("");
	const [radarId, setRadarId] = useState<string | null>(null);
	const radarIdRef = useRef<string | null>(null);
	const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
	const [didYouMean, setDidYouMean] = useState<AddressSuggestion | null>(null);
	const [suggestOpen, setSuggestOpen] = useState(false);
	const [activeSuggestion, setActiveSuggestion] = useState(-1);
	const suggestBox = useRef<HTMLDivElement>(null);
	const estimateCard = useRef<HTMLDivElement>(null);
	const pickedAddress = useRef("");
	const addressAutofilled = useRef(false);
	const suggestSeq = useRef(0);
	const captureInFlight = useRef<Promise<void> | null>(null);
	const addressRef = useRef("");
	const emailRef = useRef("");
	const phoneRef = useRef("");
	const nameRef = useRef("");
	const doneRef = useRef(false);
	const stepRef = useRef<Step>("address");
	const lookupFailedRef = useRef(false);
	const estimateReportKey = useRef("");
	const [lookedUpAddress, setLookedUpAddress] = useState("");
	const [email, setEmail] = useState("");
	const [phone, setPhone] = useState("");
	const [name, setName] = useState("");
	const [company, setCompany] = useState("");
	const [revealOpen, setRevealOpen] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [done, setDone] = useState(false);
	const [estimate, setEstimate] = useState<HomeValueEstimate | null>(null);
	const [specsLine, setSpecsLine] = useState<string | null>(null);
	const [specs, setSpecs] = useState<HomeValueSpecs | null>(null);
	const [preview, setPreview] = useState(false);
	const [label, setLabel] = useState<string | null>(null);
	const [fallback, setFallback] = useState<string | null>(null);

	useEffect(() => {
		document.body.classList.add("hf-navy-page");
		return () => document.body.classList.remove("hf-navy-page");
	}, []);

	useEffect(() => {
		const timer = addressTimer;
		schedulePartialLeadSave("home_value", { address }, timer);
		const idle = addressIdleTimer;
		schedulePartialIdleAlert("home_value", { address }, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [address]);

	useEffect(() => {
		const timer = sellerTimer;
		if (!email.trim() && !phone.trim() && !name.trim()) return;
		const draft = sellerPartialContact(email, phone, address, name);
		schedulePartialLeadSave("seller", draft, timer);
		const idle = sellerIdleTimer;
		schedulePartialIdleAlert("seller", draft, idle);
		return () => {
			if (timer.current) window.clearTimeout(timer.current);
			if (idle.current) window.clearTimeout(idle.current);
		};
	}, [email, phone, address, name]);

	addressRef.current = address;
	emailRef.current = email;
	phoneRef.current = phone;
	nameRef.current = name;
	doneRef.current = done;
	stepRef.current = step;

	useEffect(() => {
		const flush = () => {
			if (doneRef.current) return;
			const nextAddress = addressRef.current;
			const nextEmail = emailRef.current;
			const nextPhone = phoneRef.current;
			const nextName = nameRef.current;
			if (stepRef.current === "loading" && nextAddress.trim()) {
				reportSellerEstimateOutcome({
					address: nextAddress,
					outcome: "left_before_loaded",
					leaving: true,
				});
			}
			flushPartialLeadBeacon("home_value", { address: nextAddress });
			sendPartialIdleAlert("home_value", { address: nextAddress }, true);
			if (nextEmail.trim() || nextPhone.trim() || nextName.trim()) {
				const sellerFields = sellerPartialContact(nextEmail, nextPhone, nextAddress, nextName);
				flushPartialLeadBeacon("seller", sellerFields);
				sendPartialIdleAlert("seller", sellerFields, true);
			}
		};
		const unbind = bindPartialPageExit(flush);
		return () => {
			flush();
			unbind();
		};
	}, []);

	useEffect(() => {
		if (step !== "result") return;
		window.dispatchEvent(new Event("resize"));
	}, [step, revealOpen, estimate]);

	useEffect(() => {
		if (step !== "result" || done) return;
		const shownAddress = (lookedUpAddress || address).trim();
		if (!shownAddress) return;
		const outcome = estimate ? "shown" : lookupFailedRef.current ? "error" : "no_value";
		const key = `${shownAddress}|${outcome}|${estimate?.mid ?? ""}`;
		if (estimateReportKey.current === key) return;
		estimateReportKey.current = key;
		reportSellerEstimateOutcome({
			address: shownAddress,
			outcome,
			low: estimate?.low,
			mid: estimate?.mid,
			high: estimate?.high,
			matchedAddress: shownAddress,
		});
	}, [step, done, estimate, lookedUpAddress, address]);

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
			const target = event.target as Node | null;
			if (suggestBox.current?.contains(target)) return;
			if (target instanceof Element && target.closest("[data-hf-seller-form]")) return;
			setSuggestOpen(false);
		}
		document.addEventListener("pointerdown", closeOnOutside);
		return () => document.removeEventListener("pointerdown", closeOnOutside);
	}, []);

	function attributionPayload() {
		rememberLandingAttribution(window.location.href);
		const stored = readLandingAttribution();
		return attributionWithLanding(window.location.search, stored);
	}

	async function captureAddress(propertyAddress: string, selectedRadarId: string | null) {
		if (!sellerAddressOk(propertyAddress) || company.trim()) return;
		if (homeValueCaptureAlreadySaved(propertyAddress) && readHomeValueLeadId(propertyAddress)) return;
		const session = rememberHomeValueSession();
		try {
			const response = await fetch(buildApiUrl("/api/home-value"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					property_address: propertyAddress,
					radar_id: selectedRadarId,
					company,
					page_url: window.location.href,
					capture_only: true,
					capture_session: session,
					lead_id: readHomeValueLeadId(propertyAddress),
					...attributionPayload(),
				}),
			});
			const payload = (await response.json().catch(() => null)) as HomeValuePayload | null;
			if (!response.ok || payload?.ok !== true) return;
			if (payload.lead_id || payload.duplicate) rememberHomeValueCapture(propertyAddress, payload.lead_id);
			if (payload.captured || payload.lead_id || payload.duplicate || payload.ok) {
				logAnalyticsEvent("address_captured");
			}
		} catch {
			// Next still saves the address if this early capture misses.
		}
	}

	function applyAddressValue(next: string, nativeEvent?: Event | null, animationName?: string | null) {
		const previous = address;
		const inputType = nativeEvent && "inputType" in nativeEvent ? String((nativeEvent as InputEvent).inputType || "") : "";
		const autofilled = isBrowserAddressAutofill({
			previous,
			next,
			inputType,
			animationName,
		});
		setAddress(next);
		setRadarId(null);
		radarIdRef.current = null;
		setDidYouMean(null);
		if (autofilled && next.trim()) {
			addressAutofilled.current = true;
			pickedAddress.current = next;
			setSuggestions([]);
			setSuggestOpen(false);
			setActiveSuggestion(-1);
			return;
		}
		addressAutofilled.current = false;
		pickedAddress.current = "";
	}

	function pickSuggestion(suggestion: AddressSuggestion) {
		suggestSeq.current += 1;
		pickedAddress.current = suggestion.address;
		setAddress(suggestion.address);
		setRadarId(suggestion.radarId || null);
		radarIdRef.current = suggestion.radarId || null;
		setSuggestions([]);
		setSuggestOpen(false);
		setActiveSuggestion(-1);
		setDidYouMean(null);
		captureInFlight.current = captureAddress(suggestion.address, suggestion.radarId || null);
	}

	async function loadAddressSuggestions(query: string): Promise<AddressSuggestion[]> {
		const response = await fetch(buildApiUrl(`/api/address-suggest?q=${encodeURIComponent(query)}`));
		const payload = (await response.json().catch(() => null)) as { suggestions?: AddressSuggestion[] } | null;
		return Array.isArray(payload?.suggestions) ? payload.suggestions.filter((item) => item.address) : [];
	}

	async function lookup(event?: FormEvent<HTMLFormElement>, confirmed?: AddressSuggestion) {
		event?.preventDefault();
		if (looking.current) return;
		logSiteEvent("estimate_clicked");
		let propertyAddress = (confirmed?.address || address).trim();
		let selectedRadarId = confirmed?.radarId || radarIdRef.current || radarId;
		if (!sellerAddressOk(propertyAddress)) {
			setError(SELLER_ADDRESS_ERROR);
			return;
		}
		if (email.trim()) {
			const resolved = resolveLeadContact("", email);
			if (!resolved.ok) {
				setError(resolved.message);
				return;
			}
		}
		if (company.trim()) {
			setLookedUpAddress(propertyAddress);
			setStep("result");
			setFallback(SELLER_ESTIMATE_FALLBACK);
			return;
		}
		looking.current = true;
		setError("");
		setDidYouMean(null);
		setSuggestOpen(false);
		if (!selectedRadarId) {
			try {
				const next = await loadAddressSuggestions(propertyAddress);
				const match = pickSameHouseCityState(propertyAddress, next);
				const confirm = match ? didYouMeanSuggestion(propertyAddress, [match]) : null;
				if (confirm && addressAutofilled.current && streetSpellingExact(propertyAddress, confirm.address)) {
					propertyAddress = confirm.address;
					selectedRadarId = confirm.radarId || null;
					pickSuggestion(confirm);
				} else if (confirm) {
					looking.current = false;
					setSuggestions(next.slice(0, 5));
					setSuggestOpen(false);
					setDidYouMean(confirm);
					return;
				}
				if (match) {
					propertyAddress = match.address;
					selectedRadarId = match.radarId || null;
					pickSuggestion(match);
				}
			} catch {
				// Keep the typed address if suggestions are unavailable.
			}
		}
		lookupFailedRef.current = false;
		if (!addressLogged.current) {
			addressLogged.current = true;
			logSiteEvent("address_captured", { form: HOME_VALUE_AB_ADDRESS_FORM, variant });
		}
		if (captureInFlight.current) await captureInFlight.current;
		const session = rememberHomeValueSession();
		const attribution = attributionPayload();
		const lookupBody = {
			property_address: propertyAddress,
			radar_id: selectedRadarId,
			company,
			page_url: window.location.href,
			capture_session: session,
			lead_id: readHomeValueLeadId(propertyAddress),
			...attribution,
		};
		if (!homeValueAbShowsEstimate(variant)) {
			setEstimate(null);
			setSpecsLine(null);
			setSpecs(null);
			setPreview(false);
			setLabel(null);
			setFallback(null);
			setLookedUpAddress(propertyAddress);
			setRevealOpen(true);
			setStep("result");
			looking.current = false;
			void fetch(buildApiUrl("/api/home-value"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(lookupBody),
			})
				.then(async (response) => {
					const payload = (await response.json().catch(() => null)) as HomeValuePayload | null;
					if (response.ok && payload?.ok === true) {
						rememberHomeValueCapture(propertyAddress, payload.lead_id);
						logAnalyticsEvent("address_captured");
					}
				})
				.catch(() => {});
			return;
		}
		setStep("loading");
		try {
			const response = await fetch(buildApiUrl("/api/home-value"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(lookupBody),
			});
			const payload = (await response.json().catch(() => null)) as HomeValuePayload | null;
			if (!response.ok || payload?.ok !== true) throw new Error("lookup");
			rememberHomeValueCapture(propertyAddress, payload.lead_id);
			logAnalyticsEvent("address_captured");
			setEstimate(payload.estimate ?? null);
			setSpecsLine(payload.estimate ? payload.specsLine ?? null : null);
			setSpecs(payload.estimate ? payload.specs ?? null : null);
			setPreview(payload.preview === true);
			setLabel(payload.label ?? (payload.preview ? SELLER_PREVIEW_LABEL : null));
			setFallback(payload.estimate ? null : payload.fallback || SELLER_ESTIMATE_FALLBACK);
			if (!payload.estimate) logSiteEvent("estimate_failed", { error: "no_estimate" });
			setLookedUpAddress(propertyAddress);
			setRevealOpen(true);
			setStep("result");
		} catch {
			lookupFailedRef.current = true;
			logSiteEvent("estimate_failed", { error: "lookup" });
			setEstimate(null);
			setSpecsLine(null);
			setSpecs(null);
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

	function acceptDidYouMean() {
		if (!didYouMean) return;
		const chosen = didYouMean;
		pickSuggestion(chosen);
		void lookup(undefined, chosen);
	}

	async function submitRequest(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const propertyAddress = address.trim();
		if (sellerAddressOk(propertyAddress) && !addressLogged.current) {
			addressLogged.current = true;
			logSiteEvent("address_captured", { form: HOME_VALUE_AB_ADDRESS_FORM, variant });
		}
		if (sellerAddressOk(propertyAddress) && !company.trim()) {
			captureInFlight.current = captureAddress(propertyAddress, radarIdRef.current || radarId);
		}
		await submit(event);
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
		if (variant !== "request" && !sellerEmailRequired(email)) {
			setError(SELLER_EMAIL_REQUIRED);
			logSiteEvent("submit_error", { error: "missing_contact" });
			return;
		}
		const resolved = resolveLeadContact(phone, email);
		if (!resolved.ok) {
			setError(resolved.message === EMAIL_INVALID_MESSAGE ? EMAIL_INVALID_MESSAGE : resolved.message);
			logSiteEvent("submit_error", { error: "invalid_contact" });
			return;
		}
		const phoneConsent = sellerPhoneEntered(resolved.phone);
		if (company.trim()) {
			setStep("result");
			setDone(true);
			return;
		}
		setSaving(true);
		setError("");
		if (captureInFlight.current) await captureInFlight.current;
		const session = rememberHomeValueSession();
		const stored = attributionPayload();
		const consent = phoneConsent ? tapConsentRecord(consentedAt, SELLER_CONSENT) : { sms_consent: false };
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: sellLeadName(name),
					lead_phone: resolved.phone,
					lead_email: resolved.email,
					sms_consent: phoneConsent,
					company,
					ref_code: new URLSearchParams(window.location.search).get("ref"),
					page_url: window.location.href,
					home_value_lead_id: readHomeValueLeadId(propertyAddress),
					capture_session: session,
					journey: {
						...stored,
						source: "seller_consultation",
						offer: "seller",
						property_address: propertyAddress,
						notes: `Property for market analysis: ${propertyAddress}`,
						page_path: window.location.pathname,
						hv_ab_variant: variant,
						...consent,
						capture_session: session,
						home_value_lead_id: readHomeValueLeadId(propertyAddress),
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
		setStep("result");
		setDone(true);
		rememberLeadFormSubmit({ name: sellLeadName(name), email: resolved.email });
		void markPartialLeadSubmitted("seller", { name: name.trim(), phone: resolved.phone, email: resolved.email, address: propertyAddress });
		void markPartialLeadSubmitted("home_value", { address: propertyAddress });
		logSiteEvent("submit_success", { form: HOME_VALUE_AB_LEAD_FORM, variant });
		trackContactAction("lead");
	}

	useEffect(() => {
		logSiteEvent("form_start", { form: HOME_VALUE_AB_VIEW_FORM, variant });
	}, [variant]);
	const addressChanged = step === "result" && address.trim() !== lookedUpAddress;
	const showLookup = !done && (step === "address" || step === "loading" || addressChanged);
	const confirmedAddress = (lookedUpAddress || address).trim();
	const step1 = step !== "result" && !done;
	useEffect(() => {
		if (step !== "result" || done) return;
		estimateCard.current?.scrollIntoView({ block: "start", behavior: "auto" });
	}, [step, done, estimate]);

	const heroLineOne = variant === "request" ? HOME_VALUE_AB_REQUEST_HERO_ONE : SELLER_HERO_LINE_ONE;
	const heroLineTwo = variant === "request" ? HOME_VALUE_AB_REQUEST_HERO_TWO : SELLER_HERO_LINE_TWO;

	return (
		<div className={expiredLayout ? "mt-0 pb-16 md:mt-1" : "mt-0.5 pb-16 md:mt-1"}>
			{step1 && !expiredLayout ? (
				<h1 className={`${homeDisplay.className} text-center text-[22px] leading-[1.02] text-white md:text-6xl md:leading-[0.98]`}>
					{heroLineOne}
					<br />
					<span className="text-[#38bdf8]">{heroLineTwo}</span>
				</h1>
			) : step1 && expiredLayout ? (
				<h1 className={`${homeDisplay.className} hidden text-center text-[22px] leading-[1.02] text-white md:block md:text-6xl md:leading-[0.98]`}>
					{heroLineOne}
					<br />
					<span className="text-[#38bdf8]">{heroLineTwo}</span>
				</h1>
			) : step === "result" && !done ? null : (
				<h1
					className="max-w-full font-bold leading-tight tracking-tight whitespace-normal text-white min-[375px]:whitespace-nowrap"
					style={{ fontSize: "clamp(20px, calc((100vw - 2rem) / 16.5), 30px)" }}
				>
					{headline}
				</h1>
			)}
			{step1 ? (
				<>
				<div className={expiredLayout ? "flex flex-col max-md:min-h-[calc(100svh-3.625rem-var(--hf-sticky-bar))] md:mt-2 md:grid md:grid-cols-[minmax(220px,320px)_minmax(0,1fr)] md:items-start md:gap-8" : "mt-1 flex flex-col md:mt-2 md:grid md:grid-cols-[minmax(220px,320px)_minmax(0,1fr)] md:items-start md:gap-8"}>
					<div className={expiredLayout ? "order-1 md:order-none" : "order-2 mt-3 md:order-none md:mt-0"}>
						{expiredLayout ? (
							<div className="flex items-center gap-3 md:block">
								<div className="shrink-0">
									<SellerVideo />
								</div>
								<h1 className={`${homeDisplay.className} min-w-0 flex-1 text-left text-[22px] leading-[1.05] text-white md:hidden`}>
									{heroLineOne}
									<br />
									<span className="text-[#38bdf8]">{heroLineTwo}</span>
								</h1>
							</div>
						) : (
							<SellerVideo />
						)}
					</div>
					<div className={expiredLayout ? "order-2 mt-1.5 md:order-none md:mt-0" : "order-1 md:order-none"}>
			<form className="mt-0" data-partial-managed={variant === "request" ? "seller" : "home_value"} onSubmit={(event) => void (variant === "request" ? submitRequest(event) : lookup(event))}>
				<div className="rounded-[16px] border border-[#2b4568] bg-[#172840] p-2.5 shadow-xl md:p-3" data-hf-seller-form="" data-hf-hv-ab={variant}>
				<div className="relative" ref={suggestBox}>
					<label className="block font-bold leading-tight text-[11px] tracking-wider text-slate-400">
						{SELLER_ADDRESS_LABEL}
						<span className="relative block mt-1">
							<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
								<PinIcon className="h-4 w-4" />
							</span>
						<input
							id={SELLER_ADDRESS_FIELD_ID}
							name="street-address"
							type="text"
							className={step1AddressField}
							value={address}
							readOnly={done}
							onChange={(event) => {
								applyAddressValue(event.target.value, event.nativeEvent);
							}}
							onAnimationStart={(event) => {
								if (event.animationName === "hf-on-autofill") applyAddressValue(event.currentTarget.value, null, event.animationName);
							}}
							onBlur={() => flushPartialLeadSave("home_value", { address }, addressTimer)}
							onFocus={() => {
								if (!addressAutofilled.current && suggestions.length) setSuggestOpen(true);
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
							autoComplete="street-address"
							maxLength={200}
							placeholder="Start typing your address..."
						/>
						</span>
					</label>
					{suggestOpen && suggestions.length ? (
						<ul
							id="seller-address-suggest"
							role="listbox"
							className="relative z-20 mt-1 max-h-64 w-full overflow-auto rounded-[18px] border border-white/10 bg-white py-1 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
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
				{didYouMean ? <DidYouMeanChoice suggestion={didYouMean} onAccept={acceptDidYouMean} /> : null}
				{variant === "request" ? (
					<>
						<label htmlFor="hv-name" className="mt-1 block font-bold leading-tight text-[11px] tracking-wider text-slate-400">
							Name
							<input
								id="hv-name"
								name="name"
								type="text"
								autoComplete="name"
								className={`mt-0.5 ${step1EmailField}`}
								value={name}
								onChange={(event) => setName(event.target.value)}
								onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
								maxLength={100}
								placeholder="Name"
							/>
						</label>
						<p className="mt-1 text-[11px] font-bold leading-tight tracking-wider text-slate-400">{SELLER_SEND_TO_LABEL}</p>
						<label htmlFor="hv-request-email" className="mt-1 block font-bold leading-tight text-[11px] tracking-wider text-slate-400">
							Email
							<input
								id="hv-request-email"
								name="email"
								type="email"
								inputMode="email"
								autoComplete="email"
								className={`mt-0.5 ${step1EmailField}`}
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
								maxLength={200}
								placeholder="Email"
							/>
						</label>
						<label htmlFor="hv-tel" className="mt-1 block font-bold leading-tight text-[11px] tracking-wider text-slate-400">
							{HOME_VALUE_AB_REQUEST_PHONE_LABEL}
							<input
								id="hv-tel"
								name="tel"
								type="tel"
								inputMode="tel"
								autoComplete="tel"
								className={`mt-0.5 ${step1EmailField}`}
								value={phone}
								onChange={(event) => setPhone(event.target.value)}
								onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
								maxLength={40}
								placeholder="Phone"
							/>
						</label>
						<p className="mt-1 text-[11px] leading-tight text-slate-400">{HOME_VALUE_AB_REQUEST_CONTACT_HELP}</p>
					</>
				) : (
				<label htmlFor="hv-email" className="mt-1 block font-bold leading-tight text-[11px] tracking-wider text-slate-400">
					Email (optional)
					<input
						id="hv-email"
						name="email"
						type="email"
						inputMode="email"
						autoComplete="email"
						className={`mt-1 ${step1EmailField}`}
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						onAnimationStart={(event) => {
							if (event.animationName === "hf-on-autofill") setEmail(event.currentTarget.value);
						}}
						onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
						maxLength={200}
						placeholder="Where to send your full report"
					/>
				</label>
				)}
				<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
					Company
					<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
				</label>
				{error && showLookup ? (
					<p role="alert" className="mt-1 text-sm text-white">
						{error}
					</p>
				) : null}
				<button
					disabled={variant === "request" ? saving || !resolveLeadContact(phone, email).ok : step === "loading"}
					data-hf-cta=""
					className="mt-1.5 flex h-11 min-h-[44px] w-full items-center justify-center rounded-[12px] bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] px-4 text-base font-extrabold text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
				>
					{variant === "request" ? (
						saving ? "Sending…" : SELLER_SUBMIT_LABEL
					) : step === "loading" ? (
						<>
							<span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#0f172a]/25 border-t-[#0f172a]" aria-hidden="true" />
							{SELLER_LOADING_LABEL}
						</>
					) : (
						SELLER_ESTIMATE_LABEL
					)}
				</button>
				{variant === "request" && sellerPhoneEntered(phone) ? (
					<p id="seller-lead-consent" data-hf-consent="" className="mt-1 text-center text-[11px] leading-[14px] text-slate-400">
						{SELLER_CONSENT_SHORT}{" "}
						<a href={`#${SELLER_FULL_TERMS_ID}`} className="text-[#38bdf8] underline underline-offset-2">
							{SELLER_FULL_TERMS_LINK}
						</a>
					</p>
				) : null}
				<ul className="mt-2 space-y-0.5">
					{SELLER_CHECK_LINES.map((line) => (
						<li key={line} className="flex items-start gap-1.5 text-[13px] font-medium leading-snug text-slate-200">
							<span className="font-extrabold text-[#38bdf8]" aria-hidden="true">✓</span>
							<span>{line}</span>
						</li>
					))}
				</ul>
				<p className="mt-2 text-center text-xs text-slate-400">{variant === "request" ? homeValueAbRequestNote(visitor) : sellerLookupNoteFor(visitor, SELLER_LOOKUP_NOTE)}</p>
				<PartialSaveNotice />
				</div>
			</form>

			{expiredLayout ? null : <SampleCmaDemo />}
					</div>
				</div>
				{expiredLayout ? <SampleCmaDemo /> : null}
				</>
			) : (
			<form className="mt-2" data-partial-managed="home_value" data-hf-seller-form="" onSubmit={(event) => void lookup(event)}>
				<div>
				<div className="relative" ref={suggestBox}>
					<label className={`block font-bold leading-tight ${step === "result" && !done ? "text-sm text-white" : "text-sm text-white"}`}>
						{step === "result" && !done ? <span className="sr-only">Property address</span> : "Property address"}
						<span className={`relative block ${step === "result" && !done ? "" : "mt-1.5"}`}>
							<span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
								<PinIcon className="h-5 w-5" />
							</span>
						<input
							id={SELLER_ADDRESS_FIELD_ID}
							name="street-address"
							type="text"
							className={step === "result" && !done ? resultAddressField : addressField}
							value={address}
							readOnly={done}
							onChange={(event) => {
								applyAddressValue(event.target.value, event.nativeEvent);
							}}
							onAnimationStart={(event) => {
								if (event.animationName === "hf-on-autofill") applyAddressValue(event.currentTarget.value, null, event.animationName);
							}}
							onBlur={() => flushPartialLeadSave("home_value", { address }, addressTimer)}
							onFocus={() => {
								if (!addressAutofilled.current && suggestions.length) setSuggestOpen(true);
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
							autoComplete="street-address"
							maxLength={200}
							placeholder="Start typing your address..."
						/>
						</span>
					</label>
					{suggestOpen && suggestions.length ? (
						<ul
							id="seller-address-suggest"
							role="listbox"
							className="relative z-20 mt-1 max-h-64 w-full overflow-auto rounded-[18px] border border-white/10 bg-white py-1 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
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
				{didYouMean ? <DidYouMeanChoice suggestion={didYouMean} onAccept={acceptDidYouMean} /> : null}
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
				</div>
			</form>
			)}

			{step === "result" ? (
				<div ref={estimateCard} className="mt-1 scroll-mt-16" data-hf-seller-form="" data-hf-hv-ab={variant}>
					{homeValueAbShowsEstimate(variant) && estimate ? (
						<section
							className="rounded-[16px] border border-[#2b4568] border-l-4 border-l-[#38bdf8] bg-[#172840] px-3 py-2 text-white"
							data-hf-estimate=""
						>
							{preview && label ? <p className="text-[10px] font-bold leading-tight text-[#94b8db]">{label}</p> : null}
							<p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#94b8db]">
								<span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
								Estimated Home Value
							</p>
							<p className="mt-0.5 text-[28px] font-extrabold leading-none tracking-tight text-white sm:text-[40px]">
								{money(estimate.mid)}
							</p>
							<div className="relative mt-1.5 h-1.5 rounded-full bg-[#233b5c]" aria-hidden="true">
								<div className="absolute inset-y-0 left-[8%] right-[8%] rounded-full bg-[#38bdf8]" />
								<span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#172840] bg-white" />
							</div>
							<div className="mt-1 flex items-start justify-between gap-2 text-[11px] leading-tight text-[#94b8db]">
								<span>{money(estimate.low)}</span>
								<span className="text-[#8aa8c7]">Estimated range</span>
								<span>{money(estimate.high)}</span>
							</div>
							{specs ? (
								<div className="mt-1.5 grid grid-cols-3 gap-1" data-hf-specs="">
									{specs.beds != null ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">{specs.beds} Beds</p>
										</div>
									) : null}
									{specs.baths != null ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">{specs.baths} Baths</p>
										</div>
									) : null}
									{specs.sqft != null ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">{Math.round(specs.sqft).toLocaleString("en-US")} Sq Ft</p>
										</div>
									) : null}
									{specs.yearBuilt != null ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">Built {specs.yearBuilt}</p>
										</div>
									) : null}
									{specs.lotAcres != null ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">{formatAcres(specs.lotAcres)}</p>
										</div>
									) : null}
									{lastSaleLabel(specs) ? (
										<div className="rounded-[8px] border border-[#2c496f] bg-[#1f3554] px-1.5 py-1">
											<p className="text-[11px] font-bold leading-tight text-white">{lastSaleLabel(specs)}</p>
										</div>
									) : null}
								</div>
							) : specsLine ? (
								<p className="mt-2 text-[12px] font-medium leading-snug text-[#94b8db]" data-hf-specs="">
									{specsLine}
								</p>
							) : null}
							<p className="mt-1.5 text-[10px] leading-[13px] text-[#8aa8c7]">{SELLER_ESTIMATE_NOTE}</p>
						</section>
					) : variant === "request" ? (
						<section className="rounded-[16px] border border-[#2b4568] border-l-4 border-l-[#38bdf8] bg-[#172840] px-3 py-3 text-white" data-hf-hv-request="">
							<p className="text-[18px] font-extrabold leading-tight text-white">{HOME_VALUE_AB_REQUEST_HEADING}</p>
							<p className="mt-1 text-[13px] leading-snug text-slate-200">Share where to send the report for {confirmedAddress}.</p>
						</section>
					) : (
						<p className={`${card} px-3 py-3 text-sm leading-snug`}>{fallback || SELLER_ESTIMATE_FALLBACK}</p>
					)}

					{done ? (
						<SellerConfirmCard address={confirmedAddress} />
					) : (
					<details
						className="relative mt-1.5 overflow-hidden rounded-[16px] border border-[#2b4568] border-l-4 border-l-[#38bdf8] bg-[#172840] px-3 py-2 text-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
						open={revealOpen}
						onToggle={(event) => setRevealOpen(event.currentTarget.open)}
					>
						<span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#38bdf8] via-[#fbbf24] to-[#38bdf8]" aria-hidden="true" />
						<summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
							{variant === "request" ? (
								<p className="mt-1.5 text-[16px] font-extrabold leading-tight text-white">{HOME_VALUE_AB_REQUEST_HEADING}</p>
							) : (
								<>
							<span data-hf-cta="" className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full border border-[#fbbf24] bg-[#fbbf24]/15 px-3 py-1.5">
								<s className="text-[12px] font-bold leading-none text-[#fbbf24]/70">{SELLER_CMA_VALUE} Value</s>
								<span className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#fbbf24]">
									{SELLER_CMA_REVEAL_TITLE} · {SELLER_CMA_BADGE_SUFFIX}
								</span>
							</span>
							<p className="mt-1.5 text-[16px] font-extrabold leading-tight text-white">
								{SELLER_CMA_REVEAL_SUBHEAD}
							</p>
								</>
							)}
						</summary>
						<ul className="mt-1.5 space-y-1">
							{SELLER_CMA_POINTS.map((point, index) => (
								<li key={point} className="flex items-start gap-2 text-[12px] font-medium leading-[15px] text-slate-100">
									<span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#0f1b2d]">
										<OfferIcon name={index === 0 ? "chart" : index === 1 ? "calc" : "shield"} />
									</span>
									<p className="pt-0.5">{point}</p>
								</li>
							))}
						</ul>
						<form className="mt-1.5" data-partial-managed="seller" onSubmit={(event) => void submit(event)}>
							<label htmlFor="email" className="block text-[12px] font-bold leading-tight text-white">
								{SELLER_SEND_TO_LABEL}
								<input
									id="email"
									name="email"
									type="email"
									inputMode="email"
									autoComplete="email"
									required
									className={field}
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
									maxLength={200}
								/>
							</label>
							<label htmlFor="tel" className="mt-1.5 block text-[12px] font-bold leading-tight text-white">
								{SELLER_PHONE_LABEL}
								<input
									id="tel"
									name="tel"
									type="tel"
									inputMode="tel"
									autoComplete="tel"
									className={field}
									value={phone}
									onChange={(event) => setPhone(event.target.value)}
									onBlur={() => flushPartialLeadSave("seller", sellerPartialContact(email, phone, address, name), sellerTimer)}
									maxLength={40}
								/>
							</label>
							<label className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
								Company
								<input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
							</label>
							{error && !showLookup ? (
								<p role="alert" className="mt-1 text-sm text-[#fbbf24]">
									{error}
								</p>
							) : null}
							{sellerPhoneEntered(phone) ? (
								<p id="seller-lead-consent" data-hf-consent="" className="mt-1.5 text-center text-[11px] leading-[14px] text-slate-400">
									{SELLER_CONSENT_SHORT}{" "}
									<a href={`#${SELLER_FULL_TERMS_ID}`} className="text-[#38bdf8] underline underline-offset-2">
										{SELLER_FULL_TERMS_LINK}
									</a>
								</p>
							) : null}
							<button
								type="submit"
								disabled={saving}
								aria-describedby={sellerPhoneEntered(phone) ? "seller-lead-consent" : undefined}
								data-hf-cta=""
								className="mt-1.5 flex min-h-11 w-full items-center justify-center rounded-full bg-[#fbbf24] px-4 text-base font-extrabold text-[#101c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
							>
								{saving ? "Sending…" : SELLER_SUBMIT_LABEL}
							</button>
							<PartialSaveNotice />
						</form>
					</details>
					)}
				</div>
			) : null}
			{step1 ? (
				<>
					<TeamPhoto className="mt-4 block overflow-hidden rounded-[18px] border border-[#2b4568]" />
					<div className="mt-5">
						<p className="text-center text-sm text-white/60">{SELLER_TALK_PROMPT}</p>
						<div className="mt-2">
							<SellerContactButtons tone="step1" />
						</div>
					</div>
					{variant === "request" && sellerPhoneEntered(phone) ? (
						<div id={SELLER_FULL_TERMS_ID} className="mt-4 scroll-mt-20">
							<TcpaDisclosure id="seller-full-terms-text" buttonLabel={SELLER_SUBMIT_LABEL} />
						</div>
					) : null}
				</>
			) : (
				<>
					<div className="mt-2">
						<SellerContactButtons tone="navy" />
					</div>
					<TeamPhoto className="mt-6 block" />
					{done || !sellerPhoneEntered(phone) ? null : (
						<div id={SELLER_FULL_TERMS_ID} className="mt-4 scroll-mt-20">
							<TcpaDisclosure id="seller-full-terms-text" buttonLabel={SELLER_SUBMIT_LABEL} />
						</div>
					)}
				</>
			)}
		</div>
	);
}
