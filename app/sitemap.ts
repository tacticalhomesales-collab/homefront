import type { MetadataRoute } from "next";
const root = "https://www.thehomefront.ai";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/about",
    "/buying",
    "/sell",
    "/military-va",
    "/areas",
    "/find-programs",
    "/market-report",
    "/real-estate/fallbrook",
    "/real-estate/oceanside",
    "/real-estate/temecula",
    "/real-estate/vista",
    "/real-estate/bonsall",
    "/real-estate/murrieta",
    "/real-estate/escondido",
    // /consultation stays noindex and out of the sitemap.
    "/va-homebuying-north-county",
  ].map(path => ({ url: root + path, changeFrequency: "monthly" as const, priority: path ? 0.8 : 1 }));
}
