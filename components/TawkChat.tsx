"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
	CHAT_OBSTACLE_SELECTOR,
	installTawk,
	isPublicTawkPath,
	openTawkChat,
	pillHitsControl,
	restingPillRect,
	scheduleTawkLoad,
	setTawkWidgetDesired,
	subscribeTawkChatOpen,
	subscribeTawkStatus,
	type Box,
	type TawkHost,
} from "@/lib/tawk";

/**
 * Labeled chat launcher on public pages. The button is in the first paint.
 * Tawk's script still waits for window load, then idle, 3 seconds, or a gesture,
 * unless someone taps the pill first. ?hf_test=1 still loads the chat and does not fire Ads labels.
 */
export default function TawkChat() {
	const pathname = usePathname() || "/";
	const allowed = isPublicTawkPath(pathname);
	const pillRef = useRef<HTMLButtonElement>(null);
	const [away, setAway] = useState(false);
	const [connecting, setConnecting] = useState(false);
	const [chatOpen, setChatOpen] = useState(false);

	useEffect(() => {
		const host = window as TawkHost;
		setTawkWidgetDesired(allowed, host);
		if (!allowed) return;
		return scheduleTawkLoad(host, () => {
			installTawk(host, document);
		});
	}, [allowed]);

	useEffect(() => {
		if (!allowed) return;
		const stopOpen = subscribeTawkChatOpen((open) => {
			setChatOpen(open);
			if (open) setConnecting(false);
		});
		const stopStatus = subscribeTawkStatus(() => setConnecting(false));
		return () => {
			stopOpen();
			stopStatus();
		};
	}, [allowed]);

	useEffect(() => {
		if (!allowed) return;
		const pill = pillRef.current;
		if (!pill) return;
		let frame = 0;
		const check = () => {
			frame = 0;
			const style = getComputedStyle(pill);
			const pillBox = restingPillRect({
				viewportWidth: window.innerWidth,
				viewportHeight: window.innerHeight,
				bottom: Number.parseFloat(style.bottom) || 0,
				right: Number.parseFloat(style.right) || 0,
				width: pill.offsetWidth,
				height: pill.offsetHeight,
			});
			setAway(pillHitsControl(pillBox, visibleObstacleBoxes(pill)));
		};
		const schedule = () => {
			if (frame) return;
			frame = window.requestAnimationFrame(check);
		};
		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule, { passive: true });
		const mutations = new MutationObserver(schedule);
		mutations.observe(document.body, { attributes: true, attributeFilter: ["class", "hidden"] });
		return () => {
			window.cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			mutations.disconnect();
		};
	}, [allowed]);

	if (!allowed) return null;

	const tucked = away || chatOpen;
	const label = connecting ? "Connecting…" : "Chat with us";

	return (
		<button
			ref={pillRef}
			type="button"
			data-hf-chat-pill=""
			data-away={tucked ? "true" : "false"}
			aria-label={connecting ? "Connecting to chat" : "Chat with us"}
			aria-busy={connecting}
			disabled={connecting}
			onClick={() => {
				const result = openTawkChat(window as TawkHost, document);
				if (result === "loading") setConnecting(true);
			}}
			className={`hf-chat-pill fixed right-4 z-[45] inline-flex h-11 max-w-[170px] items-center gap-2 rounded-full bg-[#1f6fa8] px-3.5 text-sm font-bold leading-none text-white shadow-[0_6px_16px_rgba(20,35,58,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a] disabled:cursor-wait disabled:opacity-100 ${tucked ? "hf-chat-pill-away" : ""}`}
		>
			<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="shrink-0">
				<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
			</svg>
			<span className="truncate">{label}</span>
		</button>
	);
}

function visibleObstacleBoxes(pill: HTMLElement): Box[] {
	const view = window;
	const boxes: Box[] = [];
	for (const node of document.querySelectorAll<HTMLElement>(CHAT_OBSTACLE_SELECTOR)) {
		if (node === pill || pill.contains(node) || node.closest("[data-hf-chat-pill]")) continue;
		if (!controlIsVisible(node, view)) continue;
		const rect = node.getBoundingClientRect();
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	return boxes;
}

function controlIsVisible(el: HTMLElement, view: Window): boolean {
	if (el.hidden || el.closest("[hidden]")) return false;
	const style = view.getComputedStyle(el);
	if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
	const rect = el.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}
