import type { ReactNode } from "react";
import { homeDisplay } from "./homeFont";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

export default function MarketingPage({
	children,
	overlay = false,
	locked = false,
}: {
	children: ReactNode;
	overlay?: boolean;
	locked?: boolean;
}) {
	return (
		<div className={`${homeDisplay.variable} hf-site relative min-h-screen bg-[#f6f4f0] text-[#14233a]`} style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader overlay={overlay} locked={locked} />
			{children}
			<SiteFooter />
		</div>
	);
}
