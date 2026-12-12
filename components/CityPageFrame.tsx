import type { ReactNode } from "react";

/** Light page shell for the city guides. The site body stays dark everywhere else. */
export default function CityPageFrame({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen bg-[#f6f5f3] text-[#1c1917]">
			<main
				className="mx-auto max-w-3xl overflow-x-hidden px-5 pb-28 pt-7 md:px-8 md:pb-16 md:pt-12"
				style={{ fontFamily: "system-ui, sans-serif", lineHeight: 1.5 }}
			>
				{children}
			</main>
		</div>
	);
}
