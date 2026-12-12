import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import ConsultationActions from "@/app/consultation/ConsultationActions";
import AreasWeServe from "@/components/AreasWeServe";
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
    <main className="pb-6 text-white" style={{ maxWidth: 760, margin: "0 auto", padding: "1.25rem 1.25rem 1.5rem", fontFamily: "system-ui", lineHeight: 1.45 }}>
      <ContactTrackingReady />
      <h1 className="text-[1.65rem] font-bold leading-tight">Oceanside Realtor: Buy or Sell in Oceanside, CA</h1>
      <p className="mt-2 text-[15px] leading-snug text-white/85">
        HomeFront helps Oceanside buyers, sellers, and households moving for Camp Pendleton, whether the commute is to the base or toward the coast.
      </p>
      <div className="my-4">
        <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/oceanside" initialNeighborhood={initialNeighborhood} />
        <ConsultationActions offer="general" />
      </div>
      <h2 className="text-base font-semibold">Buying and selling</h2>
      <ul className="mt-1.5 grid gap-1 text-[15px] leading-snug text-white/85">
        <li><span className="font-semibold text-white">Selling.</span> Comparable sales, repair choices, and a practical listing timeline.</li>
        <li><span className="font-semibold text-white">Buying.</span> Neighborhood, base commute, HOA costs, and offer terms.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <AreasWeServe />
      <ComplianceFooter />
    </main>
  );
}
