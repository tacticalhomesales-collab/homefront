import Image from "next/image";
import type { BlogCover as BlogCoverImage } from "@/lib/blogPosts";

export function BlogCardCover({ cover, priority = false }: { cover: BlogCoverImage; priority?: boolean }) {
	return (
		<div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl">
			<Image
				src={cover.src}
				alt={cover.alt}
				fill
				priority={priority}
				sizes="(max-width: 768px) 100vw, 768px"
				className="object-cover"
			/>
		</div>
	);
}

export function BlogArticleHero({ cover, category }: { cover: BlogCoverImage; category: string }) {
	return (
		<div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-2xl sm:aspect-[16/10]">
			<Image
				src={cover.src}
				alt={cover.alt}
				fill
				priority
				sizes="(max-width: 768px) 100vw, 768px"
				className="object-cover"
			/>
			<div className="absolute inset-0 bg-gradient-to-t from-[#101c2e] via-[#101c2e]/45 to-transparent" aria-hidden="true" />
			<p className="absolute top-3 left-3 rounded-full border border-[#2b4568] bg-[#101c2e] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#38bdf8] uppercase">
				{category}
			</p>
		</div>
	);
}
