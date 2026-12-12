"use client";

import { useConsentChoice, writeConsent } from "@/lib/finder/storage";

export default function CookieBanner() {
  const consent = useConsentChoice();
  if (consent) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#121820] px-4 py-4 shadow-2xl">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <p className="text-sm leading-relaxed text-white/85">
          HomeFront uses a cookie on this device to remember program-finder answers after you accept. Reject leaves the site usable and stores nothing.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="min-h-12 rounded-xl border-2 border-white bg-white text-base font-bold text-[#0b0f14]"
            onClick={() => writeConsent("accept")}
          >
            Accept
          </button>
          <button
            type="button"
            className="min-h-12 rounded-xl border-2 border-white bg-transparent text-base font-bold text-white"
            onClick={() => writeConsent("reject")}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
