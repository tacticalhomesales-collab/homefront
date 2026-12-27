"use client";

import Link from "next/link";
import SuccessNext from "./SuccessNext";
import { useState } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { attributionFromSearch } from "@/lib/leadAttribution";
import { normalizeMobilePhone } from "@/lib/phone";
import { rememberLeadFormSubmit } from "@/lib/googleOneTapStorage";
import { buildApiUrl } from "@/lib/publicApp";
import { QUALIFY_AREAS, matchQualify, type FirstTime, type QualifyAnswers, type QualifyGoal, type ServiceStatus, type Timeline } from "@/lib/qualify/match";

const TCPA = "By tapping Send, you agree HomeFront Realty Group may call or text you at this number about your request. Msg & data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.";

const STEPS = ["Service", "First home", "Area", "Timeline", "Buy or sell"] as const;

export default function QualifyFinder() {
	const [step, setStep] = useState(0);
	const [service, setService] = useState<ServiceStatus | "">("");
	const [firstTime, setFirstTime] = useState<FirstTime | "">("");
	const [area, setArea] = useState<QualifyAnswers["area"] | "">("");
	const [timeline, setTimeline] = useState<Timeline | "">("");
	const [goal, setGoal] = useState<QualifyGoal | "">("");
	const [done, setDone] = useState(false);
	const [name, setName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [consent, setConsent] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [sent, setSent] = useState(false);

	const answers: QualifyAnswers | null =
		service && firstTime && area && timeline && goal
			? { service, firstTime, area, timeline, goal }
			: null;
	const cards = done && answers ? matchQualify(answers) : [];

	function pick<T extends string>(value: T, setter: (value: T) => void) {
		setter(value);
		setError("");
		if (step < STEPS.length - 1) setStep(step + 1);
		else setDone(true);
	}

	async function submit() {
		if (!answers) return;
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
		try {
			const response = await fetch(buildApiUrl("/api/lead"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					lead_name: name.trim(),
					lead_phone: digits,
					lead_email: email.trim() || undefined,
					sms_consent: consent,
					journey: {
						...attributionFromSearch(window.location.search),
						source: "qualify_finder",
						lead_type: "qualify finder",
						page_path: "/find-programs",
						service: answers.service,
						first_time: answers.firstTime,
						area: answers.area,
						timeline: answers.timeline,
						goal: answers.goal,
					},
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
		setSent(true);
		rememberLeadFormSubmit({ name: name.trim(), email: email.trim() });
		trackContactAction("lead");
	}

	return (
		<div className="rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
			{!done ? (
				<>
					<p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1f6fa8]">Question {step + 1} of {STEPS.length}</p>
					<h2 className="mt-2 text-2xl font-bold tracking-tight">{STEPS[step]}</h2>
					<div className="mt-4 flex flex-wrap gap-2">
						{step === 0 ? (
							<>
								<Choice label="Veteran" onClick={() => pick("veteran", setService)} />
								<Choice label="Active duty" onClick={() => pick("active", setService)} />
								<Choice label="Neither" onClick={() => pick("neither", setService)} />
							</>
						) : null}
						{step === 1 ? (
							<>
								<Choice label="Yes" onClick={() => pick("yes", setFirstTime)} />
								<Choice label="No" onClick={() => pick("no", setFirstTime)} />
								<Choice label="Not sure" onClick={() => pick("unsure", setFirstTime)} />
							</>
						) : null}
						{step === 2
							? QUALIFY_AREAS.map((city) => (
								<Choice key={city.id} label={city.name} onClick={() => pick(city.id, setArea)} />
							))
							: null}
						{step === 3 ? (
							<>
								<Choice label="Ready now" onClick={() => pick("now", setTimeline)} />
								<Choice label="1 to 3 months" onClick={() => pick("1-3", setTimeline)} />
								<Choice label="3 to 6 months" onClick={() => pick("3-6", setTimeline)} />
								<Choice label="Just exploring" onClick={() => pick("exploring", setTimeline)} />
							</>
						) : null}
						{step === 4 ? (
							<>
								<Choice label="Buy" onClick={() => pick("buy", setGoal)} />
								<Choice label="Sell" onClick={() => pick("sell", setGoal)} />
							</>
						) : null}
					</div>
					{step > 0 ? (
						<button type="button" className="mt-4 text-sm font-bold text-[#1f6fa8]" onClick={() => setStep(step - 1)}>
							Back
						</button>
					) : null}
				</>
			) : (
				<div>
					<h2 className="text-2xl font-bold tracking-tight">What may fit</h2>
					<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">You may qualify. An agent will confirm. These notes are educational.</p>
					<div className="mt-4 grid gap-3">
						{cards.map((card) => (
							<article key={card.id} className="rounded-2xl border border-[rgba(20,35,58,0.14)] p-4">
								<h3 className="text-lg font-bold">{card.title}</h3>
								<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">{card.body}</p>
								{card.href ? (
									<Link href={card.href} className="mt-3 inline-block text-sm font-bold text-[#1f6fa8] underline">
										{card.hrefLabel}
									</Link>
								) : null}
							</article>
						))}
					</div>
					{sent ? (
						<div className="mt-4">
							<SuccessNext message="Request received. A local agent will follow up." offer="general" />
						</div>
					) : (
						<form
							className="mt-6 grid gap-3"
							onSubmit={(event) => {
								event.preventDefault();
								void submit();
							}}
						>
							<h3 className="text-lg font-bold">Ask an agent to confirm</h3>
							<label className="text-sm font-bold">Name<input id="name" name="name" type="text" value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" autoComplete="name" /></label>
							<label className="text-sm font-bold">Mobile<input id="tel" name="tel" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" inputMode="tel" autoComplete="tel" /></label>
							<label className="text-sm font-bold">Email, optional<input id="email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-full bg-[#f3f6fa] px-4 py-3 text-base font-normal" inputMode="email" autoComplete="email" /></label>
							<label data-hf-consent="" className="flex items-start gap-3 text-xs font-normal leading-snug text-[#3e5166]">
								<input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
								<span>{TCPA}</span>
							</label>
							{error ? <p role="alert">{error}</p> : null}
							<button disabled={saving} className="flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] font-bold text-white disabled:opacity-60">{saving ? "Sending…" : "Send"}</button>
						</form>
					)}
				</div>
			)}
		</div>
	);
}

function Choice({ label, onClick }: { label: string; onClick: () => void }) {
	return (
		<button type="button" onClick={onClick} className="inline-flex min-h-11 items-center rounded-full bg-[#f3f6fa] px-4 text-sm font-bold text-[#14233a]">
			{label}
		</button>
	);
}
