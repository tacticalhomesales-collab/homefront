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

const title = "Oceanside Realtor & Real Estate Agent | HomeFront";
const description = "HomeFront's veteran-led real estate team helps buyers and sellers in Oceanside, CA, including military households planning a move near Camp Pendleton.";

export const metadata: Metadata = pageMeta({
  title,
  description,
  path: "/real-estate/oceanside",
});

export default async function OceansidePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialNeighborhood = neighborhoodFromSearchParams(params);
  return (
    <CityPageFrame>
      <ContactTrackingReady />
      <h1 className="text-[1.75rem] font-semibold leading-[1.15] tracking-tight md:text-4xl">Oceanside Realtor: Buy or Sell in Oceanside, CA</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#57534e]">
        HomeFront helps Oceanside buyers, sellers, and households moving for Camp Pendleton, whether the commute is to the base or toward the coast.
      </p>
      <div className="mt-6">
        <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/oceanside" initialNeighborhood={initialNeighborhood} smsOffer="general" />
        <div className="mt-4 hidden md:block">
          <ConsultationActions offer="general" tone="light" hideNote />
        </div>
        <p id="sms-draft-note" className="mt-3 text-center text-[13px] leading-snug text-[#78716c]">
          Opens your Messages app with a draft you can edit.
        </p>
      </div>
      <h2 className="mt-8 text-base font-semibold">Buying and selling</h2>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#57534e]">
        <li><span className="font-semibold text-[#1c1917]">Selling.</span> Comparable sales, repair choices, and a practical listing timeline.</li>
        <li><span className="font-semibold text-[#1c1917]">Buying.</span> Neighborhood, base commute, HOA costs, and offer terms.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <AreasWeServe tone="light" />
      <ComplianceFooter tone="light" />
    </CityPageFrame>
  );
}
