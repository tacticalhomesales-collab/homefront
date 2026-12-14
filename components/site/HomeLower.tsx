import { Suspense } from "react";
import Link from "next/link";
import { QUALIFY_AREAS } from "@/lib/qualify/match";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import MortgageTeaser from "./MortgageTeaser";
import TeamSection from "./TeamSection";
import TrustStrip from "./TrustStrip";

/** Static homepage sections. The step form stays in the client card above this. */
export default function HomeLower() {
	return (
		<>
			<div className="mt-3 grid grid-cols-3 gap-2">
				<Tile href="/buying" label="Homes for sale" />
				<Tile href="/sell" label="Home value" />
				<Tile href="/market-report" label="Market report" />
			</div>
			<TrustStrip />
			<article className="mt-6 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
				<h2 className="text-lg font-bold">{HERO_SAVINGS_TITLE}</h2>
				<p className="mt-2 text-sm leading-relaxed text-[#3e5166]">{HERO_SAVINGS_BODY}</p>
				<Link href="/find-programs" className="mt-3 flex min-h-[52px] items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">See if you qualify</Link>
				<p className="mt-3 text-xs leading-relaxed text-[#3e5166]">{HERO_SAVINGS_FINE}</p>
			</article>
			<section className="mt-8 rounded-[18px] bg-white p-4 shadow-[0_10px_28px_rgba(20,35,58,0.1)]">
				<h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#14233a]">Areas we serve</h2>
				<div className="mt-3 flex flex-wrap gap-2">
					{QUALIFY_AREAS.map((city) => (
						<Link key={city.id} href={city.path} className="inline-flex min-h-11 items-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white px-3 text-[13px] font-bold">
							{city.name}
						</Link>
					))}
				</div>
			</section>
			<div className="mt-8">
				<Suspense fallback={null}>
					<MortgageTeaser />
				</Suspense>
				<TeamSection />
			</div>
		</>
	);
}

function Tile({ href, label }: { href: string; label: string }) {
	return (
		<Link href={href} className="flex min-h-[68px] flex-col items-center justify-center rounded-[14px] border border-[rgba(20,35,58,0.14)] bg-white px-2 text-center text-[11px] font-bold">
			{label}
		</Link>
	);
}
