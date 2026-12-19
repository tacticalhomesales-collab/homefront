import type { MetadataRoute } from "next";
import { SITE_ORIGIN, indexableSitemapPaths } from "@/lib/siteSitemap";

export default function sitemap(): MetadataRoute.Sitemap {
	return indexableSitemapPaths().map((path) => ({
		url: SITE_ORIGIN + path,
		changeFrequency: "monthly" as const,
		priority: path ? 0.8 : 1,
	}));
}
