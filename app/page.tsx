import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AreasWeServe from "@/components/AreasWeServe";
import WelcomeBack from "@/components/site/WelcomeBack";
import { AREAS } from "@/lib/areas";
import {
  CapturePartnerRef,
  HomeBadgeButton,
  HomeMissionBanner,
  HomePushButton,
  HomeShareButton,
} from "./_components/homeLanding";

export const metadata: Metadata = {
  title: "North County San Diego Realtor | Veteran-Led HomeFront",
  openGraph: {
    title: "North County San Diego Realtor | Veteran-Led HomeFront",
    description: "Veteran-led real estate team in Fallbrook, Oceanside, Temecula, and nearby. Buying, selling, and VA homebuying guidance.",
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
    description: "Buy or sell in Fallbrook, Oceanside, Temecula, and nearby with HomeFront. VA homebuying guidance and local expertise.",
    images: ["/homefront-badge.png"],
  },
};

const actions = [
  { href: "/buying", title: "Buy a Home", sub: "Incentives + credits + next steps" },
  { href: "/sell", title: "Sell a Home", sub: "Pricing + strategy + timeline" },
  { href: "/renting", title: "Rent a Home", sub: "Relocation support + next steps" },
  { href: "/manage-rental", title: "Manage My Rental", sub: "Vetted & local" },
];

const placeholders = [
  "We wanted a straight answer about the well and the septic before we wrote an offer.",
  "The timeline was the hard part. Orders do not move just because escrow does.",
  "Nobody guessed a number at us. They walked the house and listed what to ask the inspector.",
];

export default function LandingPage() {
  return (
    <main className="w-full bg-[#0b0f14] text-white">
      <Suspense fallback={null}>
        <HomeMissionBanner />
      </Suspense>
      <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-4 pt-2">
        <HomeBadgeButton>
          {/* Existing badge markup. next/image would change the size. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/homefront-badge.png?v=101"
            alt="HomeFront"
            draggable={false}
            className="relative z-20 block h-auto w-[clamp(300px,95vw,520px)] select-none object-contain"
          />
        </HomeBadgeButton>
        <p className="mt-1 text-center text-[10px] text-white/60">Tap the badge to share HomeFront.</p>
        <h1
          className="mb-1 mt-2 block w-full text-center font-extrabold leading-tight tracking-tight text-white"
          style={{
            fontSize: "clamp(1.4rem,4vw,2.1rem)",
            letterSpacing: "-0.02em",
            fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
            textShadow: "0 2px 16px rgba(0,0,0,0.12)",
          }}
        >
          Your Home Plan Starts Here.
        </h1>
        <p className="mb-3 text-center text-sm font-semibold text-white">
          See programs you may qualify for, then choose a next step.
        </p>
        <div className="grid w-full grid-cols-2 gap-3">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex min-h-[62px] flex-col items-center justify-center rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-center text-white shadow-md hover:border-[#ff385c] hover:bg-[#ff385c]"
            >
              <span className="font-extrabold tracking-tight">{action.title}</span>
              <span className="mt-0.5 text-[11px] font-medium text-white/80">{action.sub}</span>
            </Link>
          ))}
        </div>
        <Link
          href="/find-programs"
          className="mt-3 flex min-h-14 w-full items-center justify-center rounded-xl border border-amber-300 bg-amber-300 px-4 text-center text-base font-extrabold text-[#0b0f14]"
        >
          Find programs you may qualify for
        </Link>
        <div className="mt-3 w-full rounded-xl border border-amber-300/80 bg-amber-300/5 px-3 py-2 shadow-[0_0_16px_rgba(251,191,36,0.3)]">
          <p className="mb-1 text-center text-[0.64rem] font-semibold uppercase tracking-wide text-amber-300">Share HomeFront</p>
          <div className="flex flex-row items-center justify-center gap-7">
            <div className="flex flex-col items-center text-center">
              <HomeShareButton>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-sky-400"><path d="M12 19v-7"></path><path d="M5 12l7-7 7 7"></path></svg>
              </HomeShareButton>
              <span className="text-[0.6rem] text-white/70">Share</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <HomePushButton href="/partner/login?next=/partner" ariaLabel="Partner Portal" style={{ width: 50, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-amber-300">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 7v10" />
                  <path d="M9.5 10.5C10 9.5 11 9 12 9s2 .5 2.5 1.5c.5 1-.2 2-1.5 2.5l-1 .3c-1.3.5-2 1.5-1.5 2.5.5 1 1.5 1.5 2.5 1.5s2-.5 2.5-1.5" />
                </svg>
              </HomePushButton>
              <span className="text-[0.64rem] text-amber-300">Join</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <HomePushButton href="/links#partner-code" ariaLabel="Partner code" style={{ width: 44, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-emerald-400"><circle cx="12" cy="7" r="4"></circle><path d="M6 21v-2a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v2"></path><path d="M19 8v6"></path><path d="M22 11h-6"></path></svg>
              </HomePushButton>
              <span className="text-[0.6rem] text-white/70">Partner code</span>
            </div>
          </div>
        </div>
      </section>

      <WelcomeBack />

      <section className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 md:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">The veteran story</p>
          <h2 className="mt-2 text-2xl font-extrabold">A Gunnery Sergeant who stayed local</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Kienan Wubs is a retired Marine Gunnery Sergeant, team lead of HomeFront Realty Group, and a California Realtor (DRE #02044387). The team is brokered by Stemmerman Realty Group. He has an MBA and a California general contractor license.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            The work is in North San Diego County and Southwest Riverside County: Fallbrook, Oceanside, Vista, Bonsall, Escondido, Temecula, and Murrieta, including households moving for Camp Pendleton.
          </p>
          <p className="mt-3 text-sm font-semibold">Mortgage services, coming in 2027.</p>
          <Link href="/about" className="mt-4 inline-block text-sm font-semibold underline underline-offset-2">About the team</Link>
        </article>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-amber-200">Social proof</h2>
          <div className="mt-3 grid gap-3">
            {placeholders.map((quote) => (
              <figure key={quote} className="rounded-2xl border border-dashed border-white/20 p-4">
                <figcaption className="text-xs font-semibold uppercase tracking-wide text-amber-200">Placeholder testimonial</figcaption>
                <blockquote className="mt-2 text-sm leading-relaxed text-white/85">“{quote}”</blockquote>
                <p className="mt-2 text-xs text-white/50">Placeholder · not a real client</p>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 pb-8">
        <h2 className="text-2xl font-extrabold">Areas we serve</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((area) => (
            <li key={area.slug}>
              <Link href={area.path} className="block h-full rounded-2xl border border-white/10 p-4 hover:border-white/30">
                <p className="text-xs text-white/50">{area.county}</p>
                <p className="text-lg font-bold">{area.name}</p>
                <p className="mt-1 text-sm text-white/70">{area.quirks[0]?.title}</p>
              </Link>
            </li>
          ))}
        </ul>
        <AreasWeServe />
      </section>
      <Suspense fallback={null}>
        <CapturePartnerRef />
      </Suspense>
    </main>
  );
}
