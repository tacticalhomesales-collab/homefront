import type { ReactNode } from "react";

export default function LeadFullTerms({
	id,
	children,
}: {
	id: string;
	children: ReactNode;
}) {
	return (
		<div id={id} className="mt-4 scroll-mt-20 px-1 text-center text-[11px] leading-[14px] text-slate-400">
			{children}
		</div>
	);
}
