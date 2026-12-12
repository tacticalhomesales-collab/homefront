"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import BrokerDisclosure from "@/components/BrokerDisclosure";
import TextCallActions from "@/components/TextCallActions";
import { ATTRIBUTION_KEYS, CONNECT_LINE } from "@/lib/compliance";
import { agentByCode } from "@/lib/people/team";
import { rememberAgentCode, rememberAttribution, trackReferralClick } from "@/lib/referrals/browser";
import { buildHomePlanUrl, buildPlayStoreUrl, normalizeProductType, normalizeRefCode } from "@/lib/referrals/model";

export default function PartnerLanding() {
  const params = useParams<{ code: string }>();
  const search = useSearchParams();
  const code = normalizeRefCode(typeof params.code === "string" ? params.code : "");
  const productType = normalizeProductType(search.get("product"));
  const teamAgent = agentByCode(code);
  const [partnerName, setPartnerName] = useState<string | null>(teamAgent?.name ?? null);

  useEffect(() => {
    rememberAttribution(search);
    if (!code) return;
    if (agentByCode(code)) {
      rememberAgentCode(code);
      return;
    }
    trackReferralClick(code, { productType, channel: "web", landingPath: `/p/${code}` });
    const url = new URL("/api/referrals/resolve", window.location.origin);
    url.searchParams.set("code", code);
    fetch(url.toString())
      .then((response) => response.json())
      .then((body: { valid?: boolean; displayName?: string | null }) => {
        if (body.valid && body.displayName) setPartnerName(body.displayName);
      })
      .catch(() => undefined);
  }, [code, productType, search]);

  const homePlan = useMemo(() => {
    if (!code) return "/";
    const url = new URL(buildHomePlanUrl(code, productType));
    for (const key of ATTRIBUTION_KEYS) {
      const value = search.get(key);
      if (value) url.searchParams.set(key, value);
    }
    return url.toString();
  }, [code, productType, search]);

  if (!code) {
    return (
      <main className="min-h-[100dvh] bg-[#0b0f14] text-white flex items-center justify-center px-6">
        <p className="text-center text-white/80">This partner link is not valid.</p>
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] bg-[#0b0f14] text-white px-5 py-10 flex justify-center">
      <div className="w-full max-w-md flex flex-col items-center text-center gap-4">
        <img src="/homefront-badge.png" alt="HomeFront" className="w-48 h-auto" />
        <p className="text-xs uppercase tracking-[0.18em] text-amber-200/80">Veteran-led real estate</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{teamAgent ? "HomeFront home search" : "You're invited to HomeFront"}</h1>
        <p className="text-white/75">
          {teamAgent
            ? `${teamAgent.name} shared the HomeFront home search app with you. `
            : partnerName
              ? `${partnerName} shared HomeFront with you. `
              : "A HomeFront partner shared this link with you. "}
          {CONNECT_LINE}
        </p>
        <TextCallActions />
        <a href={homePlan} className="text-sm font-semibold text-white/70 underline underline-offset-4">
          Continue on the web
        </a>
        <a href={buildPlayStoreUrl(code, productType)} className="text-sm font-semibold text-white/70 underline underline-offset-4">
          Get the Android app
        </a>
        <p className="text-xs text-white/40">{teamAgent ? `Agent code ${code}` : `Partner code ${code}`}</p>
        <BrokerDisclosure />
      </div>
    </main>
  );
}
