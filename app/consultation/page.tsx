import type { Metadata } from "next";
import Image from "next/image";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import BuyerTextLanding from "@/components/site/BuyerTextLanding";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";
import SellerTextLanding from "@/components/site/SellerTextLanding";
import { BUYER_META_DESCRIPTION, BUYER_PAGE_TITLE, buyerInitialAreas, buyerPageHeadline } from "@/lib/buyerLanding";
import { pcsPageHeadline, PCS_META_DESCRIPTION, PCS_PAGE_TITLE } from "@/lib/pcsLanding";
import { sellerPageHeadline, SELLER_META_DESCRIPTION, SELLER_PAGE_TITLE } from "@/lib/sellerLanding";
import PcsTextLanding from "@/components/site/PcsTextLanding";
import ConsultationForm from "./ConsultationForm";

const title = "Free real estate consultation | HomeFront Realty Group";
const description = "Request a free, no-obligation consultation with HomeFront's veteran-led team about buying or selling a home in North San Diego County.";

function adMetadata(pageTitle: string, pageDescription: string, offer: string): Metadata {
  return {
    ...pageMeta({ title: pageTitle, description: pageDescription, path: `/consultation?offer=${offer}` }),
    robots: { index: false, follow: false },
  };
}

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  if (params.offer === "buyer") return adMetadata(BUYER_PAGE_TITLE, BUYER_META_DESCRIPTION, "buyer");
  if (params.offer === "seller") return adMetadata(SELLER_PAGE_TITLE, SELLER_META_DESCRIPTION, "seller");
  if (params.offer === "pcs") return adMetadata(PCS_PAGE_TITLE, PCS_META_DESCRIPTION, "pcs");
  return {
    ...pageMeta({ title, description, path: "/consultation" }),
    robots: { index: false, follow: false },
  };
}

export default async function ConsultationPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = params.offer;
  const offer = requested === "buyer" || requested === "seller" || requested === "pcs" ? requested : "general";
  if (offer === "buyer") {
    return (
      <>
        <ContactTrackingReady />
        <BuyerTextLanding
          headline={buyerPageHeadline(params.area, params.utm_term, params.kw)}
          initialAreas={buyerInitialAreas(params.city, params.utm_content, params.area)}
        />
      </>
    );
  }
  if (offer === "seller") {
    return (
      <>
        <ContactTrackingReady />
        <SellerTextLanding headline={sellerPageHeadline(params.utm_term, params.kw)} />
      </>
    );
  }
  if (offer === "pcs") {
    return (
      <>
        <ContactTrackingReady />
        <PcsTextLanding headline={pcsPageHeadline(params.utm_term, params.kw)} />
      </>
    );
  }
  return (
    <MarketingPage locked homeLink>
      <ContactTrackingReady />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="grid gap-7 md:grid-cols-2 md:gap-12">
          <section>
            <Image src="/photos/team-four.jpg" width={1728} height={1296} sizes="(min-width: 768px) 420px, 100vw" alt="The four members of the HomeFront real estate team" priority className="mb-5 h-auto w-full rounded-[18px]" />
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1f6fa8] md:text-4xl">Buying or selling in North County?</h1>
            <p className="mt-3 text-base leading-relaxed text-[#3e5166]">Request a free consultation with our local real estate team. Tell us how we can help, and a HomeFront agent will follow up.</p>
          </section>
          <div>
            <ContactTiles offer="general" />
            <div className="mt-5 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
              <ConsultationForm offer="general" />
            </div>
          </div>
        </div>
        <AreasWeServe tone="light" />
      </main>
    </MarketingPage>
  );
}
