import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	BLOG_AUTHOR_BROKERAGE,
	BLOG_AUTHOR_BYLINE,
	BLOG_AUTHOR_SIGNATURE_BROKERAGE,
	BLOG_AUTHOR_SIGNATURE_CREDENTIALS,
	BLOG_AUTHOR_SIGNATURE_JOB_TITLE,
	BLOG_AUTHOR_SIGNATURE_LICENSE,
	BLOG_AUTHOR_SIGNATURE_NAME,
	BLOG_AUTHOR_SIGNATURE_ROLE,
	BLOG_POSTS,
	blogArticleJsonLd,
	blogFaqJsonLd,
	blogIndexJsonLd,
	blogPostBySlug,
	blogPostCopy,
	blogPostHeading,
	blogSitemapPaths,
	formatBlogDate,
} from "./blogPosts";
import { CAMP_PENDLETON_BAH_POST_SLUG } from "./blogCampPendletonPost";
import { FALLBROOK_BONSALL_POST_SLUG } from "./blogFallbrookBonsallPost";
import { HOUSE_WORTH_POST_SLUG } from "./blogHouseWorthPost";
import {
	CAMP_PENDLETON_BAH_2027,
	bahChange,
	campPendletonBahCopy,
	formatBahChange,
	formatBahDollars,
} from "./campPendletonBah2027";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD } from "./marketReport";
import { indexableSitemapPaths } from "./siteSitemap";
import { pageMeta } from "./pageMeta";

const banned = /\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|gunnery|gunny|gysgt|\bBAH\b/i;
const bahPostBanned =
	/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt|\bnmls\b|loan originator|interest rate|monthly payment|\bapr\b/i;
const buyerBanned = /\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt/i;

