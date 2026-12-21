import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BLOG_POSTS,
	blogArticleJsonLd,
	blogFaqJsonLd,
	blogPostBySlug,
	blogPostCopy,
	blogPostHeading,
	blogSitemapPaths,
	formatBlogDate,
} from "./blogPosts";
import { FALLBROOK_BONSALL_POST_SLUG } from "./blogFallbrookBonsallPost";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD } from "./marketReport";
import { indexableSitemapPaths } from "./siteSitemap";
import { pageMeta } from "./pageMeta";

const banned = /\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|gunnery|gunny|gysgt|\bBAH\b/i;
const buyerBanned = /\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt/i;

assert.equal(BLOG_POSTS.length, 3);
assert.equal(BLOG_POSTS[0]?.slug, FALLBROOK_BONSALL_POST_SLUG);
assert.equal(BLOG_POSTS[0]?.title, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz");
assert.equal(BLOG_POSTS[0]?.heading, "Buying in Fallbrook vs. Bonsall");
assert.equal(BLOG_POSTS[0]?.subtitle, "Comparing Horse Creek Ridge, Citro, and De Luz");
assert.equal(blogPostHeading(BLOG_POSTS[0]!), "Buying in Fallbrook vs. Bonsall");
assert.equal(BLOG_POSTS[0]?.title.includes("92028"), false);
assert.equal(BLOG_POSTS[0]?.title.includes("92003"), false);
assert.equal(BLOG_POSTS[0]?.heading?.includes("92028"), false);
assert.equal(BLOG_POSTS[0]?.heading?.includes("92003"), false);
assert.equal(BLOG_POSTS[0]?.description.includes("92028"), true);
assert.equal(BLOG_POSTS[0]?.description.includes("92003"), true);
assert.equal(BLOG_POSTS[1]?.title, "How Does Selling a Home in Fallbrook or North County Work?");
assert.equal(BLOG_POSTS[2]?.title, "PCSing to Camp Pendleton? How to Choose Between Fallbrook, Oceanside, and Temecula");

for (const post of BLOG_POSTS) {
	assert.ok(post.slug.length > 8, post.slug);
	assert.equal(blogPostBySlug(post.slug)?.title, post.title);
	assert.ok(post.sections.length >= 4, post.slug);
	assert.ok(post.faqs.length >= 3, post.slug);
	const copy = blogPostCopy(post);
	assert.equal(banned.test(copy), false, `${post.slug} contains banned copy`);
	const article = blogArticleJsonLd(post);
	assert.equal(article["@type"], "Article");
	assert.equal(article.headline, post.title);
	const faq = blogFaqJsonLd(post);
	assert.ok(faq);
	assert.equal(faq?.["@type"], "FAQPage");
}

const selling = blogPostCopy(BLOG_POSTS[1]!);
assert.equal(selling.includes(MARKET_REPORT_PERIOD), true);
for (const city of MARKET_REPORT_CITIES) {
	assert.equal(selling.includes(city.medianSalePrice), true, city.name);
	assert.equal(selling.includes(String(city.homesSold)), true, city.name);
}
assert.equal(/\$[0-9]/.test(blogPostCopy(BLOG_POSTS[2]!)), false);

const marketBrief = blogPostBySlug(FALLBROOK_BONSALL_POST_SLUG);
assert.ok(marketBrief);
assert.equal(marketBrief?.published, "2026-12-21");
assert.equal(marketBrief?.cover?.src, "/photos/hero-luxury.jpg");
assert.equal(marketBrief?.cover?.alt.toLowerCase().includes("fallbrook"), true);
assert.equal(marketBrief?.cover?.alt.toLowerCase().includes("bonsall"), true);
assert.equal(marketBrief?.author, "Kienan Wubs, DRE #02044387");
assert.equal(marketBrief?.authorDetail?.includes("Marine Corps veteran"), true);
assert.equal(formatBlogDate("2026-12-21"), "December 21, 2026");
assert.equal(marketBrief?.cta, "buyer");
assert.equal(marketBrief?.stats?.length, 3);
assert.equal(marketBrief?.stats?.[0]?.value, "$920K");
assert.equal(marketBrief?.stats?.[1]?.value, "$1.324M");
assert.equal(marketBrief?.stats?.[2]?.value, "$853K");
assert.equal(marketBrief?.comparison?.rows.length, 4);
assert.equal(marketBrief?.faqs.length, 4);

const briefCopy = blogPostCopy(marketBrief!);
assert.equal(buyerBanned.test(briefCopy), false, "market brief contains buyer-banned copy");
for (const phrase of [
	"Fallbrook vs Bonsall real estate",
	"Horse Creek Ridge vs Citro Fallbrook",
	"Buying a home in Fallbrook CA 92028",
	"De Luz Fallbrook homes",
	"$920,000",
	"$540,000",
	"$890,000",
	"$1,324,000",
	"$499,500",
	"$1,105,000",
	"$949,511",
	"$853,000",
	"CFD 2013-01",
	"Bonsall Unified",
	"Fallbrook Union",
	"/buying",
	"/real-estate/fallbrook",
	"/consultation?offer=buyer",
	"DRE #02160224",
	"Marine Corps veteran",
]) {
	assert.equal(briefCopy.includes(phrase), true, phrase);
}
assert.equal(briefCopy.includes("$920K"), true);
assert.equal(briefCopy.includes("$1.324M"), true);
assert.equal(briefCopy.includes("$853K"), true);
assert.equal(briefCopy.includes("92028"), true);
assert.equal(briefCopy.includes("92003"), true);
assert.equal(marketBrief?.stats?.[0]?.label, "Fallbrook 92028");
assert.equal(marketBrief?.stats?.[1]?.label, "Bonsall 92003");
assert.equal(marketBrief?.stats?.[2]?.label, "Horse Creek");
assert.equal(marketBrief?.comparison?.columns[1]?.includes("92028"), true);
assert.equal(marketBrief?.comparison?.columns[2]?.includes("92003"), true);

const briefWords = [
	marketBrief!.lede,
	...marketBrief!.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
	...marketBrief!.faqs.flatMap((faq) => [faq.question, faq.answer]),
]
	.join(" ")
	.replace(/\[[^\]]+\]\([^)]+\)/g, " ")
	.split(/\s+/)
	.filter(Boolean).length;
