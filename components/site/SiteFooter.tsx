"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GiveBackNote from "./GiveBackNote";

function hideMortgageTeaser(pathname: string): boolean {
	return pathname === "/consultation" || pathname.startsWith("/consultation/") || pathname === "/contact/realtor" || pathname.startsWith("/contact/realtor/");
}

export default function SiteFooter() {
	const pathname = usePathname() || "";
	const adLanding = hideMortgageTeaser(pathname);
	const showMortgageTeaser = !adLanding;
	return (
		<footer className="bg-[#101c2e] px-4 pt-8 pb-28 text-center text-white/80 md:px-8">
			<div className="mx-auto max-w-6xl">
				<div className="mx-auto inline-block rounded-2xl bg-white px-4 py-3">
					<Image src="/photos/stemmerman-realty.png" alt="Stemmerman Realty Group" width={960} height={241} className="mx-auto h-auto w-[240px]" />
				</div>
				<div className="mt-4">
					<GiveBackNote />
				</div>
				<p className="mt-3 text-sm font-semibold leading-relaxed text-white">
					HomeFront Realty Group · Kienan Wubs, REALTOR® · DRE #02044387 · Brokered by Stemmerman Realty Group
				</p>
				<p className="mt-2 text-xs">Equal Housing Opportunity</p>
				{showMortgageTeaser ? <p className="mt-2 text-xs">Coming in 2027: mortgage services.</p> : null}
				<nav aria-label="Footer" className="mt-3 flex flex-wrap items-center justify-center text-sm">
					<Link href="/team" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Team</Link>
					<span aria-hidden="true">·</span>
					<Link href="/privacy-policy" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Privacy</Link>
					<span aria-hidden="true">·</span>
					<Link href="/terms" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Terms</Link>
					{adLanding ? null : (
						<>
							<span aria-hidden="true">·</span>
							<Link href="/va-assumable-loans" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">VA assumable loans</Link>
						</>
					)}
				</nav>
			</div>
		</footer>
	);
}
