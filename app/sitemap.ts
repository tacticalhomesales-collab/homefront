import type { MetadataRoute } from "next";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { ROSTER } from "@/lib/site/roster";

const root = "https://www.thehomefront.ai";

/** Indexable pages only. Noindex funnels, /consultation, /partner, /admin, and redirects stay out. */
const paths = [
  "",
  "/about",
  "/buying",
  "/sell",
  "/military-va",
  "/va-assumable-loans",
  "/areas",
  "/find-programs",
  "/market-report",
  "/team",
  ...ROSTER.map((member) => `/team/${member.id}`),
  ...QUALIFY_AREAS.map((area) => area.path),
  "/va-homebuying-north-county",
  "/contact/realtor",
  "/privacy-policy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: root + path,
    changeFrequency: "monthly" as const,
    priority: path ? 0.8 : 1,
  }));
}
