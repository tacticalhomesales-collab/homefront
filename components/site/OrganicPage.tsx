import type { ReactNode } from "react";
import Link from "next/link";
import { homeDisplay } from "./homeFont";
import NavyPageClass from "./NavyPageClass";
import SiteHeader from "./SiteHeader";

/** Option 3 navy shell for organic blog and Neighbor News pages. */
export default function OrganicPage({ children }: { children: ReactNode }) {
	return (
		<div
			className={`${homeDisplay.variable} hf-site hf-navy-site relative min-h-screen bg-[#101c2e] text-white`}
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
		>
			<NavyPageClass />
			<SiteHeader locked homeLink />
			{children}
			<footer className="px-4 pb-28 text-center text-xs leading-relaxed text-white/80">
				<p>Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224</p>
				<p className="mt-2">
					<Link href="/blog" className="underline underline-offset-2 hover:text-white">
						Market Brief
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/areas" className="underline underline-offset-2 hover:text-white">
						Areas
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/neighbor-news" className="underline underline-offset-2 hover:text-white">
						Neighbor News
					</Link>
				</p>
			</footer>
		</div>
	);
}
