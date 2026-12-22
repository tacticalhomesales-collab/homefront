import { PARTIAL_SAVE_NOTICE } from "@/lib/partialLead";

export default function PartialSaveNotice({ className = "" }: { className?: string }) {
	return (
		<p className={`mt-1.5 text-center text-[11px] leading-[14px] text-slate-400 ${className}`.trim()}>
			{PARTIAL_SAVE_NOTICE}
		</p>
	);
}
