"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import {
	CHAT_CIRCLE,
	CHAT_OBSTACLE_SELECTOR,
	CHAT_PILL_PX,
	CHAT_PILL_WIDTH,
	isPublicChatPath,
	isCompactAdLandingPage,
	placeChatPill,
	sellerChatHiddenWhileFormVisible,
	type Box,
} from "@/lib/chatPill";
import { readChatSession, writeChatSession } from "@/lib/chatSession";

type PanelProps = {
	onClose: () => void;
	onSeen: (seenAt: string | null) => void;
};

/**
 * Chat now pill. The panel code loads on the first tap.
 * No Tawk script and no greeting popup.
 */
export default function ChatLauncher() {
	const pathname = usePathname() || "/";
	const search = useSearchParams().toString();
	const allowed = isPublicChatPath(pathname);
	const sellerPage = isCompactAdLandingPage(pathname, search);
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
			const sellerPhone = sellerPage && window.innerWidth < 768;
			const formHidden = sellerPhone && sellerFormBlocksChat();
			document.body.classList.toggle("hf-seller-chat-clear", sellerPhone && !formHidden);
			if (!sellerPhone) document.body.classList.remove("hf-seller-chat-clear");
			pill.hidden = formHidden;
			if (formHidden) {
				pill.dataset.away = "true";
				return;
			}
			const place = placeChatPill({
				viewportWidth: window.innerWidth,
				viewportHeight: window.innerHeight,
				baseBottom: launcherBaseBottom(),
				baseRight: 16,
				obstacles: obstacleBoxes(pill),
				pillWidth: sellerPhone ? CHAT_CIRCLE : CHAT_PILL_WIDTH,
				pillHeight: CHAT_PILL_PX,
				circle: CHAT_CIRCLE,
			});
			pill.style.setProperty("--hf-chat-bottom", `${place.bottom}px`);
			pill.style.setProperty("--hf-chat-right", `${place.right}px`);
			pill.classList.toggle("hf-chat-pill-circle", sellerPhone || place.circle);
			pill.classList.remove("hf-chat-pill-away");
			pill.dataset.circle = sellerPhone || place.circle ? "true" : "false";
			pill.dataset.away = "false";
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
			document.body.classList.remove("hf-seller-chat-clear");
		};
	}, [allowed, open, sellerPage]);

	useEffect(() => {
		const pill = document.getElementById("hf-chat-pill");
		if (!pill) return;
		if (!allowed) {
			pill.remove();
			return;
		}
		const formHidden = !open && sellerPage && window.innerWidth < 768 && sellerFormBlocksChat();
		pill.hidden = open || formHidden;
		pill.classList.remove("hf-chat-pill-away");
		pill.classList.toggle("hf-chat-has-unread", unread && !open && !formHidden);
		pill.setAttribute("aria-label", unread ? "Chat now, new reply" : "Chat now");
		pill.dataset.away = formHidden ? "true" : "false";
		if (!open) pill.removeAttribute("aria-busy");
	}, [allowed, open, unread, sellerPage]);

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

const TEXT_SELECTOR = "h1, h2, h3, p, label";

function launcherBaseBottom(): number {
	if (!document.body.classList.contains("hf-sticky-contact")) return 16;
	const bar = document.querySelector<HTMLElement>(".hf-sticky-contact-bar");
	const height = bar ? Math.ceil(bar.getBoundingClientRect().height) : 0;
	return (height > 0 ? height : 64) + 12;
}

function sellerFormBlocksChat(): boolean {
	const forms = document.querySelectorAll<HTMLElement>("[data-hf-seller-form], [data-hf-buyer-form]");
	for (const form of forms) {
		const rect = form.getBoundingClientRect();
		if (
			sellerChatHiddenWhileFormVisible({
				sellerPage: true,
				viewportWidth: window.innerWidth,
				viewportHeight: window.innerHeight,
				form: { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left },
			})
		) {
			return true;
		}
	}
	return false;
}

function obstacleBoxes(pill: HTMLElement): Box[] {
	const boxes: Box[] = [];
	for (const node of document.querySelectorAll<HTMLElement>(`${CHAT_OBSTACLE_SELECTOR}, ${TEXT_SELECTOR}, input, textarea, select`)) {
		if (node === pill || pill.contains(node) || node.closest("[data-hf-chat-pill], .hf-chat-panel, .hf-chat-backdrop")) continue;
		if (node.closest(".hf-sticky-contact-bar")) continue;
		if (!controlIsVisible(node)) continue;
		const rect = node.getBoundingClientRect();
		if (rect.width < 8 || rect.height < 8) continue;
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	for (const node of document.querySelectorAll<HTMLElement>("[data-vercel-toolbar], #vercel-toolbar, vercel-live-feedback")) {
		if (!controlIsVisible(node)) continue;
		const rect = node.getBoundingClientRect();
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	return boxes;
}

function controlIsVisible(el: HTMLElement): boolean {
	if (el.hidden || el.closest("[hidden]")) return false;
	const style = getComputedStyle(el);
	if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
	const rect = el.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}
