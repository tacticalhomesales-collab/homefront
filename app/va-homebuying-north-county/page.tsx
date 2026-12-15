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
      <h2 className="text-base font-semibold">Can I use my VA loan to buy a home?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-[#3e5166]">
        Eligibility depends on your service history and the VA&apos;s requirements. A participating lender can verify your Certificate of Eligibility, credit, income and financing options. VA loans may allow no down payment for eligible buyers. A VA funding fee may apply, and some buyers are exempt. Closing costs and other requirements can still apply. VA loan eligibility and approval are determined by the VA and participating lenders.
      </p>
      <h2 className="mt-4 text-base font-semibold">What should I check before making an offer?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-[#3e5166]">
        Ask a preferred lender about VA financing. Evaluate the property&apos;s condition, any HOA or condominium approval requirements, and the effect of inspection and appraisal contingencies.
      </p>
      <h2 className="mt-4 text-base font-semibold">Can I use the benefit more than once?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-[#3e5166]">
        Many eligible buyers can use VA benefits more than once, subject to entitlement and lender requirements. The VA and a participating lender decide whether the benefit can be used again.
      </p>
      <h2 className="mt-4 text-base font-semibold">Talk with a veteran-led Realtor</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-[#3e5166]">
        We offer a no-obligation conversation about your homebuying timeline and your next steps. We do not issue loan approvals or guarantee eligibility.
      </p>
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
