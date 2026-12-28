export const REPORT_HOME_PILL_CLASS =
	"inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#0284c7] px-3.5 py-2 text-sm font-bold text-white whitespace-nowrap shadow-[0_8px_20px_rgba(2,132,199,0.45)] ring-1 ring-white/35 hover:bg-[#0369a1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function ReportHomeHouseIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
			<path d="M12 3.15 3.4 10.3a1 1 0 0 0 1.28 1.54L6 10.86V19a1 1 0 0 0 1 1h3.15v-5.1h3.7V20H17a1 1 0 0 0 1-1v-8.14l1.32.98a1 1 0 1 0 1.28-1.54L12 3.15Z" />
		</svg>
	);
}

export default function ReportFloatingHome({
	street,
	locality,
}: {
	street: string;
	locality: string;
}) {
	return (
		<div className="pointer-events-none fixed inset-x-0 top-0 z-30 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pr-[calc(1rem+env(safe-area-inset-right))] pl-[calc(1rem+env(safe-area-inset-left))]">
			<div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-0.5 pb-1 sm:gap-3">
				<span className="h-9 w-9 shrink-0" aria-hidden="true" />
				<div className="invisible min-w-0 flex-1" aria-hidden="true">
					<p className="text-[11px] font-semibold uppercase tracking-[0.14em]">Market Analysis</p>
					<p className="mt-0.5 break-words text-[21px] font-semibold leading-snug">{street}</p>
					{locality ? <p className="mt-0.5 break-words text-[13px] leading-snug">{locality}</p> : null}
				</div>
				{/* Full document navigation leaves the pdf.js viewer without a client-side transition. */}
				{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
				<a href="/" className={`pointer-events-auto ml-auto ${REPORT_HOME_PILL_CLASS}`}>
					<ReportHomeHouseIcon />
					Home
				</a>
			</div>
		</div>
	);
}
