"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { logSiteEvent, prepareContactTracking } from "@/lib/contactTracking";

/** Records a page view on each URL, and the first focus in a form. */
export default function SiteEventTracker() {
	const pathname = usePathname();
	const search = useSearchParams();
	const searchKey = search.toString();
	const startedForms = useRef<WeakSet<Element>>(new WeakSet());

	const startedKey = useRef("");
	const startedAt = useRef(0);

	useEffect(() => {
		prepareContactTracking();
		logSiteEvent("page_view");
	}, [pathname, searchKey]);

	useEffect(() => {
		const offer = new URLSearchParams(searchKey).get("offer");
		if (pathname !== "/consultation" || (offer !== "buyer" && offer !== "seller")) return;
		const pageKey = `${pathname}|${offer}`;
		if (startedKey.current !== pageKey) {
			startedKey.current = pageKey;
			startedAt.current = performance.now();
		}
		const sentDepths = new Set<number>();
		let exited = false;
		const reportScroll = () => {
			const root = document.documentElement;
			const span = root.scrollHeight - window.innerHeight;
			const ratio = span <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / span));
			const percent = ratio * 100;
			for (const depth of [25, 50, 75, 100] as const) {
				if (sentDepths.has(depth) || percent + 0.5 < depth) continue;
				sentDepths.add(depth);
				logSiteEvent("scroll_depth", { scroll_depth: depth });
			}
		};
		const reportExit = () => {
			if (exited) return;
			exited = true;
			const seconds = Math.max(0, Math.round((performance.now() - startedAt.current) / 1000));
			logSiteEvent("page_exit", { time_on_page_seconds: seconds });
		};
		const onVisibility = () => {
			if (document.visibilityState === "hidden") reportExit();
		};
		reportScroll();
		window.addEventListener("scroll", reportScroll, { passive: true });
		window.addEventListener("pagehide", reportExit);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.removeEventListener("scroll", reportScroll);
			window.removeEventListener("pagehide", reportExit);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [pathname, searchKey]);

	useEffect(() => {
		function onFocusIn(event: FocusEvent) {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const form = target.closest("form");
			if (!form || form.dataset.siteFormStart === "logged" || startedForms.current.has(form)) return;
			startedForms.current.add(form);
			form.dataset.siteFormStart = "logged";
			logSiteEvent("form_start");
		}
		document.addEventListener("focusin", onFocusIn);
		return () => document.removeEventListener("focusin", onFocusIn);
	}, []);

	return null;
}
