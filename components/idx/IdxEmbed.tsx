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

const QUICK_SEARCH_STYLE_ID = "hf-quick-search-style";

/** Open shadow DOM has no ::part hooks, so restyle the widget from inside our embed host. */
function styleQuickSearchShadow(container: HTMLElement) {
	const host = container.querySelector(".ihf-container");
	const root = host?.shadowRoot;
	if (!root || root.getElementById(QUICK_SEARCH_STYLE_ID)) return Boolean(root);
	const style = document.createElement("style");
	style.id = QUICK_SEARCH_STYLE_ID;
	style.textContent = `
		.quick-search-widget,
		.quick-search-widget .MuiGrid-container,
		.quick-search-location,
		.quick-search-submit-button,
		.MuiFormControl-root,
		.MuiInputBase-root,
		.MuiButton-root {
			width: 100% !important;
			max-width: 100% !important;
			margin-left: 0 !important;
			margin-right: 0 !important;
			box-sizing: border-box !important;
		}
		.quick-search-widget .MuiGrid-container {
			margin: 0 !important;
			width: 100% !important;
		}
		.quick-search-location,
		.quick-search-submit-button {
			padding-left: 0 !important;
			padding-right: 0 !important;
		}
		.MuiFormControl-root,
		.MuiOutlinedInput-root {
			background: #172840 !important;
			border-radius: 12px !important;
		}
		.MuiOutlinedInput-notchedOutline {
			border-color: #2b4568 !important;
			border-radius: 12px !important;
		}
		.MuiButton-contained {
			border-radius: 12px !important;
			width: 100% !important;
		}
	`;
	root.appendChild(style);
	return true;
}

/**
 * Runs an exact iHomefinder embed or widget script in place.
 * The script tag is created in the DOM so document.currentScript works.
 */
export default function IdxEmbed({
	code,
	className,
	quickSearch = false,
}: {
	code: string;
	className?: string;
	quickSearch?: boolean;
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
			if (!quickSearch) return;
			let styleTries = 0;
			const styleWhenReady = () => {
				if (cancelled || !ref.current) return;
				if (styleQuickSearchShadow(ref.current) || styleTries >= 40) return;
				styleTries += 1;
				timer = window.setTimeout(styleWhenReady, 50);
			};
			styleWhenReady();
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
	}, [code, quickSearch]);

	if (!code.trim()) return null;

	return <div ref={ref} className={className} data-hf-idx-embed="" data-hf-chat-obstacle="" />;
}
