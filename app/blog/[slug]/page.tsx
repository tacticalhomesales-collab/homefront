import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BahRateTable from "@/components/site/BahRateTable";
import BlogCtas from "@/components/site/BlogCtas";
import BlogRichText from "@/components/site/BlogRichText";
import OrganicPage from "@/components/site/OrganicPage";
import { homeDisplay } from "@/components/site/homeFont";
import { BLOG_POSTS, blogArticleJsonLd, blogFaqJsonLd, blogPostBySlug, blogPostPath, formatBlogDate } from "@/lib/blogPosts";
import { pageMeta } from "@/lib/pageMeta";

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
			<article className="mx-auto max-w-3xl px-4 pb-8 pt-4 md:px-8 md:pt-8">
				<p className="text-sm font-bold">
					<Link href="/blog" className="inline-flex min-h-11 items-center text-white underline underline-offset-2">
						← Blog
					</Link>
				</p>
				<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">{post.eyebrow}</p>
				<h1 className={`${homeDisplay.className} mt-2 text-[30px] leading-[1.1] font-extrabold tracking-[-0.04em] text-white md:text-[40px]`}>
					{post.title}
				</h1>
				<p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">
					<time dateTime={post.published}>{formatBlogDate(post.published)}</time>
					{post.author ? (
						<>
							<span aria-hidden="true"> · </span>
							{post.author}
						</>
					) : null}
				</p>
				{post.authorDetail ? <p className="mt-1 text-sm leading-relaxed text-[#cbd5e1]">{post.authorDetail}</p> : null}
				<p className="mt-4 text-base leading-relaxed text-[#e2e8f0]">
					<BlogRichText text={post.lede} />
				</p>
				{post.takeaways && post.takeaways.length > 0 ? (
					<section className="relative mt-6 overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840] p-4 md:p-5" aria-labelledby="blog-takeaways-heading">
						<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
						<h2 id="blog-takeaways-heading" className="text-[20px] font-semibold tracking-[-0.02em] text-white">
							Plain-English Summary / Key Takeaways
						</h2>
						<ul className="mt-3 grid gap-2 text-[15px] leading-relaxed text-[#e2e8f0]">
							{post.takeaways.map((item) => (
								<li key={item} className="flex gap-2">
									<span aria-hidden="true" className="text-[#fbbf24]">
										•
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
				<BlogCtas variant={post.cta === "pcs" ? "pcs" : "default"} />
			</article>
		</OrganicPage>
	);
}
