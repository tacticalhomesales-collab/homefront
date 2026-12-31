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
 * Need help? launcher. The panel code loads on the first tap.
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
		let writing = false;
		const visibilityCache = new Map<HTMLElement, boolean>();
		const onDomChangeRef = { current: () => {} };
		const mutations = new MutationObserver((records) => {
			if (writing || stopped) return;
			if (!records.some((record) => isMeaningfulChatMutation(record, pill))) return;
			onDomChangeRef.current();
		});
		const observe = () => {
			mutations.observe(document.body, {
				attributes: true,
				attributeFilter: ["class", "hidden"],
				attributeOldValue: true,
				childList: true,
				subtree: true,
			});
		};
		const write = (fn: () => void) => {
			writing = true;
			mutations.disconnect();
			try {
				fn();
			} finally {
				observe();
				writing = false;
			}
		};
		const check = () => {
			frame = 0;
			if (stopped) return;
			const sellerPhone = sellerPage && window.innerWidth < 768;
			const formHidden = sellerPhone && sellerFormBlocksChat();
			write(() => {
				setClass(document.body, "hf-seller-chat-clear", Boolean(sellerPhone && !formHidden));
				setHidden(pill, formHidden);
				if (formHidden) {
					setDataset(pill, "away", "true");
					return;
				}
				const phone = window.innerWidth < 768;
				const place = placeChatPill({
					viewportWidth: window.innerWidth,
					viewportHeight: window.innerHeight,
					baseBottom: launcherBaseBottom(),
					baseRight: 16,
					obstacles: phone ? submitObstacleBoxes(pill, visibilityCache) : obstacleBoxes(pill, visibilityCache),
					pillWidth: CHAT_PILL_WIDTH,
					pillHeight: CHAT_PILL_PX,
					circle: CHAT_CIRCLE,
					allowCircle: false,
				});
				setCssVar(pill, "--hf-chat-bottom", `${place.bottom}px`);
				setCssVar(pill, "--hf-chat-right", `${place.right}px`);
				setClass(pill, "hf-chat-pill-circle", false);
				setClass(pill, "hf-chat-pill-away", false);
				setDataset(pill, "circle", "false");
				setDataset(pill, "away", "false");
			});
		};
		const schedule = () => {
			if (frame || stopped) return;
			frame = window.requestAnimationFrame(check);
		};
		onDomChangeRef.current = () => {
			visibilityCache.clear();
			schedule();
		};
		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", onDomChangeRef.current, { passive: true });
		pill.addEventListener("animationend", schedule);
		observe();
		return () => {
			stopped = true;
			window.cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", onDomChangeRef.current);
			pill.removeEventListener("animationend", schedule);
			mutations.disconnect();
			setClass(document.body, "hf-seller-chat-clear", false);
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
		setHidden(pill, open || formHidden);
		setClass(pill, "hf-chat-pill-away", false);
		setClass(pill, "hf-chat-has-unread", unread && !open && !formHidden);
		setAttr(pill, "aria-label", unread ? "Need help?, new reply" : "Need help?");
		setDataset(pill, "away", formHidden ? "true" : "false");
		if (!open && pill.hasAttribute("aria-busy")) pill.removeAttribute("aria-busy");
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

function setClass(el: Element, name: string, on: boolean) {
	if (el.classList.contains(name) === on) return;
	el.classList.toggle(name, on);
}

function setHidden(el: HTMLElement, hidden: boolean) {
	if (el.hidden === hidden) return;
	el.hidden = hidden;
}

function setDataset(el: HTMLElement, key: string, value: string) {
	if (el.dataset[key] === value) return;
	el.dataset[key] = value;
}

function setAttr(el: HTMLElement, name: string, value: string) {
	if (el.getAttribute(name) === value) return;
	el.setAttribute(name, value);
}

function setCssVar(el: HTMLElement, name: string, value: string) {
	if (el.style.getPropertyValue(name) === value) return;
	el.style.setProperty(name, value);
}

function isMeaningfulChatMutation(record: MutationRecord, pill: HTMLElement): boolean {
	const target = record.target;
	if (target === pill || (target instanceof Node && pill.contains(target))) return false;
	if (record.type === "attributes" && target === document.body && record.attributeName === "class") {
		const previous = new Set((record.oldValue || "").split(/\s+/).filter(Boolean));
		const next = new Set([...document.body.classList]);
		const changed = [...previous, ...next].filter((name) => previous.has(name) !== next.has(name));
		if (changed.length > 0 && changed.every((name) => name === "hf-seller-chat-clear")) return false;
	}
	if (record.type === "childList") {
		const nodes = [...record.addedNodes, ...record.removedNodes];
		if (nodes.length > 0 && nodes.every((node) => node === pill || (node instanceof Node && pill.contains(node)))) return false;
	}
	return true;
}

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

const SUBMIT_SELECTOR = "form button, form input[type='submit'], button[type='submit'], [data-hf-cta]";

function submitObstacleBoxes(pill: HTMLElement, visibilityCache: Map<HTMLElement, boolean>): Box[] {
	const boxes: Box[] = [];
	for (const node of document.querySelectorAll<HTMLElement>(SUBMIT_SELECTOR)) {
		if (node === pill || pill.contains(node) || node.closest("[data-hf-chat-pill], .hf-chat-panel, .hf-chat-backdrop")) continue;
		if (node.closest(".hf-sticky-contact-bar")) continue;
		if (!controlIsVisible(node, visibilityCache)) continue;
		const rect = node.getBoundingClientRect();
		if (rect.width < 8 || rect.height < 8) continue;
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	return boxes;
}

function obstacleBoxes(pill: HTMLElement, visibilityCache: Map<HTMLElement, boolean>): Box[] {
	const boxes: Box[] = [];
	for (const node of document.querySelectorAll<HTMLElement>(`${CHAT_OBSTACLE_SELECTOR}, ${TEXT_SELECTOR}, input, textarea, select`)) {
		if (node === pill || pill.contains(node) || node.closest("[data-hf-chat-pill], .hf-chat-panel, .hf-chat-backdrop")) continue;
		if (node.closest(".hf-sticky-contact-bar")) continue;
		if (!controlIsVisible(node, visibilityCache)) continue;
		const rect = node.getBoundingClientRect();
		if (rect.width < 8 || rect.height < 8) continue;
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	for (const node of document.querySelectorAll<HTMLElement>("[data-vercel-toolbar], #vercel-toolbar, vercel-live-feedback")) {
		if (!controlIsVisible(node, visibilityCache)) continue;
		const rect = node.getBoundingClientRect();
		boxes.push({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left });
	}
	return boxes;
}

function controlIsVisible(el: HTMLElement, visibilityCache: Map<HTMLElement, boolean>): boolean {
	const cached = visibilityCache.get(el);
	if (cached != null) return cached;
	let visible = true;
	if (el.hidden || el.closest("[hidden]")) visible = false;
	else {
		const style = getComputedStyle(el);
		if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) visible = false;
	}
	visibilityCache.set(el, visible);
	if (!visible) return false;
	const rect = el.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}
