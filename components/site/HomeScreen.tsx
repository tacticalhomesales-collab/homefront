"use client";

import Link from "next/link";
import { useState } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { buildApiUrl } from "@/lib/publicApp";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import TeamSection from "./TeamSection";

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
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	function switchTab(next: Tab) {
		setTab(next);
		setStep("search");
		setError("");
	}

	async function submitContact() {
		const digits = normalizeMobilePhone(phone);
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
		if (tab === "buy" && area.trim()) journey.area = area.trim();
		if (tab === "sell" && address.trim()) journey.property_address = address.trim();
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: digits,
					lead_email: email.trim() || undefined,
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
			<section className="relative h-[340px] md:h-[420px]">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img src="/photos/hero-d3.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[center_68%]" />
				<div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[rgba(14,28,51,0.38)] to-transparent" />
				<div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-transparent to-[rgba(8,12,20,0.84)] px-4 pb-20 pt-16 md:px-8">
					<div className="mx-auto max-w-6xl">
						<h1 className="max-w-xl text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-white md:text-5xl" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}>
							Find your next home
						</h1>
					</div>
				</div>
			</section>
			<div className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 md:px-8">
				<div className="grid items-start gap-6 md:grid-cols-[minmax(0,440px)_1fr]">
					<section className="rounded-[18px] bg-white p-4 text-[#14233a] shadow-[0_14px_32px_rgba(0,0,0,0.28)]">
						<div className="grid grid-cols-3 gap-1.5" role="tablist">
							{(["buy", "sell", "qualify"] as const).map((id) => (
								<button
									key={id}
									type="button"
									role="tab"
									aria-selected={tab === id}
									onClick={() => switchTab(id)}
									className={tab === id ? "min-h-10 rounded-full bg-[#1f6fa8] text-sm font-bold text-white" : "min-h-10 rounded-full bg-[#f3f6fa] text-sm font-bold text-[#14233a]"}
								>
									{id === "buy" ? "Buy" : id === "sell" ? "Sell" : "Qualify"}
								</button>
							))}
						</div>
						{step === "done" ? (
							<p role="status" className="mt-4 text-base leading-relaxed">Request received. A local agent will follow up.</p>
						) : null}
						{step === "search" && tab === "buy" ? (
							<form
								className="mt-4"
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
								<label className="block text-sm font-bold">
									City or area
									<input value={area} onChange={(event) => setArea(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" placeholder="City or neighborhood" />
								</label>
								<div className="mt-3 flex gap-2 overflow-x-auto pb-1">
									{QUALIFY_AREAS.map((city) => (
										<button key={city.id} type="button" aria-pressed={area === city.name} onClick={() => setArea(city.name)} className={area === city.name ? "shrink-0 rounded-full bg-[#1f6fa8] px-3 py-2 text-[13px] font-bold text-white" : "shrink-0 rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 py-2 text-[13px] font-bold"}>
											{city.name}
										</button>
									))}
								</div>
								{error ? <p role="alert" className="mt-2 text-sm">{error}</p> : null}
								<button className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">Send me homes</button>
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
								<label className="block text-sm font-bold">
									Property address
									<input value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" placeholder="Street, city" />
								</label>
								{error ? <p role="alert" className="mt-2 text-sm">{error}</p> : null}
								<button className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">What&apos;s my home worth</button>
							</form>
						) : null}
						{step === "search" && tab === "qualify" ? (
							<div className="mt-4">
								<p className="text-sm leading-relaxed text-[#3e5166]">A short set of questions, then programs and savings that may fit. An agent confirms the details.</p>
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
								<label className="text-sm font-bold">Name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" autoComplete="name" /></label>
								<label className="text-sm font-bold">Mobile<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" inputMode="tel" autoComplete="tel" /></label>
								<label className="text-sm font-bold">Email, optional<input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 font-normal" inputMode="email" autoComplete="email" /></label>
								<label className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
									<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
									<span>{TCPA}</span>
								</label>
								{error ? <p role="alert" className="text-sm">{error}</p> : null}
								<button disabled={saving} className="flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white disabled:opacity-60">{saving ? "Sending…" : "Send"}</button>
							</form>
						) : null}
					</section>
					<div className="hidden md:block">
						<p className="max-w-md text-lg leading-relaxed text-[#3e5166]">Veteran-led real estate in North San Diego County and Southwest Riverside County. Tell us the area. A local agent follows up.</p>
					</div>
				</div>
				<div className="mt-4 grid grid-cols-5 gap-1.5">
					<Tile href="/buying" label="Homes for sale" />
					<Tile href="/sell" label="Home value" />
					<Tile href="/market-report" label="Market report" />
					<a
						href={smsHref(SMS_DRAFTS.general)}
						onClick={(event) => {
							event.currentTarget.href = smsHref(SMS_DRAFTS.general, detectSmsPlatform());
							trackContactAction("sms");
						}}
						className="flex min-h-[68px] flex-col items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white text-center text-[11px] font-bold"
					>
						Text us
					</a>
					<a href="tel:+14424368161" onClick={() => trackContactAction("call")} className="flex min-h-[68px] flex-col items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white text-center text-[11px] font-bold">
						Call
					</a>
				</div>
				<article className="mt-6 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
					<h2 className="text-lg font-bold">{HERO_SAVINGS_TITLE}</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">{HERO_SAVINGS_BODY}</p>
					<Link href="/find-programs" className="mt-3 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">See if you qualify</Link>
					<p className="mt-3 text-xs leading-relaxed text-[#3e5166]">{HERO_SAVINGS_FINE}</p>
				</article>
				<section className="mt-8">
					<h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Areas we serve</h2>
					<div className="mt-3 flex flex-wrap gap-2">
						{QUALIFY_AREAS.map((city) => (
							<Link key={city.id} href={city.path} className="rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 py-2 text-[13px] font-bold">
								{city.name}
							</Link>
						))}
					</div>
				</section>
				<div className="mt-8">
					<TeamSection />
				</div>
			</div>
		</>
	);
}

function Tile({ href, label }: { href: string; label: string }) {
	return (
		<Link href={href} className="flex min-h-[68px] flex-col items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white px-2 text-center text-[11px] font-bold">
			{label}
		</Link>
	);
}
