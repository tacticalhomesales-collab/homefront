"use client";

import Link from "next/link";
import { useState } from "react";
import { homeDisplay } from "./homeFont";

const LINKS = [
	{ href: "/buying", label: "Buy" },
	{ href: "/sell", label: "Sell" },
	{ href: "/military-va", label: "Military & VA" },
	{ href: "/areas", label: "Areas" },
	{ href: "/team", label: "Team" },
	{ href: "/about", label: "About" },
];

export default function SiteHeader({ overlay = false, locked = false, dense = false }: { overlay?: boolean; locked?: boolean; dense?: boolean }) {
	const [open, setOpen] = useState(false);
	const bar = overlay
		? "absolute inset-x-0 top-0 z-30 text-white"
		: "sticky top-0 z-30 border-b border-[rgba(20,35,58,0.14)] bg-white text-[#14233a]";
	const pad = dense ? "px-4 py-1 md:px-8 md:py-3" : overlay ? "px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:px-8 md:py-5" : "px-4 py-3 md:px-8";
	const link = overlay ? "text-white/95 hover:text-white" : "text-[#14233a] hover:text-[#1f6fa8]";
	return (
		<header className={bar}>
			<div className={`mx-auto flex max-w-6xl items-center gap-2 ${pad}`}>
				{locked ? null : (
					<button
						type="button"
						className={overlay ? "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 md:hidden" : "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] md:hidden"}
						aria-expanded={open}
						aria-label={open ? "Close menu" : "Open menu"}
						onClick={() => setOpen((value) => !value)}
					>
						<span aria-hidden="true">{open ? "×" : "☰"}</span>
					</button>
				)}
				{overlay ? (
					locked ? (
						<span className={`${homeDisplay.className} text-[22px] leading-none tracking-[-0.03em] text-white`}>HomeFront</span>
					) : (
						<Link href="/" aria-label="HomeFront" className={`${homeDisplay.className} inline-flex shrink-0 items-center text-[22px] leading-none tracking-[-0.03em] text-white`}>
							HomeFront
						</Link>
					)
				) : locked ? (
					<span className="text-sm font-bold tracking-wide">HomeFront</span>
				) : (
					<Link href="/" className="text-sm font-bold tracking-wide">
						HomeFront
					</Link>
				)}
				{locked ? null : (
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
				<nav aria-label="Mobile" className={overlay ? "border-t border-white/20 bg-[#080c14] px-4 py-2 md:hidden" : "border-t border-[rgba(20,35,58,0.14)] bg-white px-4 py-2 md:hidden"}>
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
