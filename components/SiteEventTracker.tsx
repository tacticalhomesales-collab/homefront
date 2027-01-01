"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { logSiteEvent, prepareContactTracking } from "@/lib/contactTracking";
import {
	claimPageExit,
	noteScrollDepth,
	pageExitDetails,
	pageViewKey,
	shouldTrackPublicPage,
	startPageView,
	type PageViewState,
} from "@/lib/pageEngagement";
import { flushPendingPartialLeads } from "@/lib/partialLeadClient";

function currentHref(): string {
	return window.location.href;
}

function flushPageExit(view: PageViewState | null) {
	flushPendingPartialLeads();
	if (!view || !claimPageExit(view)) return;
	logSiteEvent("page_exit", pageExitDetails(view, performance.now()), { href: view.href });
}

/** Records a page view on each URL, scroll depth and time on page, and the first focus in a form. */
export default function SiteEventTracker() {
	const pathname = usePathname();
	const search = useSearchParams();
	const searchKey = search.toString();
	const startedForms = useRef<WeakSet<Element>>(new WeakSet());
	const viewRef = useRef<PageViewState | null>(null);

	useEffect(() => {
		prepareContactTracking();
		const key = pageViewKey(pathname, searchKey);
		if (viewRef.current && viewRef.current.key !== key) flushPageExit(viewRef.current);
		if (!shouldTrackPublicPage(pathname)) return;
		logSiteEvent("page_view");
	}, [pathname, searchKey]);

	useEffect(() => {
		const key = pageViewKey(pathname, searchKey);
		if (viewRef.current && viewRef.current.key !== key) flushPageExit(viewRef.current);
		if (!shouldTrackPublicPage(pathname)) {
			viewRef.current = null;
			return;
		}
		if (!viewRef.current || viewRef.current.key !== key || viewRef.current.exited) {
			viewRef.current = startPageView(key, currentHref(), performance.now());
		}
		const reportScroll = () => {
			const view = viewRef.current;
			if (!view || view.exited || view.key !== key) return;
			const root = document.documentElement;
			for (const depth of noteScrollDepth(view, window.scrollY, root.scrollHeight, window.innerHeight)) {
				logSiteEvent("scroll_depth", { scroll_depth: depth }, { href: view.href });
			}
		};
		const reportExit = () => {
			flushPageExit(viewRef.current);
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
			if (!shouldTrackPublicPage(window.location.pathname)) return;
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
