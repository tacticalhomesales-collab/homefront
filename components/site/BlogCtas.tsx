import Link from "next/link";
import HomeWorthCta from "./HomeWorthCta";

export default function BlogCtas({
	variant = "default",
	note,
}: {
	variant?: "default" | "pcs" | "buyer" | "seller";
	note?: string;
}) {
	if (variant === "buyer") {
		return (
			<div className="mt-8">
				{note ? <p className="text-base leading-relaxed text-[#e2e8f0]">{note}</p> : null}
				<HomeWorthCta label="Request a buyer consultation" href="/consultation?offer=buyer" />
				<Link
					href="/buying"
					className="mt-3 flex min-h-12 w-full items-center justify-center rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 text-base font-bold text-white"
				>
					Tell us what you are looking for
				</Link>
				<p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">
					<Link href="/real-estate/fallbrook" className="inline-flex min-h-11 items-center font-semibold text-[#38bdf8] underline underline-offset-2">
						Fallbrook area guide
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/buying" className="inline-flex min-h-11 items-center font-semibold text-[#38bdf8] underline underline-offset-2">
						Buying with HomeFront
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/consultation?offer=buyer" className="inline-flex min-h-11 items-center font-semibold text-[#38bdf8] underline underline-offset-2">
						Buyer consultation
					</Link>
				</p>
			</div>
		);
	}

	if (variant === "seller") {
		return (
			<div className="mt-8">
				<HomeWorthCta label="Get your instant home estimate" href="/consultation?offer=seller" />
				{note ? <p className="mt-3 text-base leading-relaxed text-[#e2e8f0]">{note}</p> : null}
				<p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">
					<Link
						href="/blog/how-does-selling-a-home-in-fallbrook-or-north-county-work"
						className="inline-flex min-h-11 items-center font-semibold text-[#38bdf8] underline underline-offset-2"
					>
						How selling a home works
					</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/market-report" className="inline-flex min-h-11 items-center font-semibold text-[#38bdf8] underline underline-offset-2">
						North County market update
					</Link>
				</p>
			</div>
		);
	}

	if (variant === "pcs") {
		return (
			<div className="mt-8">
				<HomeWorthCta label="Talk through a 2027 PCS purchase" href="/consultation?offer=pcs" />
				<Link
					href="/buying"
					className="mt-3 flex min-h-12 w-full items-center justify-center rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 text-base font-bold text-white"
				>
					See homes with HomeFront
				</Link>
			</div>
		);
	}

	return (
		<div className="mt-8">
			<HomeWorthCta label="Get your instant home estimate" href="/consultation?offer=seller" />
			<Link
				href="/buying"
				className="mt-3 flex min-h-12 w-full items-center justify-center rounded-[16px] border border-[#2b4568] bg-[#172840] px-4 text-base font-bold text-white"
			>
				Buy with us
			</Link>
		</div>
	);
}
