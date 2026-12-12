import type { MetadataRoute } from "next";
const root = "https://www.thehomefront.ai";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/about",
    "/real-estate/fallbrook",
    "/real-estate/oceanside",
    "/real-estate/temecula",
    // /consultation stays noindex and out of the sitemap.
    "/va-homebuying-north-county",
    "/find-programs",
    "/incentives",
    "/incentives/va",
    "/incentives/calvet",
    "/incentives/first-time-buyer",
    "/incentives/down-payment-assistance",
    "/incentives/seller-credits",
    "/military-va",
    "/areas",
    "/real-estate/vista",
    "/real-estate/bonsall",
    "/real-estate/murrieta",
    "/real-estate/escondido",
    "/contractor-eyes",
    "/links",
    "/buying",
    "/sell",
    "/renting",
    "/manage-rental",
    "/do-not-sell",
  ].map(path => ({ url: root + path, changeFrequency: "monthly" as const, priority: path ? 0.8 : 1 }));
}
