import type { Metadata } from "next";
import Link from "next/link";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Buy a home | HomeFront Realty Group",
  description: "Buy a home in North San Diego County or Southwest Riverside County with a veteran-led team. See incentives and programs you may qualify for.",
  path: "/buying",
});

export default function BuyingPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 text-white md:grid-cols-2">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight">Buy a home</h1>
        <p className="mt-3 text-base leading-relaxed text-white/80">
          Incentives, credits, and a clear next step. HomeFront helps you look in Fallbrook, Oceanside, Vista, Bonsall, Escondido, Temecula, and Murrieta.
        </p>
        <ul className="mt-4 grid gap-2 text-sm">
          <li><Link className="underline underline-offset-2" href="/incentives">Home buyer incentives</Link></li>
          <li><Link className="underline underline-offset-2" href="/find-programs">Find programs you may qualify for</Link></li>
          <li><Link className="underline underline-offset-2" href="/military-va">Military & VA</Link></li>
          <li><Link className="underline underline-offset-2" href="/areas">Areas we serve</Link></li>
        </ul>
        <p className="mt-4 text-sm text-white/70">Mortgage services, coming in 2027. Until then, financing is through a preferred lender.</p>
      </section>
      <LeadCapture source="buying" smsOffer="buyer" heading="Tell us the area you have in mind" />
    </main>
  );
}
