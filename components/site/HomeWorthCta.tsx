import Link from "next/link";

const GOLD_CTA =
	"relative mt-6 flex min-h-12 w-full items-center gap-2.5 overflow-hidden rounded-[16px] border border-[rgba(251,191,36,0.6)] px-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function HomeWorthCta({
	label = "What's Your Home Worth?",
	href = "/consultation?offer=seller",
}: {
	label?: string;
	href?: string;
}) {
	return (
		<Link
			href={href}
			className={GOLD_CTA}
			style={{ background: "linear-gradient(135deg, #2b2a26 0%, #172840 60%)" }}
		>
			<span className="absolute inset-y-0 left-0 w-[3.5px] bg-[#fbbf24]" aria-hidden="true" />
			<span className="min-w-0 flex-1 text-left text-[15px] font-bold leading-tight">{label}</span>
			<span className="shrink-0 text-lg leading-none text-[#fbbf24]" aria-hidden="true">
				→
			</span>
		</Link>
	);
}
