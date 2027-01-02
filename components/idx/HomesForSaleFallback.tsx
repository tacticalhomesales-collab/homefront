"use client";

import { useEffect } from "react";

function embedHasContent(embed: Element | null): boolean {
	if (!embed) return false;
	const host = embed.querySelector(".ihf-container");
	if (!host) return false;
	const root = host.shadowRoot;
	if (root) {
		return Boolean(root.querySelector("input, button, a, img, select"));
	}
	return host.childElementCount > 0 || Boolean((host.textContent || "").trim());
}

/** If Kestrel does not mount search on this path, send the visitor to the default IDX listings page. */
export default function HomesForSaleFallback({ href }: { href: string }) {
	useEffect(() => {
		const timer = window.setTimeout(() => {
			const embed = document.querySelector("[data-hf-idx-embed]");
			if (!embedHasContent(embed)) window.location.replace(href);
		}, 4000);
		return () => window.clearTimeout(timer);
	}, [href]);
	return null;
}
