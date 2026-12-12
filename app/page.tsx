import type { Metadata } from "next";
import { Suspense } from "react";
import AreasWeServe from "@/components/AreasWeServe";
import {
  CapturePartnerRef,
  HomeBadgeButton,
  HomeMissionBanner,
  HomeMissionButton,
  HomeMissionGroup,
  HomePushButton,
  HomeShareButton,
} from "./_components/homeLanding";

export const metadata: Metadata = {
  title: "North County San Diego Realtor | Veteran-Led HomeFront",
  openGraph: {
    title: "North County San Diego Realtor | Veteran-Led HomeFront",
    description: "Veteran-led real estate team in Fallbrook, Oceanside and North County. Buying, selling and VA homebuying guidance.",
    url: "https://www.thehomefront.ai",
    siteName: "HomeFront",
    images: [
      {
        url: "/homefront-badge.png",
        width: 1200,
        height: 630,
        alt: "HomeFront veteran-led North County San Diego real estate team",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "North County San Diego Realtor | Veteran-Led HomeFront",
    description: "Buy or sell in Fallbrook, Oceanside and North County San Diego with HomeFront. VA homebuying guidance and local expertise.",
    images: ["/homefront-badge.png"],
  },
};

export default function LandingPage() {
  return (
    <main className="w-full bg-[#0b0f14] flex flex-col items-center text-white px-4 overflow-x-hidden min-h-[100dvh]">
      <div className="w-full max-w-[520px] flex flex-col mx-auto relative min-h-[100dvh]">
        <Suspense fallback={null}>
          <HomeMissionBanner />
        </Suspense>
        <header className="pt-2 pb-2 flex flex-col items-center justify-center relative">
          <HomeBadgeButton>
            {/* Existing badge markup. next/image would change the size. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/homefront-badge.png?v=101"
              alt="HomeFront"
              draggable={false}
              className="select-none object-contain relative z-20"
              style={{
                width: "clamp(300px, 95vw, 520px)",
                height: "auto",
                display: "block",
              }}
            />
          </HomeBadgeButton>
          <p className="mt-1 text-[10px] text-white/60 text-center">
            Tap the badge to share HomeFront.
          </p>
        </header>
        <div className="flex flex-col w-full flex-1">
          <div className="w-full flex flex-col items-center pt-0 -mt-1">
            <h1
              className="block w-full text-center font-extrabold tracking-tight leading-tight text-white mb-1"
              style={{
                fontSize: "clamp(1.4rem,4vw,2.1rem)",
                letterSpacing: "-0.02em",
                fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
                textShadow: "0 2px 16px rgba(0,0,0,0.12)",
              }}
            >
              Your Home Plan Starts Here.
            </h1>
            <div className="mb-3 text-white/80 text-center" style={{ fontSize: "clamp(11px,3vw,13px)", lineHeight: 1.25 }}></div>
            <p className="mb-2 text-center text-white font-semibold" style={{ fontSize: "clamp(12px,3.2vw,14px)", lineHeight: 1.3 }}>
              Uncover <span className="text-amber-300">NATIONWIDE</span> incentives + next-steps plan in under a minute.
            </p>
            <HomeMissionGroup>
              <div className="w-full grid grid-cols-2 gap-3">
                <HomeMissionButton mission="buy" label="Buy a Home">
                  <span className="flex flex-col items-center text-center leading-tight">
                    <span className="font-extrabold tracking-tight">Buy a Home</span>
                    <span className="mt-0.5 text-[11px] font-medium text-white/80">Incentives + credits + next steps</span>
                  </span>
                </HomeMissionButton>
                <HomeMissionButton mission="sell" label="Sell a Home">
                  <span className="flex flex-col items-center text-center leading-tight">
                    <span className="font-extrabold tracking-tight">Sell a Home</span>
                    <span className="mt-0.5 text-[11px] font-medium text-white/80">Pricing + strategy + timeline</span>
                  </span>
                </HomeMissionButton>
                <HomeMissionButton mission="rent" label="Rent a Home">
                  <span className="flex flex-col items-center text-center leading-tight">
                    <span className="font-extrabold tracking-tight">Rent a Home</span>
                    <span className="mt-0.5 text-[11px] font-medium text-white/80">Relocation support + next steps</span>
                  </span>
                </HomeMissionButton>
                <HomeMissionButton mission="manage" label="Manage My Rental">
                  <span className="flex flex-col items-center text-center leading-tight">
                    <span className="font-extrabold tracking-tight">Manage My Rental</span>
                    <span className="mt-0.5 text-[11px] font-medium text-white/80">Vetted & local</span>
                  </span>
                </HomeMissionButton>
              </div>
            </HomeMissionGroup>
            <div className="w-full mt-1">
              <div className="rounded-xl border border-amber-300/80 bg-amber-300/5 px-3 py-0 shadow-[0_0_16px_rgba(251,191,36,0.3)]">
                <p className="text-[0.64rem] font-semibold tracking-wide text-amber-300 text-center mb-0 uppercase">
                  Share HomeFront
                </p>
                <div className="flex flex-row items-center justify-center gap-7 pt-0">
                  <div className="flex flex-col items-center justify-center text-center">
                    <HomeShareButton>
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sky-400 mx-auto"><path d="M12 19v-7"></path><path d="M5 12l7-7 7 7"></path><rect x="5" y="19" width="14" height="2" rx="1" fill="currentColor" className="opacity-20"></rect></svg>
                    </HomeShareButton>
                    <span className="text-xs text-white/70 mt-0" style={{ fontSize: "0.6rem", display: "block", textAlign: "center" }}>Share</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <HomePushButton
                      href="/partner/login?next=/partner"
                      ariaLabel="Partner Portal"
                      style={{ width: 50, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                      <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-amber-300 drop-shadow mx-auto"
                      >
                        <circle cx="12" cy="12" r="8" />
                        <path d="M12 7v10" />
                        <path d="M9.5 10.5C10 9.5 11 9 12 9s2 .5 2.5 1.5c.5 1-.2 2-1.5 2.5l-1 .3c-1.3.5-2 1.5-1.5 2.5.5 1 1.5 1.5 2.5 1.5s2-.5 2.5-1.5" />
                      </svg>
                    </HomePushButton>
                    <span className="text-xs text-amber-300 mt-0" style={{ fontSize: "0.64rem", display: "block", textAlign: "center" }}>Join</span>
                  </div>
                  <div className="flex flex-col items-center justify-center text-center">
                    <HomePushButton
                      href="/refer"
                      ariaLabel="Refer a Friend"
                      style={{ width: 44, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400 mx-auto"><circle cx="12" cy="7" r="4"></circle><path d="M6 21v-2a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v2"></path><path d="M19 8v6"></path><path d="M22 11h-6"></path></svg>
                    </HomePushButton>
                    <span className="text-xs text-white/70 mt-0" style={{ fontSize: "0.6rem", display: "block", textAlign: "center" }}>Refer a friend</span>
                  </div>
                </div>
              </div>
            </div>
            <AreasWeServe />
          </div>
        </div>
        <Suspense fallback={null}>
          <CapturePartnerRef />
        </Suspense>
      </div>
    </main>
  );
}
