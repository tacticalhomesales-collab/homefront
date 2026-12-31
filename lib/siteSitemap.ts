import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { ROSTER } from "@/lib/site/roster";
import { blogSitemapPaths } from "@/lib/blogPosts";
import { neighborNewsSitemapPaths, type NeighborNewsEntry } from "@/lib/neighborNews";
import type { BlogPost } from "@/lib/blogPosts";
import { BLOG_POSTS } from "@/lib/blogPosts";
import { NEIGHBOR_NEWS } from "@/lib/neighborNews";
import { IDX_PUBLIC } from "@/lib/ihfKestrel";

export const SITE_ORIGIN = "https://www.thehomefront.ai";

const STATIC_PATHS = [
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
] as const;

/** Indexable pages only. Noindex funnels, /consultation, /partner, /admin, /report, and redirects stay out. */
export function indexableSitemapPaths(
	posts: readonly BlogPost[] = BLOG_POSTS,
	entries: readonly NeighborNewsEntry[] = NEIGHBOR_NEWS,
): string[] {
	const idxPaths = IDX_PUBLIC ? ["/homes-for-sale"] : [];
	return [...STATIC_PATHS, ...idxPaths, ...blogSitemapPaths(posts), ...neighborNewsSitemapPaths(entries)];
}
