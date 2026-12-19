import type { ReactNode } from "react";
import Image from "next/image";
import NavyPageClass from "@/components/site/NavyPageClass";
import SiteHeader from "@/components/site/SiteHeader";

/** City guide shell matched to the Option 3 navy system. */
export default function CityPageFrame({
	headline,
	lede,
	children,
}: {
	headline: string;
	lede: string;
	children: ReactNode;
}) {
	return (
		<div className="relative min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader overlay locked homeLink />
			<section className="relative h-[300px] md:h-[380px]">
				<Image
					src="/photos/hero-d3.jpg"
					alt=""
					fill
					priority
					sizes="100vw"
					className="object-cover object-[center_68%]"
				/>
				<div className="pointer-events-none absolute inset-x-0 top-0 h-[88px] bg-gradient-to-b from-[rgba(14,28,51,0.38)] to-transparent" />
				<div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-transparent via-[rgba(8,12,20,0.35)] to-[rgba(16,28,46,0.92)] px-4 pb-16 pt-20 md:px-8">
					<div className="mx-auto max-w-3xl">
						<h1 className="max-w-xl text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-white md:text-[40px]" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}>
							{headline}
						</h1>
						<p className="mt-2 max-w-xl text-[15px] leading-snug text-white/95" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.75)" }}>
							{lede}
						</p>
					</div>
				</div>
			</section>
			<main className="hf-site hf-navy-site relative z-10 mx-auto -mt-10 max-w-3xl px-4 pb-16 md:px-8">
				{children}
			</main>
		</div>
	);
}
