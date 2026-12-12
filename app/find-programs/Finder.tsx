"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AREAS } from "@/lib/areas";
import {
  FIRST_TIME,
  GOALS,
  SERVICE,
  TIMELINES,
  answersFromQuery,
  answersToQuery,
  labelFor,
  matchFinderPrograms,
  type FinderAnswers,
} from "@/lib/finder/programs";
import { useConsentChoice, useSavedFinderAnswers, rememberFinderAnswers } from "@/lib/finder/storage";

const empty: Partial<FinderAnswers> = {};

function ChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { id: T; label: string }[];
  value: T | undefined;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold">{legend}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const selected = value === option.id;
          return (
            <label
              key={option.id}
              className={[
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm font-semibold",
                selected ? "border-[#ff385c] bg-[#ff385c] text-white" : "border-white/15 bg-white/5",
              ].join(" ")}
            >
              <input
                type="radio"
                name={name}
                className="h-4 w-4"
                checked={selected}
                onChange={() => onChange(option.id)}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function Finder() {
  const search = useSearchParams().toString();
  const fromUrl = useMemo(() => answersFromQuery(search), [search]);
  const stored = useSavedFinderAnswers();
  const consent = useConsentChoice();
  const [draft, setDraft] = useState<Partial<FinderAnswers> | null>(null);
  const [copied, setCopied] = useState(false);
  const answers = draft ?? fromUrl ?? stored ?? empty;
  const welcome = draft == null && !fromUrl && consent === "accept" && stored != null;

  const complete = Boolean(answers.goal && answers.area && answers.timeline && answers.firstTime && answers.service);
  const full = complete ? (answers as FinderAnswers) : null;
  const shareKey = full ? answersToQuery(full) : "";
  const programs = useMemo(() => (shareKey ? matchFinderPrograms(answersFromQuery(shareKey) as FinderAnswers) : []), [shareKey]);

  useEffect(() => {
    if (!shareKey) return;
    const parsed = answersFromQuery(shareKey);
    if (!parsed) return;
    const next = `${window.location.pathname}?${shareKey}`;
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
    rememberFinderAnswers(parsed);
    const onConsent = () => rememberFinderAnswers(parsed);
    window.addEventListener("hf-consent", onConsent);
    return () => window.removeEventListener("hf-consent", onConsent);
  }, [shareKey]);

  async function share() {
    if (!full) return;
    const url = `${window.location.origin}/find-programs?${answersToQuery(full)}`;
    const text = `I found ${programs.length} ${programs.length === 1 ? "program" : "programs"}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text, text, url });
        return;
      }
    } catch {
      // Fall through to copy when share is cancelled or unavailable.
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-8 grid gap-8">
      {welcome ? (
        <p className="rounded-xl border border-amber-300/60 bg-amber-300/10 px-4 py-3 text-sm">
          Welcome back. These are the answers saved on this device.
        </p>
      ) : null}
      <ChoiceGroup legend="Are you looking to buy, sell, or both?" name="goal" options={GOALS} value={answers.goal} onChange={(goal) => setDraft({ ...answers, goal })} />
      <fieldset>
        <legend className="text-sm font-bold">Which area?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {AREAS.map((area) => {
            const selected = answers.area === area.slug;
            return (
              <label key={area.slug} className={["flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm font-semibold", selected ? "border-[#ff385c] bg-[#ff385c]" : "border-white/15 bg-white/5"].join(" ")}>
                <input type="radio" name="area" className="h-4 w-4" checked={selected} onChange={() => setDraft({ ...answers, area: area.slug })} />
                {area.name}
              </label>
            );
          })}
        </div>
      </fieldset>
      <ChoiceGroup legend="What is your timeline?" name="timeline" options={TIMELINES} value={answers.timeline} onChange={(timeline) => setDraft({ ...answers, timeline })} />
      <ChoiceGroup legend="Are you a first-time buyer?" name="first" options={FIRST_TIME} value={answers.firstTime} onChange={(firstTime) => setDraft({ ...answers, firstTime })} />
      <ChoiceGroup legend="Veteran, active duty, or neither?" name="service" options={SERVICE} value={answers.service} onChange={(service) => setDraft({ ...answers, service })} />

      <section aria-live="polite">
        {!full ? (
          <p className="text-sm text-white/70">Answer the questions. Results show on this page as soon as the last one is filled in.</p>
        ) : (
          <div className="grid gap-4">
            <div className="rounded-2xl border border-amber-300/70 bg-amber-300/10 p-5">
              <p className="text-3xl font-extrabold tracking-tight">I found {programs.length} {programs.length === 1 ? "program" : "programs"}</p>
              <p className="mt-2 text-sm text-white/80">
                {labelFor(GOALS, full.goal)} · {AREAS.find((area) => area.slug === full.area)?.name} · {labelFor(TIMELINES, full.timeline)}
              </p>
              <p className="mt-2 text-sm text-white/70">No name or phone number is included in this card or the link.</p>
              <button type="button" onClick={share} className="mt-4 min-h-12 rounded-xl bg-white px-4 font-bold text-[#0b0f14]">
                {copied ? "Link copied" : "Share this card"}
              </button>
            </div>
            {programs.length === 0 ? (
              <p className="rounded-xl border border-white/15 p-4 text-sm leading-relaxed">
                None of the programs in this list match these answers. That is not a denial. A preferred lender or the agency that runs a program can still review something we do not list.
              </p>
            ) : (
              programs.map((program) => (
                <article key={program.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{program.qualifier}</p>
                  <h2 className="mt-1 text-xl font-bold">{program.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">{program.summary}</p>
                  <p className="mt-3 text-xs text-white/60">Last verified {program.lastVerified}</p>
                  <p className="mt-3 flex flex-col gap-2 text-sm sm:flex-row sm:gap-4">
                    <a href={program.officialUrl} className="font-semibold underline underline-offset-2" target="_blank" rel="noreferrer">
                      {program.officialLabel}
                    </a>
                    <Link href={program.pagePath} className="font-semibold underline underline-offset-2">HomeFront explainer</Link>
                  </p>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
