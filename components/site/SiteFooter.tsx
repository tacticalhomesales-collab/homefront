"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SdmlsDisclaimer from "@/components/idx/SdmlsDisclaimer";
import FooterSocial from "./FooterSocial";

function hideMortgageTeaser(pathname: string): boolean {
	return pathname === "/consultation" || pathname.startsWith("/consultation/") || pathname === "/contact/realtor" || pathname.startsWith("/contact/realtor/");
}

export default function SiteFooter() {
	const pathname = usePathname() || "";
	const adLanding = hideMortgageTeaser(pathname);
	const showMortgageTeaser = !adLanding;
	const home = pathname === "/";
	return (
		<footer className={`bg-[#101c2e] px-4 pb-28 text-center text-white/80 md:px-8 ${home ? "pt-3" : "pt-8"}`}>
			<div className="mx-auto max-w-6xl">
				<div className={`mx-auto inline-block bg-white ${home ? "rounded-xl px-2 py-1.5" : "rounded-2xl px-4 py-3"}`}>
					<Image
						src="/photos/stemmerman-realty.png"
						alt="Stemmerman Realty Group"
						width={960}
						height={241}
						className={`mx-auto h-auto ${home ? "w-[156px]" : "w-[240px]"}`}
					/>
				</div>
				<p className={`${home ? "mt-2" : "mt-4"} text-sm font-semibold leading-relaxed text-white`}>
					HomeFront Realty Group · Kienan Wubs, REALTOR® · DRE #02044387 · Brokered by Stemmerman Realty Group, DRE #02160224
				</p>
				<p className="mt-2 text-xs">Equal Housing Opportunity</p>
				<FooterSocial />
				{showMortgageTeaser ? <p className="mt-2 text-xs">Coming in 2027: mortgage services.</p> : null}
				<nav aria-label="Footer" className="mt-3 flex flex-wrap items-center justify-center text-sm">
					<span className="inline-flex items-center">
						<Link href="/team" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Team</Link>
					</span>
					<span className="inline-flex items-center">
						<span aria-hidden="true">·</span>
						<Link href="/areas" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Areas</Link>
					</span>
					<span className="inline-flex items-center">
						<span aria-hidden="true">·</span>
						<Link href="/blog" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Market Brief</Link>
					</span>
					<span className="inline-flex items-center">
						<span aria-hidden="true">·</span>
						<Link href="/privacy-policy" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Privacy</Link>
					</span>
					<span className="inline-flex items-center">
						<span aria-hidden="true">·</span>
						<Link href="/terms" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">Terms</Link>
					</span>
					{adLanding ? null : (
						<span className="inline-flex items-center">
							<span aria-hidden="true">·</span>
							<Link href="/va-assumable-loans" className="inline-flex min-h-11 items-center px-3 text-white underline underline-offset-2">VA assumable loans</Link>
						</span>
					)}
				</nav>
				{home && !adLanding ? <SdmlsDisclaimer /> : null}
			</div>
		</footer>
	);
}
