"use client";

import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/siteCopy";

const button = "flex min-h-16 items-center justify-center rounded-2xl px-4 text-lg font-bold";

export function BigTextButton() {
  const draft = SMS_DRAFTS.general;
  return (
    <a
      href={smsHref(draft)}
      className={`${button} border border-white/30`}
      onClick={(event) => {
        event.currentTarget.href = smsHref(draft, detectSmsPlatform());
        trackContactAction("sms");
      }}
    >
      Text us
    </a>
  );
}

export function BigCallButton() {
  return (
    <a href={PHONE_TEL} className={`${button} bg-[#c32948]`} onClick={() => trackContactAction("call")}>
      Call {PHONE_DISPLAY}
    </a>
  );
}