assert.equal(briefWords >= 850, true, `word count ${briefWords} is below 850`);
assert.equal(briefWords <= 1000, true, `word count ${briefWords} is above 1000`);

const briefMeta = pageMeta({
	title: `${marketBrief!.title} | HomeFront`,
	description: marketBrief!.description,
	path: `/blog/${FALLBROOK_BONSALL_POST_SLUG}`,
	type: "article",
	image: {
		url: "/photos/hero-luxury.jpg",
		width: 1600,
		height: 1067,
		alt: marketBrief!.cover!.alt,
	},
});
assert.equal(briefMeta.title, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz | HomeFront");
assert.equal(briefMeta.alternates?.canonical, `/blog/${FALLBROOK_BONSALL_POST_SLUG}`);
assert.equal(briefMeta.openGraph?.url, `https://www.thehomefront.ai/blog/${FALLBROOK_BONSALL_POST_SLUG}`);
const ogImages = briefMeta.openGraph?.images;
const firstImage = Array.isArray(ogImages) ? ogImages[0] : ogImages;
assert.equal(typeof firstImage === "object" && firstImage && "url" in firstImage ? firstImage.url : firstImage, "/photos/hero-luxury.jpg");

const briefLd = blogArticleJsonLd(marketBrief!);
assert.equal((briefLd.author as { "@type": string })["@type"], "Person");
assert.equal(briefLd.image, "https://www.thehomefront.ai/photos/hero-luxury.jpg");
assert.equal(briefLd.url, `https://www.thehomefront.ai/blog/${FALLBROOK_BONSALL_POST_SLUG}`);
assert.equal(briefLd.headline, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz");

const paths = blogSitemapPaths();
assert.equal(paths.includes("/blog"), true);
for (const post of BLOG_POSTS) {
	assert.equal(paths.includes(`/blog/${post.slug}`), true);
}

const sitemap = indexableSitemapPaths();
assert.equal(sitemap.includes("/blog"), true);
assert.equal(sitemap.includes("/neighbor-news"), true);
assert.equal(sitemap.includes(`/blog/${FALLBROOK_BONSALL_POST_SLUG}`), true);
for (const post of BLOG_POSTS) {
	assert.equal(sitemap.includes(`/blog/${post.slug}`), true);
}

const blogIndex = readFileSync(new URL("../app/blog/page.tsx", import.meta.url), "utf8");
const blogArticle = readFileSync(new URL("../app/blog/[slug]/page.tsx", import.meta.url), "utf8");
const blogCtas = readFileSync(new URL("../components/site/BlogCtas.tsx", import.meta.url), "utf8");
const blogCover = readFileSync(new URL("../components/site/BlogCover.tsx", import.meta.url), "utf8");
const blogByline = readFileSync(new URL("../components/site/BlogAuthorByline.tsx", import.meta.url), "utf8");
const blogStats = readFileSync(new URL("../components/site/BlogStatStrip.tsx", import.meta.url), "utf8");
const blogTable = readFileSync(new URL("../components/site/BlogCompareTable.tsx", import.meta.url), "utf8");
const homeWorthCta = readFileSync(new URL("../components/site/HomeWorthCta.tsx", import.meta.url), "utf8");
const organic = readFileSync(new URL("../components/site/OrganicPage.tsx", import.meta.url), "utf8");
const sitemapFile = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");

assert.equal(blogIndex.includes("#101c2e") || organic.includes("#101c2e"), true);
assert.equal(blogIndex.includes("post.cover"), true);
assert.equal(blogIndex.includes("blogPostHeading"), true);
assert.equal(organic.includes("← Home") || organic.includes("homeLink"), true);
assert.equal(organic.includes("Kienan Wubs, DRE #02044387, Stemmerman Realty Group"), true);
assert.equal(blogArticle.includes("generateMetadata"), true);
assert.equal(blogArticle.includes("dynamicParams = false"), true);
assert.equal(blogArticle.includes("blogArticleJsonLd"), true);
assert.equal(blogArticle.includes("blogFaqJsonLd"), true);
assert.equal(blogArticle.includes("post.cover.src"), true);
assert.equal(blogArticle.includes("BlogCompareTable"), true);
assert.equal(blogArticle.includes("BlogStatStrip"), true);
assert.equal(blogArticle.includes("BlogAuthorByline"), true);
assert.equal(blogArticle.includes("blogPostHeading"), true);
assert.equal(blogArticle.includes("← Market Brief"), true);
assert.equal(blogArticle.includes("← Blog"), false);
assert.equal(blogArticle.includes("text-slate-300"), true);
assert.equal(blogCover.includes("hero") || blogCover.includes("cover.src"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_PHOTO"), true);
assert.equal(blogByline.includes("h-12 w-12"), true);
assert.equal(blogByline.includes("rounded-full"), true);
assert.equal(blogStats.includes("#172840"), true);
assert.equal(blogStats.includes("#38bdf8"), true);
assert.equal(blogStats.includes("#fbbf24"), true);
assert.equal(blogStats.includes("grid-cols-3"), true);
assert.equal(blogStats.includes("gap-2"), true);
assert.equal(blogTable.includes("#172840"), true);
assert.equal(blogTable.includes("md:hidden"), true);
assert.equal(blogTable.includes("md:block"), true);
assert.equal(blogCtas.includes("/consultation?offer=seller") || homeWorthCta.includes("/consultation?offer=seller"), true);
assert.equal(blogCtas.includes("/consultation?offer=buyer"), true);
assert.equal(blogCtas.includes("/buying"), true);
assert.equal(blogCtas.includes("/real-estate/fallbrook"), true);
assert.equal(sitemapFile.includes("indexableSitemapPaths"), true);
assert.equal(banned.test(blogIndex + blogArticle + blogCtas + organic), false);
assert.equal(buyerBanned.test(blogArticle + blogCtas + blogCover + blogByline + blogStats + blogTable), false);

console.log("blog posts tests passed");
