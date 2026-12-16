"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { installTawk, isPublicTawkPath, scheduleTawkLoad, setTawkContentClearance, setTawkWidgetDesired, type TawkHost } from "@/lib/tawk";

/**
 * Live chat on public pages. The embed is not in the server HTML.
 * It waits for window load, then the first of idle, 3 seconds, or a scroll / touch / pointer.
 * ?hf_test=1 still loads the widget and does not fire Ads conversion labels.
 */
export default function TawkChat() {
	const pathname = usePathname() || "/";
	const allowed = isPublicTawkPath(pathname);

	useEffect(() => {
		const host = window as TawkHost;
		setTawkWidgetDesired(allowed, host);
		setTawkContentClearance(document, allowed && host.__hfTawkInstalled === true);
		if (!allowed) return;
		return scheduleTawkLoad(host, () => {
			installTawk(host, document);
			setTawkContentClearance(document, true);
		});
	}, [allowed]);

	return null;
}
