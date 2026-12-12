import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import ConsultationActions from "@/app/consultation/ConsultationActions";
import AreasWeServe from "@/components/AreasWeServe";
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
    <main className="pb-6 text-white" style={{ maxWidth: 760, margin: "0 auto", padding: "1.25rem 1.25rem 1.5rem", fontFamily: "system-ui", lineHeight: 1.45 }}>
      <ContactTrackingReady />
      <h1 className="text-[1.65rem] font-bold leading-tight">Fallbrook Realtor: Buy or Sell a Home in Fallbrook</h1>
      <p className="mt-2 text-[15px] leading-snug text-white/85">
        HomeFront’s veteran-led team works with Fallbrook buyers and sellers, from in-town homes to larger lots toward De Luz and Bonsall.
      </p>
      <div className="my-4">
        <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/fallbrook" initialNeighborhood={initialNeighborhood} />
        <ConsultationActions offer="general" />
      </div>
      <h2 className="text-base font-semibold">Buying and selling</h2>
      <ul className="mt-1.5 grid gap-1 text-[15px] leading-snug text-white/85">
        <li><span className="font-semibold text-white">Selling.</span> A local price, which repairs are worth doing, and a listing plan.</li>
        <li><span className="font-semibold text-white">Buying.</span> Compare location, condition, and offer terms before you write.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <AreasWeServe />
      <ComplianceFooter />
    </main>
  );
}
