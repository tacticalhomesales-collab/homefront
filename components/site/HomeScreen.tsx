"use client";

import Link from "next/link";
import { useState } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { isLeadEmail } from "@/lib/leadContact";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import type { SmsOffer } from "@/lib/smsLink";
import MortgageTeaser from "./MortgageTeaser";
import TeamSection from "./TeamSection";
import ContactTiles from "./ContactTiles";
import SuccessNext from "./SuccessNext";
import TrustStrip from "./TrustStrip";

const TCPA = "By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.";

type Tab = "buy" | "sell" | "qualify";

export default function HomeScreen() {
	const [tab, setTab] = useState<Tab>("buy");
	const [area, setArea] = useState("");
	const [address, setAddress] = useState("");
	const [step, setStep] = useState<"search" | "contact" | "done">("search");
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [delivery, setDelivery] = useState<"text" | "email">("text");
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	function switchTab(next: Tab) {
		setTab(next);
		setStep("search");
		setError("");
		setDelivery("text");
	}

	const smsOffer: SmsOffer = tab === "sell" ? "seller" : tab === "buy" ? "buyer" : "general";

	async function submitContact() {
		const emailDelivery = tab === "buy" && delivery === "email";
		const digits = normalizeMobilePhone(phone);
		const trimmedEmail = email.trim();
		if (name.trim().length < 2) {
			setError("Enter your name.");
			return;
		}
		if (emailDelivery) {
			if (!isLeadEmail(trimmedEmail)) {
				setError("Enter an email address.");
				return;
			}
			if (phone.trim() && !digits) {
				setError("Enter a mobile number including the area code.");
				return;
			}
		} else if (!digits) {
			setError("Enter a mobile number including the area code.");
			return;
		}
		const smsConsent = emailDelivery ? Boolean(digits && consent) : consent;
		setSaving(true);
		setError("");
		const journey: Record<string, string> = {
			...attributionFromSearch(window.location.search),
			source: tab === "sell" ? "home_sell" : "home_buy",
			lead_type: tab === "sell" ? "home value request" : "home list request",
			offer: tab === "sell" ? "seller" : "buyer",
			page_path: "/",
			consent_contact: smsConsent ? "1" : "0",
			contact_preference: emailDelivery ? "email" : "text",
		};
		if (tab === "buy" && area.trim()) journey.area = area.trim();
		if (tab === "sell" && address.trim()) journey.property_address = address.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: digits || "",
					lead_email: trimmedEmail || undefined,
					sms_consent: smsConsent,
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
			<div className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 md:-mt-12 md:px-8">
				<div className="grid grid-cols-3 gap-2">
					<Tile href="/buying" label="Homes for sale" />
					<Tile href="/sell" label="Home value" />
					<Tile href="/market-report" label="Market report" />
				</div>
				<div className="mt-3">
					<section className="max-w-[440px] rounded-[18px] bg-white p-3 text-[#14233a] shadow-[0_14px_32px_rgba(0,0,0,0.28)] md:p-4">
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
									className={tab === id ? "min-h-11 rounded-full bg-[#1f6fa8] px-2 text-sm font-bold text-white" : "min-h-11 rounded-full bg-[#f3f6fa] px-2 text-sm font-bold text-[#14233a]"}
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
										<button key={city.id} type="button" aria-pressed={area === city.name} onClick={() => setArea(city.name)} className={area === city.name ? "shrink-0 rounded-full bg-[#1f6fa8] px-3 py-2 text-[13px] font-bold text-white" : "shrink-0 rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 py-2 text-[13px] font-bold"}>
											{city.name}
										</button>
									))}
								</div>
								{error ? <p role="alert" className="mt-2 text-sm">{error}</p> : null}
								<button className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">Continue</button>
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
								<button className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">Continue</button>
							</form>
						) : null}
						{step === "search" && tab === "qualify" ? (
							<div className="mt-4">
								<p className="text-sm leading-relaxed text-[#3e5166]">A short set of questions, then programs and savings that may fit. An agent confirms the details.</p>
								<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">
									Moving on military orders? A local agent can walk through timing and areas for a PCS move. Financing, when you need it, is through a preferred lender.{" "}
									<Link href="/military-va" className="font-bold text-[#1f6fa8] underline">Military and VA notes</Link>
								</p>
								<Link href="/find-programs" className="mt-3 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">See what you may qualify for</Link>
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
										{(["text", "email"] as const).map((id) => (
											<button
												key={id}
												type="button"
												aria-pressed={delivery === id}
												onClick={() => {
													setDelivery(id);
													setError("");
												}}
												className={delivery === id ? "min-h-11 rounded-full bg-[#1f6fa8] px-2 text-sm font-bold text-white" : "min-h-11 rounded-full bg-[#f3f6fa] px-2 text-sm font-bold text-[#14233a]"}
											>
												{id === "text" ? "Text me" : "Email me"}
											</button>
										))}
									</div>
								) : null}
								<label className="text-sm font-bold">Name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" autoComplete="name" /></label>
								{tab === "buy" && delivery === "email" ? (
									<>
										<label className="text-sm font-bold">Email<input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" type="email" inputMode="email" autoComplete="email" /></label>
										<label className="text-sm font-bold">Mobile, optional<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" inputMode="tel" autoComplete="tel" /></label>
									</>
								) : (
									<>
										<label className="text-sm font-bold">Mobile<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" inputMode="tel" autoComplete="tel" /></label>
										<label className="text-sm font-bold">Email, optional<input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" type="email" inputMode="email" autoComplete="email" /></label>
									</>
								)}
								{tab === "buy" && delivery === "email" && !phone.trim() ? null : (
									<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
										<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
										<span>{TCPA}</span>
									</label>
								)}
								{error ? <p role="alert" className="text-sm">{error}</p> : null}
								<button disabled={saving} className="flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white disabled:opacity-60">{saving ? "Sending…" : "Send"}</button>
								<button type="button" onClick={() => { setStep("search"); setError(""); }} className="min-h-11 text-sm font-bold text-[#1f6fa8]">Back</button>
							</form>
						) : null}
					</section>
				</div>
				<ContactTiles offer={smsOffer} className="mt-3" />
				<TrustStrip />
				<article className="mt-6 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
					<h2 className="text-lg font-bold">{HERO_SAVINGS_TITLE}</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">{HERO_SAVINGS_BODY}</p>
					<Link href="/find-programs" className="mt-3 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">See if you qualify</Link>
					<p className="mt-3 text-xs leading-relaxed text-[#3e5166]">{HERO_SAVINGS_FINE}</p>
				</article>
				<section className="mt-8 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
					<h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#14233a]">Areas we serve</h2>
					<div className="mt-3 flex flex-wrap justify-center gap-2">
						{QUALIFY_AREAS.map((city) => (
							<Link key={city.id} href={city.path} className="inline-flex min-h-11 items-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-[13px] font-bold">
								{city.name}
							</Link>
						))}
					</div>
				</section>
				<div className="mt-8">
					<MortgageTeaser />
					<TeamSection />
				</div>
			</div>
		</>
	);
}

function Tile({ href, label }: { href: string; label: string }) {
	return (
		<Link href={href} className="flex min-h-11 items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white px-1.5 text-center text-[13px] font-bold leading-tight text-[#14233a]">
			{label}
		</Link>
	);
}