assert.equal(BLOG_AUTHOR_BYLINE, "Kienan Wubs, DRE #02044387 · Marine Corps veteran");
assert.equal(BLOG_AUTHOR_BROKERAGE, "HomeFront Realty Group · Stemmerman Realty Group, DRE #02160224");
assert.equal(BLOG_AUTHOR_SIGNATURE_NAME, "Kienan Wubs");
assert.equal(BLOG_AUTHOR_SIGNATURE_ROLE, "Founder & Team Lead, HomeFront Realty Group");
assert.equal(BLOG_AUTHOR_SIGNATURE_CREDENTIALS, "MBA | USMC (Ret.)");
assert.equal(BLOG_AUTHOR_SIGNATURE_BROKERAGE, "Stemmerman Realty Group | Brokerage DRE #02160224");
assert.equal(BLOG_AUTHOR_SIGNATURE_LICENSE, "CA DRE #02044387");
assert.equal(BLOG_AUTHOR_SIGNATURE_JOB_TITLE, "Founder & Team Lead");
assert.equal(
	/\bcontractor\b|\blien\b|\bloan\b|\bmlo\b|gunnery|gunny|gysgt/i.test(
		[
			BLOG_AUTHOR_SIGNATURE_NAME,
			BLOG_AUTHOR_SIGNATURE_ROLE,
			BLOG_AUTHOR_SIGNATURE_CREDENTIALS,
			BLOG_AUTHOR_SIGNATURE_BROKERAGE,
			BLOG_AUTHOR_SIGNATURE_LICENSE,
		].join("\n"),
	),
	false,
);
assert.equal(BLOG_POSTS.length, 5);
assert.equal(BLOG_POSTS[0]?.slug, HOUSE_WORTH_POST_SLUG);
assert.equal(BLOG_POSTS[0]?.title, "How Much Is My House Worth in Fallbrook, Oceanside, or Vista?");
assert.equal(BLOG_POSTS[0]?.heading, "How Much Is My House Worth");
assert.equal(BLOG_POSTS[0]?.subtitle, "Online estimate vs. assessed value vs. market analysis");
assert.equal(blogPostHeading(BLOG_POSTS[0]!), "How Much Is My House Worth");
assert.equal(BLOG_POSTS[0]?.cover.src, "/photos/hero-luxury.jpg");
assert.equal(BLOG_POSTS[1]?.slug, FALLBROOK_BONSALL_POST_SLUG);
assert.equal(BLOG_POSTS[1]?.title, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz");
assert.equal(BLOG_POSTS[1]?.heading, "Buying in Fallbrook vs. Bonsall");
assert.equal(BLOG_POSTS[1]?.subtitle, "Comparing Horse Creek Ridge, Citro, and De Luz");
assert.equal(blogPostHeading(BLOG_POSTS[1]!), "Buying in Fallbrook vs. Bonsall");
assert.equal(BLOG_POSTS[1]?.cover.src, "/photos/hero-luxury.jpg");
assert.equal(BLOG_POSTS[2]?.slug, CAMP_PENDLETON_BAH_POST_SLUG);
assert.equal(BLOG_POSTS[2]?.title, "2027 Camp Pendleton BAH Rates & VA Home Buying Guide");
assert.equal(BLOG_POSTS[2]?.cover.src, "/photos/hero-dusk.jpg");
assert.equal(BLOG_POSTS[3]?.title, "How Does Selling a Home in Fallbrook or North County Work?");
assert.equal(BLOG_POSTS[3]?.cover.src, "/photos/hero-luxury.jpg");
assert.equal(BLOG_POSTS[4]?.title, "PCSing to Camp Pendleton? How to Choose Between Fallbrook, Oceanside, and Temecula");
assert.equal(BLOG_POSTS[4]?.cover.src, "/photos/hero-d3.jpg");

for (const post of BLOG_POSTS) {
	assert.ok(post.slug.length > 8, post.slug);
	assert.equal(blogPostBySlug(post.slug)?.title, post.title);
	assert.ok(post.sections.length >= 4, post.slug);
	assert.ok(post.faqs.length >= 3, post.slug);
	assert.ok(post.cover.src.startsWith("/photos/"), post.slug);
	assert.ok(post.cover.alt.length > 8, post.slug);
	const copy = blogPostCopy(post);
	if (post.slug === CAMP_PENDLETON_BAH_POST_SLUG) {
		assert.equal(bahPostBanned.test(copy), false, `${post.slug} contains banned copy`);
	} else {
		assert.equal(banned.test(copy), false, `${post.slug} contains banned copy`);
	}
	if (post.slug === FALLBROOK_BONSALL_POST_SLUG || post.slug === HOUSE_WORTH_POST_SLUG) {
		assert.equal(buyerBanned.test(copy), false, `${post.slug} contains buyer-banned copy`);
	}
	const article = blogArticleJsonLd(post);
	assert.equal(article["@type"], "Article");
	assert.equal(article.headline, post.title);
	const faq = blogFaqJsonLd(post);
	assert.ok(faq);
	assert.equal(faq?.["@type"], "FAQPage");
}

const houseWorth = blogPostBySlug(HOUSE_WORTH_POST_SLUG);
assert.ok(houseWorth);
assert.equal(houseWorth?.published, "2026-12-26");
assert.equal(houseWorth?.eyebrow, "Selling in North County");
assert.equal(houseWorth?.heading?.includes("920"), false);
assert.equal(/\d{5}/.test(houseWorth?.heading ?? ""), false);
assert.equal(houseWorth?.author, "Kienan Wubs, DRE #02044387");
assert.equal(houseWorth?.authorDetail?.includes("Marine Corps veteran"), true);
assert.equal(houseWorth?.cta, "seller");
assert.equal(houseWorth?.stats?.length, 3);
assert.equal(houseWorth?.stats?.[0]?.value, "$922,500");
assert.equal(houseWorth?.stats?.[1]?.value, "$835,000");
assert.equal(houseWorth?.stats?.[2]?.value, "7.24%");
assert.equal(houseWorth?.comparison?.rows.length, 4);
assert.equal(houseWorth?.comparison?.columns.length, 4);
assert.equal(houseWorth?.faqs.length, 3);
assert.equal(houseWorth?.faqs[0]?.question, "Is assessed value the same as market value?");
assert.equal(houseWorth?.faqs[1]?.question, "How accurate is a Zestimate?");
assert.equal(houseWorth?.faqs[2]?.question, "Is a market analysis an appraisal?");
assert.equal(houseWorth?.faqs[2]?.answer.startsWith("No."), true);
assert.equal(houseWorth?.sections.some((section) => section.showComparison), true);

const houseWorthCopy = blogPostCopy(houseWorth!);
for (const phrase of [
	"how much is my house worth",
	"what is my home worth",
	"most accurate home value estimator",
	"How accurate are Zillow estimates",
	"Assessed value vs. market value",
	"Home values in Vista CA",
	"$922,500",
	"$835,000",
	"$716,500",
	"1.80%",
	"7.24%",
	"1.75%",
	"2.01%",
	"7.99%",
	"7.09%",
	"$66,800",
	"https://www.zillow.com/z/zestimate/",
	"https://www.redfin.com/redfin-estimate",
	"https://www.boe.ca.gov/proptaxes/pdf/pub29.pdf",
	"https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=RTC&sectionNum=51",
	"https://www.consumerfinance.gov/ask-cfpb/what-is-an-appraisal-en-167/",
	"https://singlefamily.fanniemae.com/media/39861/display",
	"/blog/how-does-selling-a-home-in-fallbrook-or-north-county-work",
	"/market-report",
	"starting point, not a list price",
	"Stemmerman Realty Group",
	"Marine Corps veteran",
	"DRE #02160224",
]) {
	assert.equal(houseWorthCopy.toLowerCase().includes(phrase.toLowerCase()), true, phrase);
}
assert.equal(/vista median of \$|vista.{0,40}\$[0-9]/i.test(houseWorthCopy), false);
assert.equal(houseWorthCopy.includes("7.94%"), false);
assert.equal(houseWorthCopy.includes("7.06%"), false);
assert.equal(/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt|\bloan\b|\bmortgage\b|\brate\b|contractor|\blien\b/i.test(houseWorthCopy), false);

const houseWorthMeta = pageMeta({
	title: `${houseWorth!.title} | HomeFront`,
	description: houseWorth!.description,
	path: `/blog/${HOUSE_WORTH_POST_SLUG}`,
	type: "article",
	image: {
		url: "/photos/hero-luxury.jpg",
		width: 1600,
		height: 1067,
		alt: houseWorth!.cover.alt,
	},
});
assert.equal(houseWorthMeta.alternates?.canonical, `/blog/${HOUSE_WORTH_POST_SLUG}`);
assert.equal(houseWorthMeta.openGraph?.url, `https://www.thehomefront.ai/blog/${HOUSE_WORTH_POST_SLUG}`);
const houseWorthLd = blogArticleJsonLd(houseWorth!);
assert.equal(houseWorthLd.headline, "How Much Is My House Worth in Fallbrook, Oceanside, or Vista?");
assert.equal(houseWorthLd.url, `https://www.thehomefront.ai/blog/${HOUSE_WORTH_POST_SLUG}`);
assert.equal(blogFaqJsonLd(houseWorth!)?.["@type"], "FAQPage");
const houseWorthAuthor = houseWorthLd.author as {
	jobTitle: string;
	worksFor: Array<{ name: string }>;
};
assert.equal(houseWorthAuthor.jobTitle, "Founder & Team Lead");
assert.equal(houseWorthAuthor.worksFor.some((org) => org.name === "HomeFront Realty Group"), true);
assert.equal(houseWorthAuthor.worksFor.some((org) => org.name === "Stemmerman Realty Group"), true);
const houseWorthPublisher = houseWorthLd.publisher as Array<{ name: string }>;
assert.equal(houseWorthPublisher.some((org) => org.name === "HomeFront Realty Group"), true);
assert.equal(houseWorthPublisher.some((org) => org.name === "Stemmerman Realty Group"), true);

const sellingPost = blogPostBySlug("how-does-selling-a-home-in-fallbrook-or-north-county-work");
const pcsPost = blogPostBySlug("pcsing-to-camp-pendleton-fallbrook-oceanside-or-temecula");
assert.ok(sellingPost);
assert.ok(pcsPost);
const selling = blogPostCopy(sellingPost!);
assert.equal(selling.includes(MARKET_REPORT_PERIOD), true);
for (const city of MARKET_REPORT_CITIES) {
	assert.equal(selling.includes(city.medianSalePrice), true, city.name);
	assert.equal(selling.includes(String(city.homesSold)), true, city.name);
}
assert.equal(/\$[0-9]/.test(blogPostCopy(pcsPost!)), false);

const marketBrief = blogPostBySlug(FALLBROOK_BONSALL_POST_SLUG);
assert.ok(marketBrief);
assert.equal(marketBrief?.published, "2026-12-21");
assert.equal(marketBrief?.cover.src, "/photos/hero-luxury.jpg");
assert.equal(marketBrief?.cover.alt.toLowerCase().includes("fallbrook"), true);
assert.equal(marketBrief?.cover.alt.toLowerCase().includes("bonsall"), true);
assert.equal(marketBrief?.author, "Kienan Wubs, DRE #02044387");
assert.equal(marketBrief?.authorDetail?.includes("Marine Corps veteran"), true);
assert.equal(marketBrief?.cta, "buyer");
assert.equal(marketBrief?.stats?.length, 3);
assert.equal(marketBrief?.stats?.[0]?.value, "$920K");
assert.equal(marketBrief?.stats?.[1]?.value, "$1.324M");
assert.equal(marketBrief?.stats?.[2]?.value, "$853K");
assert.equal(marketBrief?.stats?.[0]?.label, "Fallbrook 92028");
assert.equal(marketBrief?.stats?.[1]?.label, "Bonsall 92003");
assert.equal(marketBrief?.stats?.[2]?.label, "Horse Creek");
assert.equal(marketBrief?.comparison?.rows.length, 4);
assert.equal(marketBrief?.faqs.length, 4);

const briefCopy = blogPostCopy(marketBrief!);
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
	"92028",
	"92003",
]) {
	assert.equal(briefCopy.includes(phrase), true, phrase);
}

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
		alt: marketBrief!.cover.alt,
	},
});
assert.equal(briefMeta.title, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz | HomeFront");
assert.equal(briefMeta.alternates?.canonical, `/blog/${FALLBROOK_BONSALL_POST_SLUG}`);
assert.equal(briefMeta.openGraph?.url, `https://www.thehomefront.ai/blog/${FALLBROOK_BONSALL_POST_SLUG}`);
const briefLd = blogArticleJsonLd(marketBrief!);
assert.equal(briefLd.headline, "Buying in Fallbrook vs. Bonsall: Horse Creek Ridge, Citro, De Luz");
assert.equal(briefLd.image, "https://www.thehomefront.ai/photos/hero-luxury.jpg");
assert.equal(briefLd.url, `https://www.thehomefront.ai/blog/${FALLBROOK_BONSALL_POST_SLUG}`);

const bahPost = blogPostBySlug(CAMP_PENDLETON_BAH_POST_SLUG);
assert.ok(bahPost);
assert.equal(bahPost?.published, "2026-12-21");
assert.equal(bahPost?.author, "Kienan Wubs, DRE #02044387");
assert.equal(bahPost?.authorDetail?.includes("Marine Corps veteran"), true);
assert.equal(formatBlogDate("2026-12-21"), "December 21, 2026");
assert.equal(bahPost?.cta, "pcs");
assert.equal((bahPost?.takeaways ?? []).length >= 3, true);
assert.equal(bahPost?.disclaimer?.includes("not a lender quote, loan offer, or rate commitment"), true);
assert.equal(bahPost?.faqs.length, 4);
assert.equal(bahPost?.faqs[0]?.question, "Do I keep Camp Pendleton BAH rate protection if I am already stationed here?");
assert.equal(bahPost?.faqs[1]?.question, "What BAH should I use if I PCS to Camp Pendleton in 2027?");
assert.equal(bahPost?.faqs[2]?.question, "Can I use BAH when buying a home near Camp Pendleton?");
assert.equal(bahPost?.faqs[3]?.question, "What happens when I get PCS orders again?");

const bahCopy = blogPostCopy(bahPost!);
assert.equal(bahCopy.includes("$2,730"), true);
assert.equal(bahCopy.includes("$5,430"), true);
assert.equal(bahCopy.includes("$3,921"), true);
assert.equal(bahCopy.includes("$47,052"), true);
assert.equal(bahCopy.includes("$3,039"), true);
assert.equal(bahCopy.includes("37 U.S.C. § 403(b)(6)"), true);
assert.equal(bahCopy.includes("/market-report"), true);
assert.equal(bahCopy.includes("O-1E"), true);
assert.equal(bahCopy.includes("O-2E"), true);
assert.equal(bahCopy.includes("O-3E"), true);
assert.equal(bahCopy.includes("125,000+ acres"), true);
assert.equal(bahCopy.includes("$2,730–$5,430"), true);
assert.equal(bahCopy.includes("$3,921/mo"), true);
assert.equal(bahCopy.includes("Current 2026 Rates Kept"), true);
assert.equal(bahCopy.includes("Main Gate · Coastal"), true);
assert.equal(bahCopy.includes("Back Gate · Larger Lots"), true);
assert.equal(bahCopy.includes("Hwy 76 · Hillsides"), true);
assert.equal(bahCopy.includes("Hwy 78 · Central"), true);
assert.equal(bahCopy.includes("I-15 · Newer Homes"), true);
for (const phrase of [
	"2027 Camp Pendleton BAH rates",
	"Camp Pendleton BAH 2027",
	"Camp Pendleton ZIP code BAH",
	"buying a home near Camp Pendleton",
	"Camp Pendleton BAH rate protection",
	"best neighborhoods near Camp Pendleton",
	"PCS to Camp Pendleton",
	"92055",
	"CA024",
]) {
	assert.equal(bahCopy.toLowerCase().includes(phrase.toLowerCase()), true, phrase);
}
assert.equal(bahPost?.cover.alt.toLowerCase().includes("2027 camp pendleton bah rates"), true);
assert.equal(/median|homes sold|\$922,500|\$835,000|\$716,500/i.test(bahCopy), false);

assert.equal(CAMP_PENDLETON_BAH_2027.length, 21);
const expectedRows = [
	["E-1 to E-4", 3564, 3627, 2730, 2739],
	["E-5", 3921, 3963, 3039, 3093],
	["E-6", 4344, 4398, 3255, 3324],
	["E-7", 4437, 4494, 3582, 3642],
	["E-8", 4542, 4596, 4011, 4056],
	["E-9", 4725, 4779, 4131, 4182],
	["W-1", 4362, 4419, 3447, 3513],
	["W-2", 4482, 4536, 4008, 4053],
	["W-3", 4608, 4662, 4146, 4197],
	["W-4", 4767, 4824, 4359, 4416],
	["W-5", 4965, 5019, 4461, 4518],
	["O-1E", 4455, 4512, 3918, 3960],
	["O-2E", 4587, 4644, 4104, 4152],
	["O-3E", 4800, 4854, 4335, 4392],
	["O-1", 3978, 4023, 3204, 3285],
	["O-2", 4341, 4395, 3804, 3855],
	["O-3", 4605, 4659, 4188, 4239],
	["O-4", 5031, 5085, 4437, 4494],
	["O-5", 5340, 5391, 4491, 4548],
	["O-6", 5388, 5439, 4584, 4641],
	["O-7 to O-10", 5430, 5484, 4665, 4725],
] as const;
for (const [index, expected] of expectedRows.entries()) {
	const row = CAMP_PENDLETON_BAH_2027[index];
	assert.ok(row);
	assert.equal(row.grade, expected[0]);
	assert.equal(row.withDependents2027, expected[1]);
	assert.equal(row.withDependents2026, expected[2]);
	assert.equal(row.withoutDependents2027, expected[3]);
	assert.equal(row.withoutDependents2026, expected[4]);
	assert.equal(bahChange(row.withDependents2027, row.withDependents2026) < 0, true, row.grade);
	assert.equal(bahChange(row.withoutDependents2027, row.withoutDependents2026) < 0, true, row.grade);
}
assert.equal(formatBahDollars(3921), "$3,921");
assert.equal(formatBahChange(3921, 3963), "−$42");
assert.equal(campPendletonBahCopy().includes("O-3E"), true);

const bahArticle = blogArticleJsonLd(bahPost!);
assert.equal((bahArticle.author as { "@type": string; name: string })["@type"], "Person");
assert.equal((bahArticle.author as { name: string }).name, "Kienan Wubs");
assert.equal((bahArticle.author as { jobTitle: string }).jobTitle, "Marine Corps veteran");
assert.equal(bahArticle.image, "https://www.thehomefront.ai/photos/hero-dusk.jpg");
assert.equal(blogIndexJsonLd()["@type"], "CollectionPage");

const paths = blogSitemapPaths();
assert.equal(paths.includes("/blog"), true);
for (const post of BLOG_POSTS) {
	assert.equal(paths.includes(`/blog/${post.slug}`), true);
}

const sitemap = indexableSitemapPaths();
assert.equal(sitemap.includes("/blog"), true);
assert.equal(sitemap.includes("/blog/2027-camp-pendleton-bah-rates-va-buying-guide"), true);
assert.equal(sitemap.includes(`/blog/${FALLBROOK_BONSALL_POST_SLUG}`), true);
assert.equal(sitemap.includes(`/blog/${HOUSE_WORTH_POST_SLUG}`), true);
assert.equal(sitemap.includes("/neighbor-news"), true);
for (const post of BLOG_POSTS) {
	assert.equal(sitemap.includes(`/blog/${post.slug}`), true);
}

const blogIndex = readFileSync(new URL("../app/blog/page.tsx", import.meta.url), "utf8");
const blogArticle = readFileSync(new URL("../app/blog/[slug]/page.tsx", import.meta.url), "utf8");
const blogCtas = readFileSync(new URL("../components/site/BlogCtas.tsx", import.meta.url), "utf8");
const bahTable = readFileSync(new URL("../components/site/BahRateTable.tsx", import.meta.url), "utf8");
const blogCover = readFileSync(new URL("../components/site/BlogCover.tsx", import.meta.url), "utf8");
const blogByline = readFileSync(new URL("../components/site/BlogAuthorByline.tsx", import.meta.url), "utf8");
const blogStats = readFileSync(new URL("../components/site/BlogStatStrip.tsx", import.meta.url), "utf8");
const blogCards = readFileSync(new URL("../components/site/BlogCards.tsx", import.meta.url), "utf8");
const blogTable = readFileSync(new URL("../components/site/BlogCompareTable.tsx", import.meta.url), "utf8");
const blogRichText = readFileSync(new URL("../components/site/BlogRichText.tsx", import.meta.url), "utf8");
const homeWorthCta = readFileSync(new URL("../components/site/HomeWorthCta.tsx", import.meta.url), "utf8");
const organic = readFileSync(new URL("../components/site/OrganicPage.tsx", import.meta.url), "utf8");
const sitemapFile = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site/SiteHeader.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/site/SiteFooter.tsx", import.meta.url), "utf8");
const complianceFooter = readFileSync(new URL("../app/consultation/ComplianceFooter.tsx", import.meta.url), "utf8");

assert.equal(blogIndex.includes("blogIndexJsonLd"), true);
assert.equal(blogIndex.includes("Market Brief"), true);
assert.equal(header.includes('{ href: "/blog", label: "Market Brief" }'), true);
assert.equal(homeScreen.includes('href="/blog"'), true);
assert.equal(homeScreen.includes('label="Market Brief"'), true);
assert.equal(homeScreen.includes("2027 Camp Pendleton BAH, PCS guides, and North County answers."), true);
assert.equal(homeScreen.includes('label="Market report"'), false);
assert.equal(header.includes('{ href: "/areas", label: "Areas" }'), false);
assert.equal(footer.includes("Market Brief"), true);
assert.equal(footer.includes('href="/areas"'), true);
assert.equal(footer.includes(">Blog<"), false);
assert.equal(footer.includes('href="/blog"'), true);
assert.equal(organic.includes("Market Brief"), true);
assert.equal(organic.includes('href="/areas"'), true);
assert.equal(complianceFooter.includes("Market Brief"), true);
assert.equal(complianceFooter.includes('href="/areas"'), true);
assert.equal(blogIndex.includes("#101c2e") || organic.includes("#101c2e"), true);
assert.equal(organic.includes("← Home") || organic.includes("homeLink"), true);
assert.equal(organic.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(blogArticle.includes("generateMetadata"), true);
assert.equal(blogArticle.includes("dynamicParams = false"), true);
assert.equal(blogArticle.includes("blogArticleJsonLd"), true);
assert.equal(blogArticle.includes("blogFaqJsonLd"), true);
assert.equal(blogArticle.includes("BahRateTable"), true);
assert.equal(blogArticle.includes("image:"), true);
assert.equal(blogArticle.includes("post.cover.src"), true);
assert.equal(blogArticle.includes("#172840"), true);
assert.equal(blogArticle.includes("#fbbf24"), true);
assert.equal(blogIndex.includes("rounded-t-2xl") || blogCover.includes("rounded-t-2xl"), true);
assert.equal(blogCover.includes("hero-dusk") || blogIndex.includes("post.cover"), true);
assert.equal(blogByline.includes("/photos/team-kienan.jpg") || blogByline.includes("BLOG_AUTHOR_PHOTO"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_BROKERAGE"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_SIGNATURE_NAME"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_SIGNATURE_ROLE"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_SIGNATURE_CREDENTIALS"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_SIGNATURE_BROKERAGE"), true);
assert.equal(blogByline.includes("BLOG_AUTHOR_SIGNATURE_LICENSE"), true);
assert.equal(blogByline.includes("signature"), true);
assert.equal(blogByline.includes("SIGNATURE_LINE"), true);
assert.equal(blogByline.includes("font-semibold text-white"), true);
assert.equal(blogByline.includes("font-bold text-white"), true);
assert.equal(blogArticle.includes("HOUSE_WORTH_POST_SLUG"), true);
assert.equal(blogArticle.includes("signature={post.slug === HOUSE_WORTH_POST_SLUG}"), true);
assert.equal(blogByline.includes("object-top"), true);
assert.equal(blogByline.includes("h-12 w-12"), true);
assert.equal(blogByline.includes("overflow-hidden rounded-full"), true);
assert.equal(blogByline.includes("#2b4568"), true);
assert.equal(blogStats.includes("#172840"), true);
assert.equal(blogStats.includes("#2b4568"), true);
assert.equal(blogStats.includes("grid-cols-3"), true);
assert.equal(blogStats.includes("gap-2"), true);
assert.equal(blogCards.includes("#172840"), true);
assert.equal(blogIndex.includes("blogPostHeading"), true);
assert.equal(blogArticle.includes("blogPostHeading"), true);
assert.equal(blogArticle.includes("← Market Brief"), true);
assert.equal(blogArticle.includes("BlogCompareTable"), true);
assert.equal(blogArticle.includes("text-slate-300"), true);
assert.equal(blogTable.includes("md:hidden"), true);
assert.equal(blogTable.includes("md:block"), true);
assert.equal(blogTable.includes("overflow-x-auto"), true);
assert.equal(blogRichText.includes("https://"), true);
assert.equal(blogArticle.includes("showComparison"), true);
assert.equal(bahTable.includes("md:hidden"), true);
assert.equal(bahTable.includes("overflow-x-auto"), true);
assert.equal(blogCtas.includes("/consultation?offer=seller") || homeWorthCta.includes("/consultation?offer=seller"), true);
assert.equal(blogCtas.includes('variant === "seller"'), true);
assert.equal(blogCtas.includes("Get your instant home estimate"), true);
assert.equal(blogCtas.includes("/market-report"), true);
assert.equal(blogCtas.includes("/consultation?offer=pcs"), true);
assert.equal(blogCtas.includes("/consultation?offer=buyer"), true);
assert.equal(blogCtas.includes("/buying"), true);
assert.equal(blogCtas.includes("/real-estate/fallbrook"), true);
assert.equal(sitemapFile.includes("indexableSitemapPaths"), true);
assert.equal(/\bmortgage\b|\bloan\b|VA loan|contractor|gunnery|gunny|gysgt/i.test(blogIndex + organic), false);
assert.equal(/\bfree\b|no[- ]obligation|local realtor/i.test(blogIndex), false);
assert.equal(
	/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt/i.test(
		blogArticle + blogCtas + bahTable + organic + blogCover + blogByline + blogStats + blogCards,
	),
	false,
);

console.log("blog posts tests passed");
