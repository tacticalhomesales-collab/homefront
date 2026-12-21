import BlogIcon from "@/components/site/BlogIcons";
import type { BlogCard } from "@/lib/blogPosts";

export default function BlogCards({ cards }: { cards: BlogCard[] }) {
	return (
		<ul className="mt-4 grid gap-3 md:grid-cols-2">
			{cards.map((card) => (
				<li key={card.title} className="min-w-0 rounded-[16px] border border-[#2b4568] bg-[#172840] p-4">
					<div className="flex items-start gap-3">
						{card.icon ? (
							<span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2b4568] bg-[#101c2e] text-[#38bdf8]">
								<BlogIcon name={card.icon} />
							</span>
						) : null}
						<div className="min-w-0">
							{card.badge ? (
								<p className="text-[11px] font-semibold tracking-[0.12em] text-[#fbbf24] uppercase">{card.badge}</p>
							) : null}
							<h3 className="mt-1 text-[17px] leading-snug font-bold text-white">{card.title}</h3>
							<p className="mt-2 text-[15px] leading-relaxed text-[#e2e8f0]">{card.body}</p>
						</div>
					</div>
				</li>
			))}
		</ul>
	);
}
