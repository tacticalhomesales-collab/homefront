import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Image from "next/image";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import { pageMeta } from "@/lib/pageMeta";
import BuyerTextLanding from "@/components/site/BuyerTextLanding";
import MarketingPage from "@/components/site/MarketingPage";
import NavyPageClass from "@/components/site/NavyPageClass";
import SellerTextLanding from "@/components/site/SellerTextLanding";
import { BUYER_META_DESCRIPTION, BUYER_PAGE_TITLE, buyerPageHeadline } from "@/lib/buyerLanding";
import { buyerVideoAssets } from "@/lib/buyerVideoReady";
import { pcsPageHeadline, PCS_META_DESCRIPTION, PCS_PAGE_TITLE } from "@/lib/pcsLanding";
import { HOME_VALUE_AB_COOKIE, resolveHomeValueAbVariant } from "@/lib/homeValueAb";
import { isSellerExpiredCampaign } from "@/lib/sellerExpired";
import { sellerPageHeadline, SELLER_META_DESCRIPTION, SELLER_PAGE_TITLE } from "@/lib/sellerLanding";
import { visitorLocationFromHeaders } from "@/lib/visitorLocation";
import PcsTextLanding from "@/components/site/PcsTextLanding";
import ConsultationActions from "./ConsultationActions";
import ConsultationForm from "./ConsultationForm";

const title = "Real estate consultation | HomeFront Realty Group";
const description = "Talk with HomeFront's veteran-led team about buying or selling a home in North San Diego County.";

function adMetadata(pageTitle: string, pageDescription: string, offer: string): Metadata {
  return {
    ...pageMeta({ title: pageTitle, description: pageDescription, path: `/consultation?offer=${offer}` }),
    robots: { index: false, follow: false },
  };
}

function generalCopy(offer: string | string[] | undefined): { heading: string; intro: string } {
  if (offer === "va") {
    return {
      heading: "Military and VA homebuying in North County",
      intro: "Tell us how we can help. A HomeFront agent will follow up about homes, timing, and next steps.",
    };
  }
  if (offer === "intro") {
    return {
      heading: "Talk with a local HomeFront agent",
      intro: "Buying or selling in North County? Tell us how we can help, and a HomeFront agent will follow up.",
    };
  }
  return {
    heading: "Buying or selling in North County?",
    intro: "Tell us how we can help, and a HomeFront agent will follow up.",
  };
}

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  if (params.offer === "buyer") return adMetadata(BUYER_PAGE_TITLE, BUYER_META_DESCRIPTION, "buyer");
  if (params.offer === "seller") return adMetadata(SELLER_PAGE_TITLE, SELLER_META_DESCRIPTION, "seller");
  if (params.offer === "pcs") return adMetadata(PCS_PAGE_TITLE, PCS_META_DESCRIPTION, "pcs");
  if (params.offer === "intro") return adMetadata(title, description, "intro");
  if (params.offer === "va") return adMetadata("Military and VA homebuying | HomeFront Realty Group", description, "va");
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
    const video = buyerVideoAssets();
    return (
      <>
        <ContactTrackingReady />
        <BuyerTextLanding
          headline={buyerPageHeadline(params.area, params.utm_term, params.kw)}
          videoReady={video.ready}
          videoSrc={video.src}
          videoPoster={video.poster}
          videoPosterWidth={video.posterWidth}
          videoPosterHeight={video.posterHeight}
        />
      </>
    );
  }
  if (offer === "seller") {
    const visitor = visitorLocationFromHeaders(await headers(), params);
    const variant = resolveHomeValueAbVariant({
      override: params.hf_hv_ab,
      cookie: (await cookies()).get(HOME_VALUE_AB_COOKIE)?.value,
    });
    return (
      <>
        <ContactTrackingReady />
        <SellerTextLanding
          headline={sellerPageHeadline(params.utm_term, params.kw)}
          visitor={visitor}
          variant={variant}
          expiredLayout={isSellerExpiredCampaign(params.utm_campaign)}
        />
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
  const copy = generalCopy(requested);
  return (
    <MarketingPage locked homeLink surface="navy">
      <NavyPageClass />
      <ContactTrackingReady />
      <main className="mx-auto max-w-6xl px-4 py-3 md:px-8 md:py-6">
        <div className="grid gap-4 md:grid-cols-2 md:items-start md:gap-12">
          <section className="order-1">
            <h1 className="text-[24px] font-bold leading-tight tracking-tight text-white md:text-4xl">{copy.heading}</h1>
            <p className="mt-1 text-[15px] leading-snug text-white/80 md:mt-2 md:text-base md:leading-relaxed">{copy.intro}</p>
            <div className="mt-2 md:mt-3">
              <ConsultationActions offer="general" />
            </div>
          </section>
          <div className="order-2 rounded-[18px] border border-white/10 bg-white p-3 text-[#14233a] shadow-[0_18px_50px_rgba(0,0,0,0.28)] md:order-2 md:p-4">
            <ConsultationForm offer="general" />
          </div>
          <Image src="/photos/team-four.jpg" width={1728} height={1296} sizes="(min-width: 768px) 420px, 100vw" alt="The four members of the HomeFront real estate team" className="order-3 h-auto w-full rounded-[18px] md:order-3" />
        </div>
        <AreasWeServe />
      </main>
    </MarketingPage>
  );
}
