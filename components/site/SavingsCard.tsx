import Link from "next/link";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "@/lib/site/roster";
import { FlagWatermark, IconBadge, ShieldStarIcon } from "./HomeIcons";
import { homeDisplay } from "./homeFont";
import "./homeLuxury.css";

const OPTION3_CARD = "relative overflow-hidden rounded-[16px] border border-[#2b4568] bg-[#172840]";
const OPTION3_CTA = "flex min-h-[52px] items-center justify-center rounded-full bg-[#1d6fa5] text-base font-bold text-white";

/** Homepage Veteran & First Responder Savings card. Keep copy and badge identical to main. */
export default function SavingsCard({ className = "" }: { className?: string }) {
	return (
		<article className={`${OPTION3_CARD} p-6 md:p-8 ${className}`.trim()}>
			<FlagWatermark />
			<span className="absolute inset-y-0 left-0 z-10 w-1 bg-[#38bdf8]" aria-hidden="true" />
			<div className="relative z-10">
				<div className="flex items-start gap-3">
					<IconBadge tone="gold">
						<ShieldStarIcon />
					</IconBadge>
					<h2 className={`${homeDisplay.className} hf-section-title hf-on-navy`}>{HERO_SAVINGS_TITLE}</h2>
				</div>
				<p className="mt-4 max-w-3xl text-base leading-relaxed text-white">{HERO_SAVINGS_BODY}</p>
				<Link href="/find-programs" className={`mt-6 max-w-md ${OPTION3_CTA}`}>
					See if you qualify
				</Link>
				<p className="mt-4 max-w-3xl text-xs leading-snug text-[#cbd5e1]">{HERO_SAVINGS_FINE}</p>
			</div>
		</article>
	);
}
