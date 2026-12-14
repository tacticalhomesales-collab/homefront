"use client";

import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";

/** Current-site shell for older questionnaire pages. No shield, no dark theme. */
export default function LightFlow({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader />
			<main className="mx-auto max-w-lg px-4 py-4">{children}</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}
