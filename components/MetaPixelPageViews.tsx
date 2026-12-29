"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { readTestMode } from "@/lib/contactTracking";
import { nextMetaPageView, trackMetaPageView } from "@/lib/metaPixel";

function sendPageView(): boolean {
	const fbq = (window as Window & { fbq?: ((...args: unknown[]) => void) & { allowDuplicatePageViews?: boolean } }).fbq;
	if (typeof fbq !== "function") return false;
	trackMetaPageView(fbq);
	return true;
}

/** One PageView per client-side URL change. The root-layout snippet covers the first load. */
export default function MetaPixelPageViews() {
	const pathname = usePathname();
	const searchKey = useSearchParams().toString();
	const previousUrl = useRef<string | null>(null);

	useEffect(() => {
		const test = readTestMode();
		const url = searchKey ? `${pathname}?${searchKey}` : pathname;
		const decision = nextMetaPageView(previousUrl.current, url);
		previousUrl.current = decision.previousUrl;
		if (!decision.track || test) return;
		if (pathname === "/report" || (pathname || "").startsWith("/report/") || pathname === "/r" || (pathname || "").startsWith("/r/") || pathname === "/market-analysis" || (pathname || "").startsWith("/market-analysis/") || /^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(pathname || "")) return;

		if (sendPageView()) return;
		const timer = window.setInterval(() => {
			if (sendPageView()) window.clearInterval(timer);
		}, 200);
		const stop = window.setTimeout(() => window.clearInterval(timer), 5000);
		return () => {
			window.clearInterval(timer);
			window.clearTimeout(stop);
		};
	}, [pathname, searchKey]);

	return null;
}
