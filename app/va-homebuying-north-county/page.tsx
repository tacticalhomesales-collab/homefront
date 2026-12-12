import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import LeadCapture from "@/components/site/LeadCapture";
import ContactTrackingReady from "@/components/ContactTrackingReady";

export const metadata: Metadata = {
  title: "VA Homebuying in North County San Diego | HomeFront",
  description: "Explore using a VA home loan to buy in Fallbrook, Oceanside or near Camp Pendleton. Veteran-led HomeFront Realtors help you navigate the homebuying process.",
  alternates: { canonical: "/va-homebuying-north-county" },
};

export default function VAPage() {
  return (
    <main className="pb-6 text-white" style={{ maxWidth: 760, margin: "0 auto", padding: "1.25rem 1.25rem 1.5rem", fontFamily: "system-ui", lineHeight: 1.45 }}>
      <ContactTrackingReady />
      <h1 className="text-[1.65rem] font-bold leading-tight">Buying a Home with a VA Loan in North County San Diego</h1>
      <p className="mt-2 text-[15px] leading-snug text-white/85">
        Thinking about using your VA loan benefit to buy near Camp Pendleton, Fallbrook or Oceanside? Kienan Wubs is the real estate agent with HomeFront Realty Group, a veteran-led team that helps you find the home and handle the purchase.
      </p>
      <p className="mt-3 text-[15px] font-semibold leading-snug">
        HomeFront Realty Group helps you find and buy the home. VA financing is provided by a preferred lender, not by HomeFront or Kienan Wubs.
      </p>
      <p className="mt-3 text-sm font-semibold">Mortgage services, coming in 2027.</p>
      <p className="mt-3 text-sm">
        <Link href="/military-va" className="font-semibold underline underline-offset-2">PCS to Camp Pendleton</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/incentives/va" className="font-semibold underline underline-offset-2">VA basics</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/find-programs" className="font-semibold underline underline-offset-2">Find programs you may qualify for</Link>
      </p>
      <div className="my-4">
        <LeadCapture source="va-homebuying" />
      </div>
      <h2 className="text-base font-semibold">Can I use my VA loan to buy a home?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-white/85">
        Eligibility depends on your service history and the VA&apos;s requirements. A participating lender can verify your Certificate of Eligibility, credit, and income. The VA publishes the rules. HomeFront does not decide who qualifies.
      </p>
      <h2 className="mt-4 text-base font-semibold">What should I check before making an offer?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-white/85">
        Ask a preferred lender about VA financing. Evaluate the property&apos;s condition, any HOA or condominium approval requirements, and the effect of inspection and appraisal contingencies.
      </p>
      <h2 className="mt-4 text-base font-semibold">Can I use the benefit more than once?</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-white/85">
        Many eligible buyers can use VA benefits more than once, subject to entitlement and lender requirements. The VA and a participating lender decide whether the benefit can be used again.
      </p>
      <h2 className="mt-4 text-base font-semibold">Talk with a veteran-led Realtor</h2>
      <p className="mt-1.5 text-[15px] leading-snug text-white/85">
        We offer a no-obligation conversation about your homebuying timeline and your next steps. We do not issue loan approvals or guarantee eligibility.
      </p>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Ask HomeFront about VA homebuying</Link>
      </p>
      <ComplianceFooter />
    </main>
  );
}
