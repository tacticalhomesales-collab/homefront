import Image from "next/image";

/** Server-rendered hero so the LCP photo is not recreated when the form hydrates. */
export default function HomeHero() {
	return (
		<section className="relative h-[220px] md:h-[420px]">
			<Image src="/photos/hero-d3.jpg" alt="" fill priority sizes="(max-width: 768px) 100vw, 1152px" className="object-cover object-[center_68%]" />
			<div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[rgba(14,28,51,0.38)] to-transparent md:h-24" />
			<div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-transparent to-[rgba(8,12,20,0.84)] px-4 pb-12 pt-8 md:px-8 md:pb-20 md:pt-16">
				<div className="mx-auto max-w-6xl">
					<h1 className="max-w-xl text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-white md:text-5xl" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}>
						Your Home Plan Starts Here
					</h1>
				</div>
			</div>
		</section>
	);
}
