"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import {
	CHAT_OBSTACLE_SELECTOR,
	isLinkStyledButton,
	isPublicChatPath,
	pillHitsControl,
	restingPillRect,
	type Box,
} from "@/lib/chatPill";
import { readChatSession, writeChatSession } from "@/lib/chatSession";

type PanelProps = {
	onClose: () => void;
	onSeen: (seenAt: string | null) => void;
};

/**
 * Ask a question pill. The panel code loads on the first tap.
 * No Tawk script and no greeting popup.
 */
export default function ChatLauncher() {
	const pathname = usePathname() || "/";
	const allowed = isPublicChatPath(pathname);
	const [away, setAway] = useState(false);
	const [open, setOpen] = useState(false);
	const [unread, setUnread] = useState(false);
	const [Panel, setPanel] = useState<ComponentType<PanelProps> | null>(null);
	const openingRef = useRef(false);

	const onSeen = useCallback((seenAt: string | null) => {
		const session = readChatSession();
		if (!session) {
			setUnread(false);
			return;
		}
		if (seenAt && seenAt !== session.seenAt) writeChatSession({ ...session, seenAt });
		setUnread(false);
	}, []);

	useEffect(() => {
		if (!allowed || open) return;
		const session = readChatSession();
		if (!session) return;
		let alive = true;
		const tick = async () => {
			const current = readChatSession();
			if (!current) return;
			const params = new URLSearchParams({ conversationId: current.conversationId, token: current.visitorToken });
			if (current.seenAt) params.set("since", current.seenAt);
			try {
				const response = await fetch(`/api/chat/messages?${params.toString()}`, { cache: "no-store" });
				const payload = (await response.json().catch(() => null)) as { ok?: boolean; messages?: { sender: string }[] } | null;
				if (!alive || !response.ok || !payload?.ok || !payload.messages) return;
				setUnread(payload.messages.some((message) => message.sender === "agent"));
			} catch {
				// The next poll retries.
			}
		};
		void tick();
		const timer = window.setInterval(() => void tick(), 15000);
		return () => {
			alive = false;
			window.clearInterval(timer);
		};
	}, [allowed, open]);

	useEffect(() => {
		if (!allowed || open) return;
		const pill = document.getElementById("hf-chat-pill");
		if (!pill) return;
		let frame = 0;
		let stopped = false;
		const check = () => {
			frame = 0;
			if (stopped) return;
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
			if (frame || stopped) return;
			frame = window.requestAnimationFrame(() => {
				frame = window.requestAnimationFrame(check);
			});
		};
		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule, { passive: true });
		pill.addEventListener("animationend", schedule);
		const mutations = new MutationObserver(schedule);
		mutations.observe(document.body, { attributes: true, attributeFilter: ["class", "hidden"], subtree: true });
		return () => {
			stopped = true;
			window.cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			pill.removeEventListener("animationend", schedule);
			mutations.disconnect();
		};
	}, [allowed, open]);

	useEffect(() => {
		const pill = document.getElementById("hf-chat-pill");
		if (!pill) return;
		if (!allowed) {
			pill.remove();
			return;
		}
		pill.hidden = open;
		pill.classList.toggle("hf-chat-pill-away", away && !open);
		pill.classList.toggle("hf-chat-has-unread", unread && !open);
		pill.setAttribute("aria-label", unread ? "Ask a question, new reply" : "Ask a question");
		pill.setAttribute("data-away", away ? "true" : "false");
		if (!open) pill.removeAttribute("aria-busy");
	}, [allowed, away, open, unread]);

	useEffect(() => {
		if (!allowed) return;
		const win = window as Window & { __hfChatWanted?: number; __hfChatOpen?: () => void };
		const openPanel = () => {
			if (openingRef.current) return;
			setUnread(false);
			if (Panel) {
				setOpen(true);
				return;
			}
			openingRef.current = true;
			void import("@/components/ChatPanel")
				.then((mod) => {
					setPanel(() => mod.default);
					setOpen(true);
				})
				.finally(() => {
					openingRef.current = false;
				});
		};
		win.__hfChatOpen = openPanel;
		if (win.__hfChatWanted) openPanel();
		return () => {
			if (win.__hfChatOpen === openPanel) delete win.__hfChatOpen;
		};
	}, [Panel, allowed]);

	if (!allowed || !open || !Panel) return null;
	return <Panel onClose={() => setOpen(false)} onSeen={onSeen} />;
}

function visibleObstacleBoxes(pill: HTMLElement): Box[] {
	const boxes: Box[] = [];
	for (const node of document.querySelectorAll<HTMLElement>(CHAT_OBSTACLE_SELECTOR)) {
		if (node === pill || pill.contains(node) || node.closest("[data-hf-chat-pill]")) continue;
		if (node.closest(".hf-sticky-contact-bar, .hf-chat-panel")) continue;
		if (!controlIsVisible(node)) continue;
		if (node.tagName === "A" && !anchorCounts(node)) continue;
		if (node.tagName === "INPUT" && (node as HTMLInputElement).type !== "submit") continue;
		const rect = node.getBoundingClientRect();
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	return boxes;
}

function anchorCounts(el: HTMLElement): boolean {
	const href = el.getAttribute("href") || "";
	if (href.startsWith("tel:") || href.startsWith("sms:") || el.hasAttribute("data-hf-text-us") || el.hasAttribute("data-hf-cta")) return true;
	const style = getComputedStyle(el);
	return isLinkStyledButton({
		fontWeight: style.fontWeight,
		display: style.display,
		borderTopWidth: style.borderTopWidth,
		backgroundColor: style.backgroundColor,
		borderRadius: style.borderTopLeftRadius,
		paddingTop: style.paddingTop,
		paddingBottom: style.paddingBottom,
		height: el.getBoundingClientRect().height,
		inChrome: el.closest("header, nav, footer") != null,
	});
}

function controlIsVisible(el: HTMLElement): boolean {
	if (el.hidden || el.closest("[hidden]")) return false;
	const style = getComputedStyle(el);
	if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
	const rect = el.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}
