import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import CityGuide from "@/components/site/CityGuide";
import CityOffer from "@/components/site/CityOffer";
import AreasWeServe from "@/components/AreasWeServe";
import CityPageFrame from "@/components/CityPageFrame";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ShowingRequest from "@/components/ShowingRequest";
import { neighborhoodFromSearchParams } from "@/lib/neighborhoodLabel";
import { pageMeta } from "@/lib/pageMeta";

const title = "Temecula Real Estate Agent & Realtor | HomeFront";
const description =
  "Buying or selling a home in Temecula, CA? Work with HomeFront's veteran-led team for local guidance and a no-obligation consultation.";

export const metadata: Metadata = pageMeta({
  title,
  description,
  path: "/real-estate/temecula",
});

export default async function TemeculaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialNeighborhood = neighborhoodFromSearchParams(params);
  return (
    <CityPageFrame
      headline="Temecula Real Estate Agent for Buyers and Sellers"
      lede="HomeFront’s veteran-led team helps buyers and sellers with Temecula real estate. The city is wine country, with Old Town at its center and the commute running along I-15. A local agent can talk through buying or selling with you before you decide on a next step."
    >
      <ContactTrackingReady />
      <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/temecula" initialNeighborhood={initialNeighborhood} smsOffer="general" />
      <h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Buying and selling</h2>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#3e5166]">
        <li><span className="font-semibold text-[#14233a]">Selling.</span> Prepare the home, set a price, and plan the listing.</li>
        <li><span className="font-semibold text-[#14233a]">Buying.</span> Compare the home, the location, and the offer terms before you write.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <CityGuide slug="temecula" />
      <AreasWeServe tone="light" />
      <CityOffer city="Temecula" />
      <ComplianceFooter tone="light" />
    </CityPageFrame>
  );
}
