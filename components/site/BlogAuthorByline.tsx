import Image from "next/image";
import { BLOG_AUTHOR_BROKERAGE, BLOG_AUTHOR_BYLINE, BLOG_AUTHOR_PHOTO, formatBlogDate } from "@/lib/blogPosts";

export default function BlogAuthorByline({ published }: { published: string }) {
	return (
		<div className="mt-3 flex items-center gap-3">
			<span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-[#2b4568]">
				<Image
					src={BLOG_AUTHOR_PHOTO}
					alt="Kienan Wubs, Marine Corps veteran, HomeFront Realty Group, Stemmerman Realty Group"
					fill
					sizes="48px"
					className="object-cover object-top"
					style={{ objectFit: "cover", objectPosition: "top" }}
				/>
			</span>
			<div className="min-w-0">
				<p className="text-sm leading-snug font-semibold text-white">{BLOG_AUTHOR_BYLINE}</p>
				<p className="mt-0.5 text-sm leading-snug font-semibold text-white">{BLOG_AUTHOR_BROKERAGE}</p>
				<p className="mt-0.5 text-sm text-[#cbd5e1]">
					<time dateTime={published}>{formatBlogDate(published)}</time>
				</p>
			</div>
		</div>
	);
}
