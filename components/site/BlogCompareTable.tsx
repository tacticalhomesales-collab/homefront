import type { BlogComparison } from "@/lib/blogPosts";

export default function BlogCompareTable({ comparison }: { comparison: BlogComparison }) {
	return (
		<section className="mt-8" aria-labelledby="blog-compare-heading">
			<h2 id="blog-compare-heading" className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white">
				{comparison.heading}
			</h2>
			<ul className="mt-3 grid gap-3 md:hidden">
				{comparison.rows.map((row) => (
					<li key={row.label} className="rounded-[16px] border border-[#2b4568] bg-[#172840] p-4">
						<p className="text-[12px] font-semibold tracking-[0.08em] text-[#38bdf8] uppercase">{row.label}</p>
						<div className="mt-3 grid grid-cols-2 gap-3">
							<div>
								<p className="text-[11px] font-semibold tracking-[0.08em] text-[#cbd5e1] uppercase">{comparison.columns[1]}</p>
								<p className="mt-1 text-[16px] font-bold text-white">{row.fallbrook}</p>
							</div>
							<div>
								<p className="text-[11px] font-semibold tracking-[0.08em] text-[#cbd5e1] uppercase">{comparison.columns[2]}</p>
								<p className="mt-1 text-[16px] font-bold text-white">{row.bonsall}</p>
							</div>
						</div>
					</li>
				))}
			</ul>
			<div className="mt-3 hidden overflow-x-auto rounded-[16px] border border-[#2b4568] bg-[#172840] md:block">
				<table className="w-full border-collapse text-left text-[15px] text-[#e2e8f0]">
					<caption className="sr-only">{comparison.caption}</caption>
					<thead>
						<tr className="border-b border-[#2b4568] text-[12px] font-semibold tracking-[0.08em] text-[#38bdf8] uppercase">
							{comparison.columns.map((column) => (
								<th key={column || "metric"} scope="col" className="px-3 py-3 font-semibold">
									{column}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{comparison.rows.map((row) => (
							<tr key={row.label} className="border-b border-[#2b4568] last:border-b-0">
								<th scope="row" className="px-3 py-3 font-semibold text-white">
									{row.label}
								</th>
								<td className="px-3 py-3">{row.fallbrook}</td>
								<td className="px-3 py-3">{row.bonsall}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">{comparison.caption}</p>
		</section>
	);
}
