"use client";

import Link from "next/link";
import { useState } from "react";
import { IDX_PUBLIC } from "@/lib/ihfKestrel";
import { homeDisplay } from "./homeFont";

const LINKS = [
	...(IDX_PUBLIC ? [{ href: "/homes-for-sale", label: "Search Homes" }] : []),
	{ href: "/buying", label: "Buy" },
	{ href: "/sell", label: "Sell" },
	{ href: "/military-va", label: "Military & VA" },
	{ href: "/blog", label: "Market Brief" },
	{ href: "/team", label: "Team" },
	{ href: "/about", label: "About" },
];

export default function SiteHeader({
	overlay = false,
	locked = false,
	dense = false,
	homeLink = false,
}: {
	overlay?: boolean;
	locked?: boolean;
	dense?: boolean;
	homeLink?: boolean;
}) {
	const [open, setOpen] = useState(false);
	const bar = overlay
		? "absolute inset-x-0 top-0 z-30 text-white"
		: "sticky top-0 z-30 bg-[#101c2e] text-white";
	const pad = dense ? "px-4 py-2 md:px-8 md:py-3" : overlay ? "px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:px-8 md:py-5" : "px-4 py-3 md:px-8";
	const link = "text-white/95 hover:text-white";
	const wordmark = `${homeDisplay.className} inline-flex shrink-0 items-center text-[22px] leading-none tracking-[-0.03em] text-white`;
	return (
		<header className={bar}>
			<div className={`mx-auto flex max-w-6xl items-center gap-2 ${pad}`}>
				{locked ? null : (
					<button
						type="button"
						className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white md:hidden"
						aria-expanded={open}
						aria-label={open ? "Close menu" : "Open menu"}
						onClick={() => setOpen((value) => !value)}
					>
						<span aria-hidden="true">{open ? "×" : "☰"}</span>
					</button>
				)}
				{locked && !homeLink ? (
					<span className={wordmark}>HomeFront</span>
				) : (
					<Link href="/" aria-label="HomeFront home" className={wordmark}>
						HomeFront
					</Link>
				)}
				{homeLink ? (
					<Link href="/" className="ml-auto rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-bold text-white/90 hover:text-white">
						← Home
					</Link>
				) : locked ? null : (
					<nav aria-label="Primary" className="ml-auto hidden items-center gap-5 md:flex">
						{LINKS.map((item) => (
							<Link key={item.href} href={item.href} className={`text-sm font-bold ${link}`}>
								{item.label}
							</Link>
						))}
					</nav>
				)}
			</div>
			{!locked && open ? (
				<nav aria-label="Mobile" className="border-t border-white/20 bg-[#101c2e] px-4 py-2 text-white md:hidden">
					{LINKS.map((item) => (
						<Link key={item.href} href={item.href} className="block py-3 text-base font-bold" onClick={() => setOpen(false)}>
							{item.label}
						</Link>
					))}
				</nav>
			) : null}
		</header>
	);
}
