"use client";

import { track } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/react";
import Image from "next/image";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { IntentBanner } from "@/components/IntentVisuals";
import { trackContactAction } from "@/lib/contactTracking";
import { type ContactQuery } from "@/lib/contactQuery";
import { detectSmsPlatform, smsHref, smsOfferFromParams, SMS_DRAFTS } from "@/lib/smsLink";

type TapAction = "call" | "text";
type ContactIntent = "buyer" | "seller" | "generic";

function trackTap(action: TapAction, intent: ContactIntent) {
  // Button taps indicate intent, not completed phone calls or delivered texts.
  // Attribute Google Ads taps separately from ChatGPT referrals.
  const query = new URLSearchParams(window.location.search);
  const source =
    query.get("utm_source") === "google" || ["gclid", "gbraid", "wbraid", "gad_campaignid"].some(key => query.has(key))
      ? "google_ads"
      : query.get("source") === "chatgpt"
        ? "chatgpt"
        : "direct";
  const campaign = query.get("utm_campaign") || "north_county";
  const eventName = `${source}_${action}_tap`;
  try {
    track(eventName, { source, campaign, intent });
  } catch {
    // Calling or texting must never be blocked by analytics.
  }
  trackContactAction(action === "text" ? "sms" : "call");
}

const contactCopy = {
  generic: { heading: "Talk to a Local Realtor", intro: "Buying or selling? Connect with HomeFront’s veteran-led real estate team. Free consultation.", call: "Talk to an Agent Now", text: "Message an Agent Now", detail: "Local guidance on buying, selling and pricing." },
  buyer: { heading: "Talk to a Local Buyer’s Agent", intro: "Find your next home. Get local guidance on home tours, offers and inspections.", call: "Talk to a Buyer’s Agent", text: "Message a Buyer’s Agent", detail: "Free consultation for first-time buyers, military families and experienced homebuyers." },
  seller: { heading: "What's My Home Worth?", intro: "Thinking of selling? Request a free, personalized pricing review from a local listing agent.", call: "Talk to a Listing Agent", text: "Text for a Home Valuation", detail: "Discuss comparable sales, your home’s condition, pricing and timing with a real Realtor—not an automated calculator." },
};

const formKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid", "gad_source", "gad_campaignid", "ref"] as const;

export default function AdContactView({
  query,
  fixedIntent,
  priorityImage = false,
  showServiceAreas = false,
}: {
  query: ContactQuery;
  fixedIntent?: ContactIntent;
  priorityImage?: boolean;
  showServiceAreas?: boolean;
}) {
  const requested = query.intent || query.utm_content;
  const offerVariant = query.offer === "buyer" || query.offer === "seller" ? query.offer : undefined;
  const intent: ContactIntent = fixedIntent ?? (requested === "seller" || requested === "home_valuation" ? "seller" : requested === "buyer" ? "buyer" : offerVariant ?? "generic");
  const message = contactCopy[intent];
  const formParams = new URLSearchParams();
  for (const key of formKeys) {
    const value = query[key];
    if (value) formParams.set(key, value);
  }
  formParams.set("intent", intent);
  const draft = SMS_DRAFTS[smsOfferFromParams(query.offer, intent)];
  return (
    <main className="flex min-h-[100dvh] w-full flex-col items-center overflow-x-hidden bg-[#0b0f14] px-4 text-white">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[520px] flex-col">
        {query.mission ? (
          <div className="sticky top-0 left-0 z-50 -mb-2 w-full">
            <IntentBanner intent={query.mission} />
          </div>
        ) : null}
        <div className="flex w-full flex-1 flex-col">
          <ContactTrackingReady />
          <section className="mx-auto flex w-full max-w-[520px] flex-col items-center pb-7 pt-2 text-center">
            <div className="mb-2 flex w-full justify-between px-1 text-xs">
              <span className="font-extrabold tracking-wide text-white">HOMEFRONT REALTY GROUP</span>
              {/* Full page load, matching the previous realtor header link. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" aria-label="Back to HomeFront homepage" className="font-medium text-white/70 underline-offset-4 hover:underline">
                ← Home
              </a>
            </div>
            <h1 className="mt-3 text-[clamp(23px,6vw,30px)] font-extrabold leading-tight tracking-tight">
              {message.heading}
            </h1>
            <p className="mt-2 max-w-[420px] px-2 text-[13px] leading-snug text-white/80">
              {message.intro}
            </p>
            <div className="mt-4 grid w-full grid-cols-1 gap-2.5">
              <a href="tel:+14424368161" onClick={() => trackTap("call", intent)}
                className="flex min-h-[58px] items-center justify-center rounded-lg bg-[#ff385c] px-3 py-3 text-[17px] font-extrabold text-white shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {message.call}
              </a>
              <a href={smsHref(draft)} onClick={(event) => {
                event.currentTarget.href = smsHref(draft, detectSmsPlatform());
                trackTap("text", intent);
              }}
                className="flex min-h-[58px] items-center justify-center rounded-lg border border-white/30 bg-white/10 px-3 py-3 text-[17px] font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {message.text}
              </a>
            </div>
            <a href="tel:+14424368161" onClick={() => trackTap("call", intent)} className="mt-3 text-sm font-semibold text-white/90 underline underline-offset-4">(442) 436-8161</a>
            <Link href={`/contact?${formParams.toString()}`} className="mt-3 text-sm font-semibold text-white/90 underline underline-offset-4">Prefer a callback? Request a free consultation</Link>
            <div className="relative mt-5 h-[188px] w-full overflow-hidden rounded-lg border border-white/15 bg-white/10 sm:h-[230px]">
              <Image
                src="/homefront-team-sharp.jpg"
                alt="HomeFront's veteran-led real estate team"
                fill
                priority={priorityImage}
                sizes="(max-width: 520px) 100vw, 520px"
                className="object-cover object-center"
              />
            </div>
            <p className="mt-3 text-sm text-white/80">{message.detail}</p>
            <p className="mt-3 text-[11px] text-white/70">Fallbrook · Oceanside · Bonsall · Vista · San Marcos</p>
            <p className="mt-3 max-w-[450px] text-[10px] leading-relaxed text-white/40">
              Free, no-obligation consultation. VA loan eligibility and approval are determined by the VA and participating lenders.
            </p>
            {showServiceAreas ? <AreasWeServe /> : null}
            <ComplianceFooter />
          </section>
          <Analytics />
        </div>
      </div>
    </main>
  );
}
