import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import CityGuide from "@/components/site/CityGuide";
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
    <CityPageFrame
      headline="Oceanside Realtor: Buy or Sell in Oceanside, CA"
      lede="HomeFront helps Oceanside buyers, sellers, and households moving for Camp Pendleton, whether the commute is to the base or toward the coast."
    >
      <ContactTrackingReady />
      <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/oceanside" initialNeighborhood={initialNeighborhood} smsOffer="general" />
      <h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Buying and selling</h2>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#3e5166]">
        <li><span className="font-semibold text-[#14233a]">Selling.</span> Comparable sales, repair choices, and a practical listing timeline.</li>
        <li><span className="font-semibold text-[#14233a]">Buying.</span> Neighborhood, base commute, HOA costs, and offer terms.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <CityGuide slug="oceanside" />
      <AreasWeServe tone="light" />
      <ComplianceFooter tone="light" />
    </CityPageFrame>
  );
}
