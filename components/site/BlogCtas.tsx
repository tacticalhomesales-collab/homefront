import Link from "next/link";
import HomeWorthCta from "./HomeWorthCta";

export default function BlogCtas({ variant = "default" }: { variant?: "default" | "pcs" }) {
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
