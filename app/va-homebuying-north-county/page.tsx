import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import TrustStrip from "@/components/site/TrustStrip";
import MarketingPage from "@/components/site/MarketingPage";
import { pageMeta } from "@/lib/pageMeta";

const title = "VA Homebuying in North County San Diego | HomeFront";
const description = "Explore using a VA home loan to buy in Fallbrook, Oceanside or near Camp Pendleton. Veteran-led HomeFront Realtors help you navigate the homebuying process.";

export const metadata: Metadata = pageMeta({ title, description, path: "/va-homebuying-north-county" });

export default function VAPage() {
  return (
    <MarketingPage>
      <ContactTrackingReady />
      <main className="mx-auto max-w-3xl px-4 py-8 text-[#14233a] md:px-8">
      <h1 className="text-[1.65rem] font-bold leading-tight text-[#1f6fa8]">Buying a Home with a VA Loan in North County San Diego</h1>
      <p className="mt-2 text-[15px] leading-snug text-[#3e5166]">
        Thinking about using your VA loan benefit to buy near Camp Pendleton, Fallbrook or Oceanside? Kienan Wubs is the real estate agent with HomeFront Realty Group, a veteran-led team that helps you find the home and handle the purchase.
      </p>
      <p className="mt-3 text-[15px] font-semibold leading-snug">
        HomeFront Realty Group helps you find and buy the home. VA financing is provided by a preferred lender, not by HomeFront or Kienan Wubs.
      </p>
      <ContactTiles offer="general" />
      <TrustStrip />
      <div className="mt-4 divide-y divide-[rgba(20,35,58,0.14)] border-y border-[rgba(20,35,58,0.14)]">
        <details className="py-3">
          <summary className="cursor-pointer text-base font-bold">Can I use a VA loan to buy?</summary>
          <p className="mt-2 text-[15px] leading-snug text-[#3e5166]">Eligibility depends on service and VA rules. A lender checks the Certificate of Eligibility, credit, and income. A funding fee may apply, and some buyers are exempt.</p>
        </details>
        <details className="py-3">
          <summary className="cursor-pointer text-base font-bold">What should I check before an offer?</summary>
          <p className="mt-2 text-[15px] leading-snug text-[#3e5166]">Ask a preferred lender about VA financing. Look at condition, any HOA rules, and inspection and appraisal terms.</p>
        </details>
        <details className="py-3">
          <summary className="cursor-pointer text-base font-bold">Can the benefit be used again?</summary>
          <p className="mt-2 text-[15px] leading-snug text-[#3e5166]">Many eligible buyers can use it more than once. The VA and a lender decide, based on entitlement.</p>
        </details>
      </div>
      <p className="mt-4 text-sm">
        <Link href="/va-assumable-loans" className="font-semibold underline underline-offset-2">VA assumable loans</Link>
      </p>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Ask HomeFront about VA homebuying</Link>
      </p>
      </main>
    </MarketingPage>
  );
}
