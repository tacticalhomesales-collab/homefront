"use client";

import { useEffect, useRef } from "react";

declare global {
	interface Window {
		ihfKestrel?: {
			config?: Record<string, unknown>;
			render?: (options?: unknown) => Node;
		};
	}
}

function kestrelReady(): boolean {
	return typeof window.ihfKestrel?.render === "function";
}

/**
 * Runs an exact iHomefinder embed or widget script in place.
 * The script tag is created in the DOM so document.currentScript works.
 */
export default function IdxEmbed({
	code,
	className,
}: {
	code: string;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const container = ref.current;
		const scriptText = code;
		if (!container || !scriptText.trim()) return;

		let cancelled = false;
		let tries = 0;
		let timer = 0;

		const inject = () => {
			if (cancelled || !ref.current) return;
			ref.current.replaceChildren();
			const script = document.createElement("script");
			script.text = scriptText;
			ref.current.appendChild(script);
		};

		const waitForKestrel = () => {
			if (cancelled) return;
			if (kestrelReady() || tries >= 120) {
				inject();
				return;
			}
			tries += 1;
			timer = window.setTimeout(waitForKestrel, 50);
		};

		waitForKestrel();
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
			container.replaceChildren();
		};
	}, [code]);

	if (!code.trim()) return null;

	return <div ref={ref} className={className} data-hf-idx-embed="" data-hf-chat-obstacle="" />;
}
