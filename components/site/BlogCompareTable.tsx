import type { BlogComparison, BlogComparisonRow } from "@/lib/blogPosts";

function comparisonCells(row: BlogComparisonRow): string[] {
	if (row.cells && row.cells.length > 0) return row.cells;
	return [row.fallbrook ?? "", row.bonsall ?? ""];
}

export default function BlogCompareTable({
	comparison,
	showHeading = true,
}: {
	comparison: BlogComparison;
	showHeading?: boolean;
}) {
	const dataColumns = comparison.columns.slice(1);
	const stacked = dataColumns.length > 2;
	return (
		<section className="mt-8" aria-labelledby="blog-compare-heading">
			{showHeading ? (
				<h2 id="blog-compare-heading" className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-white">
					{comparison.heading}
				</h2>
			) : (
				<h3 id="blog-compare-heading" className="sr-only">
					{comparison.heading}
				</h3>
			)}
			<ul className="mt-3 grid gap-3 md:hidden">
				{comparison.rows.map((row) => {
					const cells = comparisonCells(row);
					return (
						<li key={row.label} className="rounded-[16px] border border-[#2b4568] bg-[#172840] p-4">
							<p className="text-[12px] font-semibold tracking-[0.08em] text-[#38bdf8] uppercase">{row.label}</p>
							<div className={`mt-3 grid gap-3 ${stacked ? "" : "grid-cols-2"}`}>
								{cells.map((cell, index) => (
									<div key={`${row.label}-${dataColumns[index] ?? index}`}>
										<p className="text-[11px] font-semibold tracking-[0.08em] text-[#cbd5e1] uppercase">
											{dataColumns[index]}
										</p>
										<p className={`mt-1 leading-snug text-white ${stacked ? "text-[15px] font-medium" : "text-[16px] font-bold"}`}>
											{cell}
										</p>
									</div>
								))}
							</div>
						</li>
					);
				})}
			</ul>
			<div className="mt-3 hidden overflow-x-auto rounded-[16px] border border-[#2b4568] bg-[#172840] md:block">
				<table className="w-full min-w-[36rem] border-collapse text-left text-[15px] text-[#e2e8f0]">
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
								{comparisonCells(row).map((cell, index) => (
									<td key={`${row.label}-${index}`} className="px-3 py-3 align-top">
										{cell}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">{comparison.caption}</p>
		</section>
	);
}
