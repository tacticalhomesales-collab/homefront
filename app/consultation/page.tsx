import type { Metadata } from "next";
import Image from "next/image";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import ShowingRequest from "@/components/ShowingRequest";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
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
    <MarketingPage locked>
      <ContactTrackingReady />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        {offer === "seller" ? (
          <div className="mb-6">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1f6fa8] md:text-4xl">{copy[0]}</h1>
            <p className="mt-3 text-base leading-relaxed text-[#3e5166]">{copy[1]}</p>
            <p className="mt-3 text-sm text-[#3e5166]">Your report is free. Some agents charge $100–$200 for a CMA.</p>
            <ContactTiles offer="seller" />
          </div>
        ) : null}
        <div className="grid gap-7 md:grid-cols-2 md:gap-12">
          <section>
            <Image src="/homefront-team-sharp.jpg" width={1000} height={700} sizes="(min-width: 768px) 420px, 100vw" alt="The three members of the HomeFront real estate team" priority className="mb-5 h-auto w-full rounded-[18px]" />
            {offer === "seller" ? null : (
              <>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1f6fa8] md:text-4xl">{copy[0]}</h1>
                <p className="mt-3 text-base leading-relaxed text-[#3e5166]">{copy[1]}</p>
              </>
            )}
          </section>
          <div>
            {offer === "seller" ? null : <ContactTiles offer={offer === "buyer" ? "buyer" : "general"} />}
            {offer === "buyer" && (
              <ShowingRequest key={initialNeighborhood} pagePath="/consultation" initialNeighborhood={initialNeighborhood} />
            )}
            <div className="mt-5 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
              <ConsultationForm offer={offer} />
            </div>
          </div>
        </div>
        <AreasWeServe tone="light" />
      </main>
    </MarketingPage>
  );
}
