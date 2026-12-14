import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
	return (
		<footer className="border-t border-[rgba(20,35,58,0.14)] px-4 py-8 text-center text-[#3e5166] md:px-8">
			<div className="mx-auto max-w-6xl">
				<p className="text-sm font-semibold leading-relaxed text-[#14233a]">
					HomeFront Realty Group · Kienan Wubs, REALTOR® · DRE #02044387 · Brokered by Stemmerman Realty Group
				</p>
				<p className="mt-2 text-xs">Equal Housing Opportunity</p>
				<p className="mt-2 text-xs">Coming in 2027: mortgage services.</p>
				<p className="mt-3 text-sm">
					<Link href="/team" className="underline underline-offset-2">Team</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/privacy-policy" className="underline underline-offset-2">Privacy</Link>
					<span aria-hidden="true"> · </span>
					<Link href="/terms" className="underline underline-offset-2">Terms</Link>
				</p>
				<div className="mt-6 flex items-center justify-end gap-2 text-left">
					<Image src="/photos/stemmerman-realty.png" alt="Stemmerman Realty Group" width={960} height={241} sizes="88px" className="h-auto w-[88px]" />
					<p className="max-w-[9.5rem] text-[10px] leading-snug text-[#3e5166]">
						Stemmerman Realty Group, Broker DRE #02160224
					</p>
				</div>
			</div>
		</footer>
	);
}
