"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ANDROID_PACKAGE_FALLBACK, appStoreUrl, isIphoneSafari, isPhoneUserAgent, playStoreUrl, resolveAndroidPackage, resolveIosAppStoreId } from "@/lib/appBar";

const DISMISS_KEY = "hf_get_app_dismissed";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

type StoreLink = { href: string; label: string };

function storeLink(userAgent: string, preview: boolean): StoreLink | null {
	if (preview) {
		const android = /Android/i.test(userAgent);
		return android
			? { href: playStoreUrl(ANDROID_PACKAGE_FALLBACK), label: "Get" }
			: { href: appStoreUrl("000000000"), label: "Get" };
	}
	if (/Android/i.test(userAgent)) {
		const pkg = resolveAndroidPackage(process.env.NEXT_PUBLIC_ANDROID_PACKAGE);
		return pkg ? { href: playStoreUrl(pkg), label: "Get" } : null;
	}
	const iosId = resolveIosAppStoreId(process.env.NEXT_PUBLIC_IOS_APP_STORE_ID);
	return iosId ? { href: appStoreUrl(iosId), label: "Get" } : null;
}

export default function GetTheAppBar() {
	const pathname = usePathname() || "/";
	const params = useSearchParams();
	const preview = params.get("hf_appbar") === "preview";
	const [link, setLink] = useState<StoreLink | null>(null);

	useEffect(() => {
		const userAgent = navigator.userAgent;
		if (!isPhoneUserAgent(userAgent)) return;
		if (!preview && isIphoneSafari(userAgent)) return;
		if (!preview) {
			try {
				const dismissed = Number(localStorage.getItem(DISMISS_KEY) || "0");
				if (dismissed && Date.now() - dismissed < THIRTY_DAYS) return;
			} catch {
				// Show the bar if storage is blocked.
			}
		}
		setLink(storeLink(userAgent, preview));
	}, [preview]);

	if (!link || pathname === "/chat" || pathname.startsWith("/chat/") || pathname === "/report" || pathname.startsWith("/report/") || pathname === "/r" || pathname.startsWith("/r/") || pathname === "/market-analysis" || pathname.startsWith("/market-analysis/") || /^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(pathname)) return null;

	return (
		<div className="flex items-center gap-3 border-b border-[rgba(20,35,58,0.14)] bg-white px-3 py-2 text-[#14233a]">
			<img src="/icons/homefront_icon-red-192.png" alt="" width={40} height={40} className="h-10 w-10 rounded-lg" />
			<p className="min-w-0 flex-1 text-sm font-bold leading-tight">Get the HomeFront app</p>
			<a href={link.href} className="inline-flex min-h-11 items-center rounded-full bg-[#1f6fa8] px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]">
				{link.label}
			</a>
			<button
				type="button"
				aria-label="Dismiss app bar"
				className="inline-flex min-h-11 min-w-11 items-center justify-center text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
				onClick={() => {
					try {
						localStorage.setItem(DISMISS_KEY, String(Date.now()));
					} catch {
						// Hiding it for this view is enough.
					}
					setLink(null);
				}}
			>
				×
			</button>
		</div>
	);
}
