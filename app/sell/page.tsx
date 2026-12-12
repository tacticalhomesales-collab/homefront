import type { Metadata } from "next";
import Link from "next/link";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Sell a home | HomeFront Realty Group",
  description: "Sell a home in North San Diego County or Southwest Riverside County. Pricing strategy and a listing timeline, without a number on this page.",
  path: "/sell",
});

export default function SellPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 text-white md:grid-cols-2">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight">Sell a home</h1>
        <p className="mt-3 text-base leading-relaxed text-white/80">
          Pricing, strategy, and a timeline. A HomeFront agent looks at comparable sales, which repairs are worth doing, and how you want the listing to run. This page does not publish a value.
        </p>
        <p className="mt-3 text-sm text-white/75">
          If a buyer asks for a seller credit, that is a contract term. Read the explainer before you answer an offer.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/incentives/seller-credits" className="underline underline-offset-2">Seller credits</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/contractor-eyes" className="underline underline-offset-2">Contractor Eyes</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/find-programs" className="underline underline-offset-2">Find programs you may qualify for</Link>
        </p>
      </section>
      <LeadCapture source="sell" smsOffer="seller" heading="Tell us which home" />
    </main>
  );
}
