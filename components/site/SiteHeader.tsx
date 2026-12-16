"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { homeDisplay } from "./homeFont";

type LogoId = "a" | "b" | "c" | "d";

function subscribeLogo(onStoreChange: () => void) {
	window.addEventListener("popstate", onStoreChange);
	return () => window.removeEventListener("popstate", onStoreChange);
}

function logoOnClient(): LogoId | null {
	const value = new URLSearchParams(window.location.search).get("logo");
	if (value === "a" || value === "b" || value === "c" || value === "d") return value;
	return null;
}

const LOGO_WIDTH = 72;
const LOGO_HEIGHT = 66;

const LINKS = [
	{ href: "/buying", label: "Buy" },
	{ href: "/sell", label: "Sell" },
	{ href: "/military-va", label: "Military & VA" },
	{ href: "/areas", label: "Areas" },
	{ href: "/team", label: "Team" },
	{ href: "/about", label: "About" },
];

function HeaderLogo({ id }: { id: LogoId | null }) {
	const box = { width: LOGO_WIDTH, height: LOGO_HEIGHT };
	if (id === "a") {
		return (
			<span className={`${homeDisplay.className} flex flex-col items-start text-white`}>
				<span className="text-[22px] leading-[1.2] tracking-[-0.03em]">HomeFront</span>
				<span className="mt-1 text-[9px] leading-none tracking-[0.28em]">REALTY GROUP</span>
			</span>
		);
	}
	if (id === "b") {
		return (
			<span className="inline-flex items-center gap-2 text-white">
				<Image src="/homefront-crest-white.png" alt="" aria-hidden width={955} height={473} sizes="56px" style={{ width: 56, height: 28 }} />
				<span className={`${homeDisplay.className} text-[18px] leading-[1.2] tracking-[-0.03em]`}>HomeFront</span>
			</span>
		);
	}
	if (id === "c" || id === "d") {
		return (
			<span className={id === "c" ? "inline-flex rounded-lg bg-white px-1.5 py-1" : "inline-flex"}>
				<Image src="/homefront-badge.png" alt="HomeFront" width={1035} height={945} sizes={`${LOGO_WIDTH}px`} style={box} />
			</span>
		);
	}
	return <Image src="/homefront-badge-white.png" alt="HomeFront" width={1035} height={945} sizes={`${LOGO_WIDTH}px`} style={box} />;
}

export default function SiteHeader({ overlay = false, locked = false, dense = false }: { overlay?: boolean; locked?: boolean; dense?: boolean }) {
	const [open, setOpen] = useState(false);
	const logo = useSyncExternalStore(subscribeLogo, logoOnClient, () => null);
	const solidBar = overlay && logo === "d";
	const bar = solidBar
		? "absolute inset-x-0 top-0 z-30 overflow-visible border-b border-[rgba(20,35,58,0.08)] bg-white text-[#14233a]"
		: overlay
			? "absolute inset-x-0 top-0 z-30 overflow-visible text-white"
			: "sticky top-0 z-30 border-b border-[rgba(20,35,58,0.14)] bg-white text-[#14233a]";
	const pad = solidBar
		? "min-h-[108px] px-4 pt-[max(1.35rem,env(safe-area-inset-top))] pb-4 md:px-8 md:py-5"
		: overlay
			? "min-h-[96px] px-4 pt-[max(1.75rem,env(safe-area-inset-top))] pb-3 md:px-8 md:pt-8"
			: dense
				? "px-4 py-1 md:px-8 md:py-3"
				: "px-4 py-3 md:px-8";
	const link = overlay && !solidBar ? "text-white/95 hover:text-white" : "text-[#14233a] hover:text-[#1f6fa8]";
	const menuButton = solidBar || !overlay
		? "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(20,35,58,0.14)] md:hidden"
		: "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 md:hidden";
	return (
		<header className={bar}>
			<div className={`mx-auto flex max-w-6xl items-center gap-3 ${pad}`}>
				{locked ? null : (
					<button
						type="button"
						className={menuButton}
						aria-expanded={open}
						aria-label={open ? "Close menu" : "Open menu"}
						onClick={() => setOpen((value) => !value)}
					>
						<span aria-hidden="true">{open ? "×" : "☰"}</span>
					</button>
				)}
				{overlay ? (
					locked ? (
						<HeaderLogo id={logo} />
					) : (
						<Link href="/" className="inline-flex shrink-0 items-center" aria-label={logo === "a" || logo === "b" ? "HomeFront" : undefined}>
							<HeaderLogo id={logo} />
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
				<nav aria-label="Mobile" className={overlay && !solidBar ? "border-t border-white/20 bg-[#080c14] px-4 py-2 md:hidden" : "border-t border-[rgba(20,35,58,0.14)] bg-white px-4 py-2 md:hidden"}>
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
