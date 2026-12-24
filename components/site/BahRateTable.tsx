import {
	CAMP_PENDLETON_BAH_2027,
	CAMP_PENDLETON_BAH_SOURCE,
	formatBahChange,
	formatBahDollars,
	type CampPendletonBahRow,
} from "@/lib/campPendletonBah2027";

function RateCell({ amount2027, amount2026 }: { amount2027: number; amount2026: number }) {
	return (
		<div>
			<p className="font-bold text-white">{formatBahDollars(amount2027)}</p>
			<p className="mt-0.5 text-[13px] leading-snug text-[#cbd5e1]">
				{formatBahChange(amount2027, amount2026)} vs 2026 {formatBahDollars(amount2026)}
			</p>
		</div>
	);
}

function MobileRateCard({ row }: { row: CampPendletonBahRow }) {
	return (
		<li className="rounded-[16px] border border-[#2b4568] bg-[#101c2e] p-4">
			<p className="text-[16px] font-bold text-white">{row.grade}</p>
			<div className="mt-3 grid gap-3">
				<div>
					<p className="text-[12px] font-semibold tracking-[0.12em] text-[#38bdf8] uppercase">With dependents</p>
					<div className="mt-1">
						<RateCell amount2027={row.withDependents2027} amount2026={row.withDependents2026} />
					</div>
				</div>
				<div>
					<p className="text-[12px] font-semibold tracking-[0.12em] text-[#38bdf8] uppercase">Without dependents</p>
					<div className="mt-1">
						<RateCell amount2027={row.withoutDependents2027} amount2026={row.withoutDependents2026} />
					</div>
				</div>
			</div>
		</li>
	);
}

export default function BahRateTable() {
	return (
		<div className="mt-4">
			<ul className="grid gap-3 md:hidden">
				{CAMP_PENDLETON_BAH_2027.map((row) => (
					<MobileRateCard key={row.grade} row={row} />
				))}
			</ul>
			<div className="hidden overflow-x-auto rounded-[16px] border border-[#2b4568] md:block">
				<table className="min-w-full border-collapse text-left text-[14px]">
					<caption className="sr-only">2027 Camp Pendleton CA024 BAH rates with and without dependents, and the change from 2026</caption>
					<thead className="bg-[#101c2e] text-[12px] font-semibold tracking-[0.08em] text-[#38bdf8] uppercase">
						<tr>
							<th scope="col" className="px-3 py-3 font-semibold">
								Pay grade
							</th>
							<th scope="col" className="px-3 py-3 font-semibold">
								With dependents
							</th>
							<th scope="col" className="px-3 py-3 font-semibold">
								Without dependents
							</th>
						</tr>
					</thead>
					<tbody>
						{CAMP_PENDLETON_BAH_2027.map((row) => (
							<tr key={row.grade} className="border-t border-[#2b4568] bg-[#172840]">
								<th scope="row" className="px-3 py-3 align-top font-bold whitespace-nowrap text-white">
									{row.grade}
								</th>
								<td className="px-3 py-3 align-top">
									<RateCell amount2027={row.withDependents2027} amount2026={row.withDependents2026} />
								</td>
								<td className="px-3 py-3 align-top">
									<RateCell amount2027={row.withoutDependents2027} amount2026={row.withoutDependents2026} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p className="mt-3 text-[13px] leading-relaxed text-[#cbd5e1]">{CAMP_PENDLETON_BAH_SOURCE}</p>
		</div>
	);
}
