import Image from "next/image";
import {
	BLOG_AUTHOR_BROKERAGE,
	BLOG_AUTHOR_BYLINE,
	BLOG_AUTHOR_PHOTO,
	BLOG_AUTHOR_SIGNATURE_BROKERAGE,
	BLOG_AUTHOR_SIGNATURE_CREDENTIALS,
	BLOG_AUTHOR_SIGNATURE_LICENSE,
	BLOG_AUTHOR_SIGNATURE_NAME,
	BLOG_AUTHOR_SIGNATURE_ROLE,
	formatBlogDate,
} from "@/lib/blogPosts";

const SIGNATURE_LINE = "text-[13px] leading-snug font-semibold text-white";

export default function BlogAuthorByline({
	published,
	signature = false,
}: {
	published: string;
	signature?: boolean;
}) {
	return (
		<div className={`mt-3 flex gap-3 ${signature ? "items-start" : "items-center"}`}>
			<span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-[#2b4568]">
				<Image
					src={BLOG_AUTHOR_PHOTO}
					alt={
						signature
							? "Kienan Wubs, Founder and Team Lead, HomeFront Realty Group, Stemmerman Realty Group"
							: "Kienan Wubs, Marine Corps veteran, HomeFront Realty Group, Stemmerman Realty Group"
					}
					fill
					sizes="48px"
					className="object-cover object-top"
					style={{ objectFit: "cover", objectPosition: "top" }}
				/>
			</span>
			{signature ? (
				<div className="min-w-0">
					<p className="text-[16px] leading-tight font-bold text-white">{BLOG_AUTHOR_SIGNATURE_NAME}</p>
					<p className={`mt-0.5 ${SIGNATURE_LINE}`}>{BLOG_AUTHOR_SIGNATURE_ROLE}</p>
					<p className={SIGNATURE_LINE}>{BLOG_AUTHOR_SIGNATURE_CREDENTIALS}</p>
					<p className={SIGNATURE_LINE}>{BLOG_AUTHOR_SIGNATURE_BROKERAGE}</p>
					<p className={SIGNATURE_LINE}>{BLOG_AUTHOR_SIGNATURE_LICENSE}</p>
					<p className="mt-0.5 text-[12px] leading-snug text-[#cbd5e1]">
						<time dateTime={published}>{formatBlogDate(published)}</time>
					</p>
				</div>
			) : (
				<div className="min-w-0">
					<p className="text-sm leading-snug font-semibold text-white">{BLOG_AUTHOR_BYLINE}</p>
					<p className="mt-0.5 text-sm leading-snug font-semibold text-white">{BLOG_AUTHOR_BROKERAGE}</p>
					<p className="mt-0.5 text-sm text-[#cbd5e1]">
						<time dateTime={published}>{formatBlogDate(published)}</time>
					</p>
				</div>
			)}
		</div>
	);
}
