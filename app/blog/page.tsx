import type { Metadata } from "next";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import BlogCtas from "@/components/site/BlogCtas";
import { BlogCardCover } from "@/components/site/BlogCover";
import OrganicPage from "@/components/site/OrganicPage";
import { homeDisplay } from "@/components/site/homeFont";
import { BLOG_POSTS, blogIndexJsonLd, blogPostHeading, blogPostPath } from "@/lib/blogPosts";
import { pageMeta } from "@/lib/pageMeta";

const title = "Market Brief | Camp Pendleton BAH, buying, and selling in North County";
const description =
	"HomeFront Market Brief: 2027 Camp Pendleton BAH rates, PCS to Camp Pendleton notes, and buying or selling in Fallbrook, Oceanside, Temecula, and nearby North County.";

export const metadata: Metadata = pageMeta({ title, description, path: "/blog" });

export default function BlogIndexPage() {
	return (
		<OrganicPage>
			<ContactTrackingReady />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogIndexJsonLd()) }} />
			<main className="mx-auto max-w-3xl px-4 pb-8 pt-4 md:px-8 md:pt-8">
				<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">HomeFront Realty Group</p>
				<h1 className={`${homeDisplay.className} mt-2 text-[32px] leading-[1.08] font-extrabold tracking-[-0.04em] text-white md:text-[42px]`}>
					Market Brief
				</h1>
				<p className="mt-3 max-w-2xl text-base leading-relaxed text-[#cbd5e1]">
					Notes on 2027 Camp Pendleton BAH rates, a PCS to Camp Pendleton, buying a home near Camp Pendleton, and selling in nearby North County. New briefs land here as they are written.
				</p>
				<ul className="mt-6 grid gap-4">
					{BLOG_POSTS.map((post, index) => (
						<li key={post.slug}>
							<Link
								href={blogPostPath(post.slug)}
								className="relative block overflow-hidden rounded-2xl border border-[#2b4568] bg-[#172840]"
							>
								<BlogCardCover cover={post.cover} priority={index === 0} />
								<div className="relative p-4 md:p-5">
									<span className="absolute inset-y-0 left-0 w-1 bg-[#38bdf8]" aria-hidden="true" />
									<p className="text-[12px] font-semibold tracking-[0.16em] text-[#38bdf8] uppercase">{post.eyebrow}</p>
									<h2 className="mt-2 text-[22px] font-bold leading-snug tracking-[-0.02em] text-white">{blogPostHeading(post)}</h2>
									<p className="mt-2 text-[15px] leading-relaxed text-[#cbd5e1]">{post.description}</p>
									<p className="mt-3 text-sm font-bold text-[#fbbf24]">Read the answer →</p>
								</div>
							</Link>
						</li>
					))}
				</ul>
				<BlogCtas />
			</main>
		</OrganicPage>
	);
}
