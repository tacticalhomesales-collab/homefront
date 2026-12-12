"use client";

import { trackContactAction } from "@/lib/contactTracking";
import { SMS_DRAFTS, smsHref } from "@/lib/smsLink";

export default function TextCallActions({ draft = SMS_DRAFTS.general }: { draft?: string }) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <a
        href={smsHref(draft)}
        onClick={() => trackContactAction("sms")}
        className="block w-full rounded-2xl bg-[#ff385c] py-3 text-center text-sm font-extrabold text-white"
      >
        Text 442-436-8161
      </a>
      <a
        href="tel:+14424368161"
        onClick={() => trackContactAction("call")}
        className="block w-full rounded-2xl border border-white/15 bg-white/5 py-3 text-center text-sm font-bold text-white"
      >
        Call 442-436-8161
      </a>
    </div>
  );
}
