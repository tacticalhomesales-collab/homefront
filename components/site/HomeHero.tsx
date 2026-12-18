import Image from "next/image";
import { HOME_HEADLINE, HOME_SUBTEXT, HOME_TRUST } from "@/lib/homeIntro";
import HeroActions from "./HeroActions";
import { homeDisplay } from "./homeFont";

function TrustLine({ text }: { text: string }) {
	return (
		<>
			<span className="hf-trust-stars mb-1 block text-[15px] leading-none tracking-[0.18em]" role="img" aria-label="5 star reviews">
				★★★★★
			</span>
			{text}
		</>
	);
}

/** Team photo already on the site. It is not faded in, so it can paint immediately. */
export default function HomeHero() {
	return (
		<section className="hf-hero hf-hero-fit flex flex-col bg-[#101c2e]">
			<div className="mx-auto grid w-full max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(280px,560px)] lg:items-center lg:gap-10 lg:px-8">
				<div className="relative w-full pt-[max(4.25rem,calc(env(safe-area-inset-top)+3rem))] lg:order-2 lg:pt-0">
					<div className="relative aspect-[4/3] w-full overflow-hidden lg:rounded-[20px] lg:shadow-[0_18px_50px_rgba(0,0,0,0.35)]">
						<Image
							src="/photos/team-four.jpg"
							alt="The four members of the HomeFront real estate team"
							fill
							priority
							fetchPriority="high"
							quality={85}
							sizes="(min-width: 1024px) 560px, 100vw"
							className="object-cover object-top"
							style={{ objectFit: "cover", objectPosition: "top" }}
						/>
					</div>
				</div>
				<div className="flex flex-col items-center justify-start bg-[#101c2e] px-5 pt-2 pb-10 text-center md:px-10 md:pt-8 md:pb-16 lg:order-1 lg:items-start lg:bg-transparent lg:px-0 lg:py-16 lg:text-left">
					<div className="mx-auto flex w-full max-w-xl flex-col items-center lg:mx-0 lg:max-w-none lg:items-start">
						<p className="hf-hero-in hf-hero-eyebrow text-[12px] font-semibold tracking-[0.18em] text-white uppercase sm:text-[13px] sm:tracking-[0.22em]">North San Diego County</p>
						<h1
							className={`${homeDisplay.className} hf-lux-slide hf-hero-title mt-2 max-w-[22rem] text-[34px] leading-[1.02] text-white md:mt-4 md:max-w-md md:text-6xl md:leading-[0.98] lg:mt-3 lg:max-w-[12em] lg:text-[42px] lg:leading-[1.05]`}
						>
							{HOME_HEADLINE.split(". ").map((line, index, lines) => (
								<span key={line}>
									{index === 0 ? `${line}.` : line}
									{index < lines.length - 1 ? <br /> : null}
								</span>
							))}
						</h1>
						<p className="hf-hero-in hf-hero-d1 mt-2 max-w-sm text-[14px] leading-snug text-white md:mt-4 md:text-[15px] md:leading-relaxed lg:max-w-md">{HOME_SUBTEXT}</p>
						<p className="hf-hero-in hf-hero-d1 mt-1.5 max-w-sm text-[12px] leading-snug text-white sm:text-[13px] md:mt-3 lg:max-w-md">
							<TrustLine text={HOME_TRUST} />
						</p>
						<HeroActions />
					</div>
				</div>
			</div>
		</section>
	);
}
