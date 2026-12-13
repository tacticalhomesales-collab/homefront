import type { ReactNode } from "react";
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
		<div className="relative min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader overlay={overlay} locked={locked} />
			{children}
			<SiteFooter />
		</div>
	);
}
