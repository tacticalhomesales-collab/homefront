"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { HOME_KIENAN_NOTE } from "@/lib/homeIntro";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import type { SmsOffer } from "@/lib/smsLink";
import ContactTiles from "./ContactTiles";
import { ChartIcon, FlagWatermark, IconBadge, KeyHomeIcon, PinIcon, ShieldStarIcon, TrendIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import Reveal from "./Reveal";
import SuccessNext from "./SuccessNext";
import TeamSection from "./TeamSection";

const HOME_TEAM = ["kienan", "leo", "levi", "michael", "krista"] as const;
const HOME_TEAM_NOTES = { kienan: HOME_KIENAN_NOTE } as const;
const WHITE_CARD = "rounded-[18px] border border-white/10 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.28)]";
const OPTION3_CARD = "relative overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840]";
const OPTION3_CTA = "flex min-h-[52px] items-center justify-center rounded-full bg-[#1d6fa5] text-base font-bold text-white";

const TCPA = "By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.";

type Tab = "buy" | "sell" | "qualify";

export default function HomeScreen({ founderCredentials }: { founderCredentials: readonly string[] }) {
	const [tab, setTab] = useState<Tab>("buy");
	const [area, setArea] = useState("");
	const [address, setAddress] = useState("");
	const [step, setStep] = useState<"search" | "contact" | "done">("search");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [delivery, setDelivery] = useState<"text" | "call">("text");
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		document.body.classList.add("hf-navy-page");
		return () => document.body.classList.remove("hf-navy-page");
	}, []);

	function switchTab(next: Tab) {
		setTab(next);
		setStep("search");
		setError("");
		setDelivery("text");
	}

	const smsOffer: SmsOffer = tab === "sell" ? "seller" : tab === "buy" ? "buyer" : "general";

	async function submitContact() {
		const digits = normalizeMobilePhone(phone);
		const trimmedEmail = email.trim();
		if (name.trim().length < 2) {
			setError("Enter your name.");
			return;
		}
		if (!digits) {
			setError("Enter a mobile number including the area code.");
			return;
		}
		setSaving(true);
		setError("");
		const journey: Record<string, string> = {
			...attributionFromSearch(window.location.search),
			source: tab === "sell" ? "home_sell" : "home_buy",
			lead_type: tab === "sell" ? "home value request" : "home list request",
			offer: tab === "sell" ? "seller" : "buyer",
			page_path: "/",
			consent_contact: consent ? "1" : "0",
		};
		if (tab === "buy") journey.contact_preference = delivery;
		if (tab === "buy" && area.trim()) journey.area = area.trim();
		if (tab === "sell" && address.trim()) journey.property_address = address.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: digits,
					lead_email: trimmedEmail || undefined,
					sms_consent: consent,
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

	return (
		<>
			<div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-24 md:px-8 md:pt-12 md:pb-28 lg:pt-16">
				<div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
				<Reveal>
					<section className={`${WHITE_CARD} w-full p-3 text-[#14233a] md:p-4`}>
						{tab !== "qualify" && step !== "done" ? (
							<p className="text-xs font-bold uppercase tracking-wide text-[#3e5166]">{step === "search" ? "Step 1 of 2" : "Step 2 of 2"}</p>
						) : null}
						<div className={`grid grid-cols-3 gap-1.5 ${tab !== "qualify" && step !== "done" ? "mt-2" : ""}`} role="tablist">
							{(["buy", "sell", "qualify"] as const).map((id) => (
								<button
									key={id}
									type="button"
									role="tab"
									aria-selected={tab === id}
									onClick={() => switchTab(id)}
									className={tab === id ? "min-h-11 rounded-full bg-[#1d6fa5] px-2 text-sm font-bold text-white" : "min-h-11 rounded-full bg-[#f3f6fa] px-2 text-sm font-bold text-[#14233a]"}
								>
									{id === "buy" ? "Buy" : id === "sell" ? "Sell" : "Qualify"}
								</button>
							))}
						</div>
						{step === "done" ? (
							<div className="mt-4">
								<SuccessNext
									message="Request received. A local agent will follow up."
									offer={tab === "sell" ? "seller" : "buyer"}
								/>
							</div>
						) : null}
						{step === "search" && tab === "buy" ? (
							<form
								className="mt-3"
								onSubmit={(event) => {
									event.preventDefault();
									if (area.trim().length < 2) {
										setError("Enter a city or area.");
										return;
									}
									setError("");
									setStep("contact");
								}}
							>
								<p className="text-sm leading-relaxed text-[#3e5166]">Pick an area and we&apos;ll send you homes for sale there.</p>
								<label className="mt-3 block text-sm font-bold">
									City or area
									<input value={area} onChange={(event) => setArea(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" placeholder="City or neighborhood" />
								</label>
								<div className="mt-2 flex flex-wrap justify-center gap-2">
									{QUALIFY_AREAS.map((city) => (
										<button key={city.id} type="button" aria-pressed={area === city.name} onClick={() => setArea(city.name)} className={area === city.name ? "shrink-0 rounded-full bg-[#1d6fa5] px-3 py-2 text-[13px] font-bold text-white" : "shrink-0 rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 py-2 text-[13px] font-bold"}>
											{city.name}
										</button>
									))}
								</div>
								{error ? <p role="alert" className="mt-2 text-sm">{error}</p> : null}
								<button className={`mt-3 w-full ${OPTION3_CTA}`}>Continue</button>
							</form>
						) : null}
						{step === "search" && tab === "sell" ? (
							<form
								className="mt-4"
								onSubmit={(event) => {
									event.preventDefault();
									if (address.trim().length < 5) {
										setError("Enter the property address.");
										return;
									}
									setError("");
									setStep("contact");
								}}
							>
								<p className="text-sm leading-relaxed text-[#3e5166]">Free home value report, texted after a local agent reviews nearby sales.</p>
								<label className="mt-3 block text-sm font-bold">
									Property address
									<input value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" placeholder="Street, city" />
								</label>
								{error ? <p role="alert" className="mt-2 text-sm">{error}</p> : null}
								<button className={`mt-3 w-full ${OPTION3_CTA}`}>Continue</button>
							</form>
						) : null}
						{step === "search" && tab === "qualify" ? (
							<div className="mt-4">
								<p className="text-sm leading-snug text-[#3e5166]">
									Five questions. An agent confirms what may fit.{" "}
									<Link href="/military-va" className="font-bold text-[#1f6fa8] underline">Military and VA notes</Link>
								</p>
								<Link href="/find-programs" className={`mt-3 ${OPTION3_CTA}`}>See what you may qualify for</Link>
							</div>
						) : null}
						{step === "contact" ? (
							<form
								className="mt-4 grid gap-3"
								onSubmit={(event) => {
									event.preventDefault();
									void submitContact();
								}}
							>
								<p className="text-sm leading-relaxed text-[#3e5166]">
									{tab === "sell" ? "Where should we text the free home value report?" : "How should we send your home list?"}
								</p>
								{tab === "buy" ? (
									<div className="grid grid-cols-2 gap-1.5" role="group" aria-label="How should we send your home list?">
										{(["text", "call"] as const).map((id) => (
											<button
												key={id}
												type="button"
												aria-pressed={delivery === id}
												onClick={() => {
													setDelivery(id);
													setError("");
												}}
												className={delivery === id ? "min-h-11 rounded-full bg-[#1d6fa5] px-2 text-sm font-bold text-white" : "min-h-11 rounded-full bg-[#f3f6fa] px-2 text-sm font-bold text-[#14233a]"}
											>
												{id === "text" ? "Text me" : "Call me"}
											</button>
										))}
									</div>
								) : null}
								<label className="text-sm font-bold">Name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" autoComplete="name" /></label>
								<label className="text-sm font-bold">Mobile<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" inputMode="tel" autoComplete="tel" /></label>
								<label className="text-sm font-bold">Email, optional<input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" type="email" inputMode="email" autoComplete="email" /></label>
								<label data-hf-consent="" className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
									<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
									<span>{TCPA}</span>
								</label>
								{error ? <p role="alert" className="text-sm">{error}</p> : null}
								<button disabled={saving} className={`${OPTION3_CTA} disabled:opacity-60`}>{saving ? "Sending…" : "Send"}</button>
								<button type="button" onClick={() => { setStep("search"); setError(""); }} className="min-h-11 text-sm font-bold text-[#1f6fa8]">Back</button>
							</form>
						) : null}
					</section>
				</Reveal>
				<div>
				<ContactTiles offer={smsOffer} onNavy className="mt-6 lg:mt-0" />
				<div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
					<OfferCard href="/buying" label="Homes for sale" icon={<KeyHomeIcon />} />
					<OfferCard
						href="/consultation?offer=seller"
						label="Home value"
						icon={<TrendIcon />}
						onClick={(event) => {
							event.currentTarget.href = consultationOfferHref("seller", window.location.search);
						}}
					/>
					<OfferCard href="/market-report" label="Market report" icon={<ChartIcon />} />
				</div>
				</div>
				</div>
				<Reveal className="mt-10 md:mt-16">
					<article className={`${OPTION3_CARD} p-6 md:p-8`}>
						<FlagWatermark />
						<span className="absolute inset-y-0 left-0 z-10 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<div className="relative z-10">
							<div className="flex items-start gap-3">
								<IconBadge tone="gold">
									<ShieldStarIcon />
								</IconBadge>
								<h2 className={`${homeDisplay.className} hf-section-title hf-on-navy`}>{HERO_SAVINGS_TITLE}</h2>
							</div>
							<p className="mt-4 max-w-3xl text-base leading-relaxed text-white">{HERO_SAVINGS_BODY}</p>
							<Link href="/find-programs" className={`mt-6 max-w-md ${OPTION3_CTA}`}>See if you qualify</Link>
							<p className="mt-4 max-w-3xl text-xs leading-snug text-[#cbd5e1]">{HERO_SAVINGS_FINE}</p>
						</div>
					</article>
				</Reveal>
				<Reveal className="mt-20 md:mt-24">
					<section className={`${OPTION3_CARD} p-6 md:p-8`}>
						<span className="absolute inset-x-0 top-0 h-1 bg-[#38bdf8]" aria-hidden="true" />
						<div className="flex items-start gap-3">
							<IconBadge>
								<PinIcon className="h-5 w-5" />
							</IconBadge>
							<h2 className={`${homeDisplay.className} hf-section-title hf-on-navy`}>Areas we serve</h2>
						</div>
						<div className="mt-6 flex flex-wrap gap-2">
							{QUALIFY_AREAS.map((city) => (
								<Link key={city.id} href={city.path} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2b4568] bg-[#1f3554] px-4 text-sm font-bold text-white">
									<PinIcon />
									{city.name}
								</Link>
							))}
						</div>
					</section>
				</Reveal>
				<Reveal className="mt-10 md:mt-16">
					<TeamSection founderCredentials={founderCredentials} notes={HOME_TEAM_NOTES} onNavy memberIds={HOME_TEAM} />
				</Reveal>
			</div>
		</>
	);
}

function OfferCard({
	href,
	label,
	icon,
	onClick,
}: {
	href: string;
	label: string;
	icon: ReactNode;
	onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
	return (
		<a
			href={href}
			onClick={onClick}
			className={`${OPTION3_CARD} flex min-h-[92px] items-center gap-3 px-4 py-3 text-white sm:min-h-[112px] sm:flex-col sm:justify-center sm:gap-2 sm:px-3 sm:text-center`}
		>
			<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8] sm:inset-x-0 sm:inset-y-auto sm:top-0 sm:h-1 sm:w-auto" aria-hidden="true" />
			<IconBadge>{icon}</IconBadge>
			<span className="text-[15px] font-bold leading-tight">{label}</span>
		</a>
	);
}
