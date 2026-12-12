"use client";

import { useState, type FormEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";
import { buildApiUrl } from "@/lib/publicApp";
import { PHONE_DISPLAY, PHONE_TEL, TCPA_DISCLOSURE } from "@/lib/siteCopy";

const field =
  "mt-1 w-full rounded-lg border border-white/25 bg-[#151b22] px-3 py-3 text-base text-white focus:outline-2 focus:outline-rose-400";

function isDemoClient() {
  return typeof document !== "undefined" && document.documentElement.dataset.hfDemo === "1";
}

export default function LeadCapture({
  source,
  smsOffer = "general",
  heading = "Text, call, or leave a note",
}: {
  source: string;
  smsOffer?: SmsOffer;
  heading?: string;
}) {
  const draft = SMS_DRAFTS[smsOffer];
  const [state, setState] = useState<"ready" | "saving" | "saved">("ready");
  const [demoSaved, setDemoSaved] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").replace(/\D/g, "");
    const note = String(form.get("note") || "").trim();
    const consented = form.get("tcpa") === "on";
    if (name.length < 2 || phone.length < 10 || phone.length > 15) {
      setError("Enter your name and a phone number including the area code.");
      return;
    }
    if (!consented) {
      setError("Check the box if you want a call or text back, or use the Text and Call buttons above.");
      return;
    }
    if (isDemoClient()) {
      setDemoSaved(true);
      setState("saved");
      setError("");
      return;
    }
    setState("saving");
    setError("");
    try {
      const response = await fetch(buildApiUrl("/api/lead"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_name: name,
          lead_phone: phone,
          journey: {
            source,
            intent: smsOffer,
            notes: note,
            consent_contact: "1",
          },
        }),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.ok !== true) throw new Error("save failed");
      trackContactAction("lead");
      setDemoSaved(false);
      setState("saved");
    } catch {
      setState("ready");
      setError(`We couldn't confirm your request. Please try again or call ${PHONE_DISPLAY}.`);
    }
  }

  return (
    <div>
      <a
        href={smsHref(draft)}
        onClick={(event) => {
          event.currentTarget.href = smsHref(draft, detectSmsPlatform());
          trackContactAction("sms");
        }}
        className="flex min-h-14 w-full items-center justify-center rounded-xl bg-[#c32948] px-4 text-lg font-bold text-white hover:bg-[#ac233e]"
      >
        Text us
      </a>
      <p className="mt-2 text-center text-[13px] text-white/70">Opens your Messages app with a draft you can edit.</p>
      <a
        href={PHONE_TEL}
        onClick={() => trackContactAction("call")}
        className="mt-3 flex min-h-14 w-full items-center justify-center rounded-xl border border-white/35 px-4 text-base font-semibold hover:bg-white/5"
      >
        Call {PHONE_DISPLAY}
      </a>

      {state === "saved" ? (
        <p role="status" className="mt-5 rounded-xl border border-white/20 p-5 text-sm leading-relaxed">
          {demoSaved
            ? "Request received in this preview. Nothing was sent, and nothing was written to the Leads table."
            : "Request received. A HomeFront agent will follow up at the number you provided."}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-6 grid gap-4 border-t border-white/15 pt-5 text-sm font-medium">
          <h2 className="text-base font-bold">{heading}</h2>
          <label>
            Your name
            <input className={field} name="name" autoComplete="name" required maxLength={100} />
          </label>
          <label>
            Phone number
            <input className={field} name="phone" type="tel" autoComplete="tel" required maxLength={24} />
          </label>
          <label>
            What should we know? <span className="font-normal text-white/60">(optional)</span>
            <textarea className={field} name="note" rows={3} maxLength={280} placeholder="Buying, selling, or a question." />
          </label>
          <label className="flex items-start gap-3 text-sm font-normal leading-snug">
            <input name="tcpa" type="checkbox" className="mt-1 h-5 w-5 shrink-0" />
            <span>{TCPA_DISCLOSURE}</span>
          </label>
          {error ? <p role="alert">{error}</p> : null}
          <button
            disabled={state === "saving"}
            className="min-h-12 rounded-lg bg-white px-5 py-3 text-base font-bold text-[#0b0f14] disabled:opacity-60"
          >
            {state === "saving" ? "Sending…" : "Request a callback"}
          </button>
        </form>
      )}
    </div>
  );
}
