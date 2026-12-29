"use client";

import { useEffect, useState, type ComponentType } from "react";

type ChatWindow = Window & {
	__hfChatWanted?: number;
	__hfChatOpen?: () => void;
};

/**
 * Loads the chat behavior after the hero has had a chance to paint.
 * A tap before that still opens the panel as soon as the code arrives.
 */
export default function ChatMount() {
	const [Behavior, setBehavior] = useState<ComponentType | null>(null);

	useEffect(() => {
		let alive = true;
		let started = false;
		const win = window as ChatWindow;
		const start = () => {
			if (!alive) return;
			const path = window.location.pathname;
			if (path === "/report" || path.startsWith("/report/") || path === "/r" || path.startsWith("/r/") || path === "/market-analysis" || path.startsWith("/market-analysis/") || /^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path)) return;
			if (started) {
				if (win.__hfChatWanted && win.__hfChatOpen) win.__hfChatOpen();
				return;
			}
			started = true;
			void import("@/components/ChatLauncher").then((mod) => {
				if (alive) setBehavior(() => mod.default);
			});
		};
		window.addEventListener("hf-chat-open", start);
		let cancel = () => {};
		if (typeof window.requestIdleCallback === "function") {
			const id = window.requestIdleCallback(start, { timeout: 2000 });
			cancel = () => window.cancelIdleCallback(id);
		} else {
			const id = window.setTimeout(start, 1500);
			cancel = () => window.clearTimeout(id);
		}
		return () => {
			alive = false;
			cancel();
			window.removeEventListener("hf-chat-open", start);
		};
	}, []);

	return Behavior ? <Behavior /> : null;
}
