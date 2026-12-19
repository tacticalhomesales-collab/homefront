import { GIVE_BACK_LINE } from "@/lib/giveBack";

/** Footer give-back line. Sits above the DRE credit on public pages. */
export default function GiveBackNote({ className = "" }: { className?: string }) {
	return (
		<p
			className={`mx-auto inline-flex max-w-full items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-3 py-1.5 text-center text-[11px] font-semibold leading-snug text-[#fbbf24] sm:text-[12px] ${className}`.trim()}
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
		>
			{GIVE_BACK_LINE}
		</p>
	);
}
