"use client";

import { detectSmsPlatform, smsHref, SMS_DRAFTS, type SmsOffer } from "@/lib/smsLink";
import { trackContactAction } from "@/lib/contactTracking";

function TextIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 18.5 3.8 21V6.4A2.4 2.4 0 0 1 6.2 4h11.6A2.4 2.4 0 0 1 20.2 6.4v8.2a2.4 2.4 0 0 1-2.4 2.4H7Z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 4.8h2.2l1.2 2.9-1.6 1.1a12 12 0 0 0 5.4 5.4l1.1-1.6 2.9 1.2V16c0 .8-.6 1.5-1.4 1.6A15.2 15.2 0 0 1 6.4 6.2c.1-.8.8-1.4 1.6-1.4Z" />
    </svg>
  );
}

export default function ConsultationActions({ offer, tone = "dark", hideNote = false }: { offer: SmsOffer; tone?: "dark" | "light"; hideNote?: boolean }) {
  const draft = SMS_DRAFTS[offer];
  const light = tone === "light";
  const textClass = light
    ? "flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#d6d3d1] bg-white px-4 py-3 text-base font-semibold text-[#1c1917] hover:bg-[#fafaf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c1917]"
    : "flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-[#c32948] px-4 py-4 text-lg font-bold text-white hover:bg-[#ac233e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  const callClass = light
    ? "mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#d6d3d1] bg-white px-4 py-3 text-base font-semibold text-[#1c1917] hover:bg-[#fafaf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c1917]"
    : "mt-3 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl border border-white/35 px-4 py-4 text-base font-semibold text-white hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  return (
    <div>
      <a
        href={smsHref(draft)}
        aria-describedby="sms-draft-note"
        onClick={(event) => {
          event.currentTarget.href = smsHref(draft, detectSmsPlatform());
          trackContactAction("sms");
        }}
        className={textClass}
      >
        <TextIcon />
        Text us
      </a>
      {hideNote ? null : (
        <p id="sms-draft-note" className={light ? "mt-2 text-center text-[13px] leading-snug text-[#78716c]" : "mt-2 text-center text-[13px] leading-snug text-white/70"}>
          Opens your Messages app with a draft you can edit.
        </p>
      )}
      <a
        href="tel:+14424368161"
        onClick={() => trackContactAction("call")}
        className={callClass}
      >
        <PhoneIcon />
        Call (442) 436-8161
      </a>
    </div>
  );
}
