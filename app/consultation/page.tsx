import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import ComplianceFooter from "./ComplianceFooter";
import ConsultationActions from "./ConsultationActions";
import ShowingRequest from "@/components/ShowingRequest";
import { neighborhoodFromSearchParams } from "@/lib/neighborhoodLabel";
import ConsultationForm from "./ConsultationForm";

const title = "Free real estate consultation | HomeFront Realty Group";
const description = "Request a free, no-obligation consultation with HomeFront's veteran-led team about buying or selling a home in North San Diego County.";

export const metadata: Metadata = {
  ...pageMeta({ title, description, path: "/consultation" }),
  robots: { index: false, follow: false },
};

export default async function ConsultationPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = params.offer;
  const offer = requested === "buyer" || requested === "seller" ? requested : "general";
  const initialNeighborhood = neighborhoodFromSearchParams(params);
  const copy = {
    buyer: ["Which North County homes fit your budget?", "Tell us your area and price range. A local agent will text you up to three available homes and why each fits. If matches are scarce, we’ll let you know."],
    seller: ["Get a free report on your North County home’s value", "HomeFront will text you a comparative market analysis with recent nearby sales and an estimated selling range for your home."],
    general: ["Buying or selling in North County?", "Request a free consultation with our local real estate team. Tell us how we can help, and a HomeFront agent will follow up."],
  }[offer];
  return (
    <main className="min-h-screen bg-[#0b0f14] px-5 pb-12 text-white">
      <ContactTrackingReady />
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between gap-4 border-b border-white/15 py-5">
          <span className="text-sm font-bold tracking-wide">HomeFront Realty Group</span>
          <Link href="/" className="rounded px-2 py-1 text-sm underline underline-offset-4">Home</Link>
        </header>
        <div className="grid gap-7 pt-6 md:grid-cols-2 md:gap-12 md:pt-12">
          <section>
            <Image src="/homefront-team-sharp.jpg" width={1000} height={700} sizes="(min-width: 768px) 420px, 100vw" alt="The three members of the HomeFront real estate team" priority className="mb-5 h-auto w-full rounded-xl" />
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">{copy[0]}</h1>
            <p className="mt-3 text-base leading-relaxed text-white/80">{copy[1]}</p>
            {offer === "seller" && <p className="mt-3 text-sm text-white/75">Your report is free. Some agents charge $100–$200 for a CMA.</p>}
          </section>
          <div>
            {offer === "buyer" && (
              <ShowingRequest key={initialNeighborhood} pagePath="/consultation" initialNeighborhood={initialNeighborhood} />
            )}
            <ConsultationActions offer={offer} />
            <div className="mt-5 border-t border-white/15 pt-5">
              <ConsultationForm offer={offer} />
            </div>
          </div>
        </div>
        <AreasWeServe />
        <ComplianceFooter />
      </div>
    </main>
  );
}
