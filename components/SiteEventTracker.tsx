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

	useEffect(() => {
		prepareContactTracking();
		logSiteEvent("page_view");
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
