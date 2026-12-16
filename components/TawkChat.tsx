"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { logSiteEvent } from "@/lib/contactTracking";
import { installTawk, isPublicTawkPath, scheduleTawkLoad, setTawkWidgetDesired, type TawkHost } from "@/lib/tawk";

/**
 * Live chat on public pages. The embed is not in the server HTML.
 * It waits for window load, then the first of idle, 3 seconds, or a scroll / touch / pointer.
 * ?hf_test=1 still loads the widget. logSiteEvent skips the visit write and does not fire an Ads label.
 */
export default function TawkChat() {
	const pathname = usePathname() || "/";
	const allowed = isPublicTawkPath(pathname);

	useEffect(() => {
		const host = window as TawkHost;
		setTawkWidgetDesired(allowed, host);
		if (!allowed) return;
		return scheduleTawkLoad(host, () => {
			installTawk(host, document, (eventType) => {
				logSiteEvent(eventType);
			});
		});
	}, [allowed]);

	return null;
}
