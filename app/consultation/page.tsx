import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import LeadCapture from "@/components/site/LeadCapture";
import ComplianceFooter from "./ComplianceFooter";

const title = "Free real estate consultation | HomeFront Realty Group";
const description = "Request a free, no-obligation consultation with HomeFront's veteran-led team about buying or selling a home in North San Diego County.";

export const metadata: Metadata = {
  ...pageMeta({ title, description, path: "/consultation" }),
  robots: { index: false, follow: false },
};

export default async function ConsultationPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { offer: requested } = await searchParams;
  const offer = requested === "buyer" || requested === "seller" ? requested : "general";
  const copy = {
    buyer: ["Which homes should you see?", "Tell us the area you have in mind. A local agent will follow up about homes that fit. If the search is thin, we will say so."],
    seller: ["Get a local read on your home", "Tell us the property. A HomeFront agent will follow up about comparable sales nearby."],
    general: ["Buying or selling in North County or Southwest Riverside?", "Request a conversation with our local real estate team. A HomeFront agent will follow up."],
  }[offer];
  return (
    <main className="min-h-screen bg-[#0b0f14] px-5 pb-12 text-white">
      <ContactTrackingReady />
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between gap-4 border-b border-white/15 py-5">
          <span className="text-sm font-bold tracking-wide">HomeFront Realty Group</span>
          <Link href="/" className="rounded px-2 py-1 text-sm underline underline-offset-4">Home</Link>
        </header>
        <div className="grid gap-7 pt-6 md:grid-cols-2 md:gap-12 md:pt-12">
          <section>
            <Image src="/homefront-team-sharp.jpg" width={1000} height={700} sizes="(min-width: 768px) 420px, 100vw" alt="The three members of the HomeFront real estate team" priority className="mb-5 h-auto w-full rounded-xl" />
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">{copy[0]}</h1>
            <p className="mt-3 text-base leading-relaxed text-white/80">{copy[1]}</p>
          </section>
          <div>
            <LeadCapture source="consultation" smsOffer={offer} heading="Prefer a callback? Leave your info" />
          </div>
        </div>
        <AreasWeServe />
        <ComplianceFooter />
      </div>
    </main>
  );
}
