import type { ReactNode } from "react";
import { homeDisplay } from "./homeFont";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

export default function MarketingPage({
	children,
	overlay = false,
	locked = false,
	homeLink = false,
	surface = "paper",
}: {
	children: ReactNode;
	overlay?: boolean;
	locked?: boolean;
	homeLink?: boolean;
	surface?: "paper" | "navy";
}) {
	const navy = surface === "navy";
	const shell = navy ? "bg-[#101c2e] text-white" : "bg-[#f6f4f0] text-[#14233a]";
	return (
		<div className={`${homeDisplay.variable} hf-site relative min-h-screen ${shell}`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader overlay={overlay} locked={locked} homeLink={homeLink} />
			{children}
			<SiteFooter />
		</div>
	);
}
