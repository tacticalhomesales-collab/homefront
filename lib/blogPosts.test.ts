import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BLOG_POSTS,
	blogArticleJsonLd,
	blogFaqJsonLd,
	blogPostBySlug,
	blogPostCopy,
	blogSitemapPaths,
} from "./blogPosts";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD } from "./marketReport";
import { indexableSitemapPaths } from "./siteSitemap";

const banned = /\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|gunnery|gunny|gysgt|\bBAH\b/i;

assert.equal(BLOG_POSTS.length, 2);
assert.equal(BLOG_POSTS[0]?.title, "How Does Selling a Home in Fallbrook or North County Work?");
assert.equal(BLOG_POSTS[1]?.title, "PCSing to Camp Pendleton? How to Choose Between Fallbrook, Oceanside, and Temecula");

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

const selling = blogPostCopy(BLOG_POSTS[0]!);
assert.equal(selling.includes(MARKET_REPORT_PERIOD), true);
for (const city of MARKET_REPORT_CITIES) {
	assert.equal(selling.includes(city.medianSalePrice), true, city.name);
	assert.equal(selling.includes(String(city.homesSold)), true, city.name);
}
assert.equal(/\$[0-9]/.test(blogPostCopy(BLOG_POSTS[1]!)), false);

const paths = blogSitemapPaths();
assert.equal(paths.includes("/blog"), true);
for (const post of BLOG_POSTS) {
	assert.equal(paths.includes(`/blog/${post.slug}`), true);
}

const sitemap = indexableSitemapPaths();
assert.equal(sitemap.includes("/blog"), true);
assert.equal(sitemap.includes("/neighbor-news"), true);
for (const post of BLOG_POSTS) {
	assert.equal(sitemap.includes(`/blog/${post.slug}`), true);
}

const blogIndex = readFileSync(new URL("../app/blog/page.tsx", import.meta.url), "utf8");
const blogArticle = readFileSync(new URL("../app/blog/[slug]/page.tsx", import.meta.url), "utf8");
const blogCtas = readFileSync(new URL("../components/site/BlogCtas.tsx", import.meta.url), "utf8");
const homeWorthCta = readFileSync(new URL("../components/site/HomeWorthCta.tsx", import.meta.url), "utf8");
const organic = readFileSync(new URL("../components/site/OrganicPage.tsx", import.meta.url), "utf8");
const sitemapFile = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");

assert.equal(blogIndex.includes("#101c2e") || organic.includes("#101c2e"), true);
assert.equal(organic.includes("← Home") || organic.includes("homeLink"), true);
assert.equal(organic.includes("Kienan Wubs, DRE #02044387, Stemmerman Realty Group"), true);
assert.equal(blogArticle.includes("generateMetadata"), true);
assert.equal(blogArticle.includes("dynamicParams = false"), true);
assert.equal(blogArticle.includes("blogArticleJsonLd"), true);
assert.equal(blogArticle.includes("blogFaqJsonLd"), true);
assert.equal(blogCtas.includes("/consultation?offer=seller") || homeWorthCta.includes("/consultation?offer=seller"), true);
assert.equal(blogCtas.includes("/buying"), true);
assert.equal(sitemapFile.includes("indexableSitemapPaths"), true);
assert.equal(banned.test(blogIndex + blogArticle + blogCtas + organic), false);

console.log("blog posts tests passed");
