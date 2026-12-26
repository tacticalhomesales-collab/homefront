import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BahRateTable from "@/components/site/BahRateTable";
import BlogAuthorByline from "@/components/site/BlogAuthorByline";
import BlogCards from "@/components/site/BlogCards";
import BlogCompareTable from "@/components/site/BlogCompareTable";
import { BlogArticleHero } from "@/components/site/BlogCover";
import BlogCtas from "@/components/site/BlogCtas";
import BlogIcon from "@/components/site/BlogIcons";
import BlogRichText from "@/components/site/BlogRichText";
import BlogStatStrip from "@/components/site/BlogStatStrip";
import OrganicPage from "@/components/site/OrganicPage";
import { homeDisplay } from "@/components/site/homeFont";
import { HOUSE_WORTH_POST_SLUG } from "@/lib/blogHouseWorthPost";
import {
	BLOG_POSTS,
	blogArticleJsonLd,
	blogFaqJsonLd,
	blogPostBySlug,
	blogPostHeading,
	blogPostPath,
	type BlogCardIcon,
} from "@/lib/blogPosts";
import { pageMeta } from "@/lib/pageMeta";

const TAKEAWAY_ICONS: BlogCardIcon[] = ["range", "wallet", "shield", "calendar"];

export const dynamicParams = false;

export function generateStaticParams() {
	return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const post = blogPostBySlug(slug);
	if (!post) return { title: "Article not found | HomeFront", robots: { index: false, follow: false } };
	return pageMeta({
		title: `${post.title} | HomeFront`,
		description: post.description,
		path: blogPostPath(post.slug),
		type: "article",
		image: {
			url: post.cover.src,
			width: post.cover.width,
			height: post.cover.height,
			alt: post.cover.alt,
		},
	});
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const post = blogPostBySlug(slug);
	if (!post) notFound();
	const faqLd = blogFaqJsonLd(post);
	return (
		<OrganicPage>
			<ContactTrackingReady />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogArticleJsonLd(post)) }} />
			{faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
			<article className="mx-auto max-w-3xl px-4 pb-28 pt-4 md:px-8 md:pt-8">
				<p className="text-sm font-bold">
					<Link href="/blog" className="inline-flex min-h-11 items-center text-white underline underline-offset-2">
						← Market Brief
					</Link>
				</p>
				<BlogArticleHero cover={post.cover} category={post.eyebrow} />
				<h1 className={`${homeDisplay.className} mt-4 text-[30px] leading-[1.1] font-extrabold tracking-[-0.04em] text-white md:text-[40px]`}>
					{blogPostHeading(post)}
				</h1>
				{post.subtitle ? <p className="mt-2 text-base font-normal text-slate-300 sm:text-lg">{post.subtitle}</p> : null}
				<BlogAuthorByline
					published={post.published}
					signature={post.slug === HOUSE_WORTH_POST_SLUG}
				/>
				{post.stats && post.stats.length > 0 ? <BlogStatStrip stats={post.stats} /> : null}
				<p className="mt-4 text-base leading-relaxed text-[#e2e8f0]">
					<BlogRichText text={post.lede} />
				</p>
				{post.comparison && !post.sections.some((section) => section.showComparison) ? (
					<BlogCompareTable comparison={post.comparison} />
				) : null}
				{post.takeaways && post.takeaways.length > 0 ? (
					<section className="relative mt-6 overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-4 md:p-5" aria-labelledby="blog-takeaways-heading">
						<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<h2 id="blog-takeaways-heading" className="text-[20px] font-semibold tracking-[-0.02em] text-white">
							Plain-English Summary / Key Takeaways
						</h2>
						<ul className="mt-3 grid gap-3 text-[15px] leading-relaxed text-[#e2e8f0]">
							{post.takeaways.map((item, index) => (
								<li key={item} className="flex gap-3">
									<span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2b4568] bg-[#101c2e] text-[#fbbf24]">
										<BlogIcon name={TAKEAWAY_ICONS[index] ?? "shield"} className="h-4 w-4" />
									</span>
									<span>{item}</span>
								</li>
							))}
						</ul>
					</section>
				) : null}
				{post.sections.map((section) => (
					<section key={section.heading} className="mt-8">
						<h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white">{section.heading}</h2>
						<div className="mt-3 space-y-3 text-base leading-relaxed text-[#e2e8f0]">
							{section.paragraphs.map((paragraph) => (
								<p key={paragraph.slice(0, 64)}>
									<BlogRichText text={paragraph} />
								</p>
							))}
						</div>
						{section.cards && section.cards.length > 0 ? <BlogCards cards={section.cards} /> : null}
						{section.showComparison && post.comparison ? (
							<BlogCompareTable comparison={post.comparison} showHeading={false} />
						) : null}
						{section.showBahTable ? <BahRateTable /> : null}
						{section.showDisclaimer && post.disclaimer ? (
							<aside className="relative mt-5 overflow-hidden rounded-[16px] border border-[#fbbf24] bg-[#172840] p-4 md:p-5" aria-label="Buyer education disclaimer">
								<span className="absolute inset-y-0 left-0 w-1 bg-[#fbbf24]" aria-hidden="true" />
								<p className="text-[12px] font-semibold tracking-[0.16em] text-[#fbbf24] uppercase">Buyer education only</p>
								<p className="mt-2 text-[15px] leading-relaxed text-[#e2e8f0]">{post.disclaimer}</p>
							</aside>
						) : null}
					</section>
				))}
				<section className="mt-10 border-t border-[#2b4568] pt-6" aria-labelledby="blog-faq-heading">
					<h2 id="blog-faq-heading" className="text-[24px] font-semibold tracking-[-0.02em] text-white">
						{post.cta === "pcs" ? "Quick FAQs" : "Questions"}
					</h2>
					{post.faqs.map((faq) => (
						<details key={faq.question} className="border-b border-[#2b4568] py-3">
							<summary className="cursor-pointer text-[16px] font-semibold leading-snug text-white">{faq.question}</summary>
							<p className="mt-1.5 text-[15px] leading-relaxed text-[#cbd5e1]">
								<BlogRichText text={faq.answer} />
							</p>
						</details>
					))}
				</section>
				<BlogCtas
					variant={
						post.cta === "buyer" ? "buyer" : post.cta === "pcs" ? "pcs" : post.cta === "seller" ? "seller" : "default"
					}
					note={post.ctaNote}
				/>
			</article>
		</OrganicPage>
	);
}
