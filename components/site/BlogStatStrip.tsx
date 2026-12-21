import type { BlogStat } from "@/lib/blogPosts";

export default function BlogStatStrip({ stats }: { stats: BlogStat[] }) {
	return (
		<ul className="mt-4 grid grid-cols-3 gap-2">
			{stats.map((stat, index) => (
				<li key={stat.label} className="min-w-0 rounded-[14px] border border-[#2b4568] bg-[#172840] px-2 py-2 sm:px-3 sm:py-3">
					<p className={`text-[13px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[18px] ${index === 2 ? "text-[#fbbf24]" : "text-[#38bdf8]"}`}>
						{stat.value}
					</p>
					<p className="mt-1 text-[10px] leading-snug font-semibold tracking-[0.03em] text-[#cbd5e1] uppercase sm:text-[12px]">{stat.label}</p>
				</li>
			))}
		</ul>
	);
}
