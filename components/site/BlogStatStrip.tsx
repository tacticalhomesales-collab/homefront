import type { BlogStat } from "@/lib/blogPosts";

export default function BlogStatStrip({ stats }: { stats: BlogStat[] }) {
	return (
		<ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
			{stats.map((stat, index) => (
				<li key={stat.label} className="min-w-0 rounded-[16px] border border-[#2b4568] bg-[#172840] px-3 py-3">
					<p className={`text-[20px] leading-tight font-extrabold tracking-[-0.03em] ${index === 2 ? "text-[#fbbf24]" : "text-[#38bdf8]"}`}>
						{stat.value}
					</p>
					<p className="mt-1 text-[12px] leading-snug font-semibold tracking-[0.04em] text-[#cbd5e1] uppercase">{stat.label}</p>
				</li>
			))}
		</ul>
	);
}
