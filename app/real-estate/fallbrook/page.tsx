import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import ConsultationActions from "@/app/consultation/ConsultationActions";
import AreasWeServe from "@/components/AreasWeServe";
import CityPageFrame from "@/components/CityPageFrame";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ShowingRequest from "@/components/ShowingRequest";
import { neighborhoodFromSearchParams } from "@/lib/neighborhoodLabel";
import { pageMeta } from "@/lib/pageMeta";

const title = "Fallbrook Realtor & Real Estate Agent | HomeFront";
const description = "Buying or preparing to sell a home in Fallbrook, CA? Work with HomeFront's veteran-led North County real estate team for local guidance and a no-obligation consultation.";

export const metadata: Metadata = pageMeta({
  title,
  description,
  path: "/real-estate/fallbrook",
});

export default async function FallbrookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialNeighborhood = neighborhoodFromSearchParams(params);
  return (
    <CityPageFrame>
      <ContactTrackingReady />
      <h1 className="text-[1.75rem] font-semibold leading-[1.15] tracking-tight md:text-4xl">Fallbrook Realtor: Buy or Sell a Home in Fallbrook</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#57534e]">
        HomeFront’s veteran-led team works with Fallbrook buyers and sellers, from in-town homes to larger lots toward De Luz and Bonsall.
      </p>
      <div className="mt-6">
        <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/fallbrook" initialNeighborhood={initialNeighborhood} smsOffer="general" />
        <div className="mt-4 hidden md:block">
          <ConsultationActions offer="general" tone="light" hideNote />
        </div>
        <p id="sms-draft-note" className="mt-3 text-center text-[13px] leading-snug text-[#78716c]">
          Opens your Messages app with a draft you can edit.
        </p>
      </div>
      <h2 className="mt-8 text-base font-semibold">Buying and selling</h2>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#57534e]">
        <li><span className="font-semibold text-[#1c1917]">Selling.</span> A local price, which repairs are worth doing, and a listing plan.</li>
        <li><span className="font-semibold text-[#1c1917]">Buying.</span> Compare location, condition, and offer terms before you write.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <AreasWeServe tone="light" />
      <ComplianceFooter tone="light" />
    </CityPageFrame>
  );
}
