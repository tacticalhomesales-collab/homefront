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
    <CityPageFrame
      headline="Fallbrook Realtor: Buy or Sell a Home in Fallbrook"
      lede="HomeFront’s veteran-led team works with Fallbrook buyers and sellers, from in-town homes to larger lots toward De Luz and Bonsall."
    >
      <ContactTrackingReady />
      <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/fallbrook" initialNeighborhood={initialNeighborhood} smsOffer="general" />
      <h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Buying and selling</h2>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#3e5166]">
        <li><span className="font-semibold text-[#14233a]">Selling.</span> A local price, which repairs are worth doing, and a listing plan.</li>
        <li><span className="font-semibold text-[#14233a]">Buying.</span> Compare location, condition, and offer terms before you write.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <CityGuide slug="fallbrook" />
      <AreasWeServe tone="light" />
      <ComplianceFooter tone="light" />
    </CityPageFrame>
  );
}
