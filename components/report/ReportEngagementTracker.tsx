"use client";

import { useEffect } from "react";

const HEARTBEAT_MS = 12_000;
const ENDPOINT = "/api/reports/engagement";

type Snapshot = {
	activeSeconds: number;
	maxScrollPct: number;
	furthestPage: number;
	totalPages: number;
};

export default function ReportEngagementTracker({
	token,
	viewId,
	isTest,
}: {
	token: string;
	viewId: string;
	isTest: boolean;
}) {
	useEffect(() => {
		if (isTest || !token || !viewId) return;
		if (new URLSearchParams(window.location.search).get("hf_test") === "1") return;

		let activeMs = 0;
		let lastTick = Date.now();
		let visible = document.visibilityState === "visible";
		let maxScrollPct = 0;
		let furthestPage = 0;
		let totalPages = 0;
		let heartbeatTimer = 0;
		let closed = false;
		const seenPages = new WeakSet<Element>();

		const tick = () => {
			const now = Date.now();
			if (visible) activeMs += Math.max(0, now - lastTick);
			lastTick = now;
		};

		const scrollPct = () => {
			const root = document.documentElement;
			const span = root.scrollHeight - window.innerHeight;
			if (span <= 0) return 100;
			return Math.min(100, Math.max(0, Math.round((window.scrollY / span) * 100)));
		};

		const snapshot = (): Snapshot => {
			tick();
			maxScrollPct = Math.max(maxScrollPct, scrollPct());
			return {
				activeSeconds: Math.max(0, Math.round(activeMs / 1000)),
				maxScrollPct,
				furthestPage,
				totalPages,
			};
		};

		const payload = (final: boolean) => {
			const current = snapshot();
			return {
				token,
				report_view_id: viewId,
				page_url: window.location.href,
				final,
				active_seconds: current.activeSeconds,
				max_scroll_pct: current.maxScrollPct,
				furthest_page: current.furthestPage,
				total_pages: current.totalPages,
			};
		};

		const sendHeartbeat = (final: boolean) => {
			const body = JSON.stringify(payload(final));
			if (final && typeof navigator.sendBeacon === "function") {
				try {
					navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain;charset=UTF-8" }));
				} catch {
					// keepalive fetch below is the backup if the beacon is dropped.
				}
			}
			void fetch(ENDPOINT, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body,
				keepalive: true,
			}).catch(() => undefined);
		};

		const armHeartbeat = () => {
			window.clearInterval(heartbeatTimer);
			if (!visible || closed) return;
			heartbeatTimer = window.setInterval(() => {
				if (!visible || closed) return;
				sendHeartbeat(false);
			}, HEARTBEAT_MS);
		};

		const onScroll = () => {
			maxScrollPct = Math.max(maxScrollPct, scrollPct());
		};

		const pageObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					const canvas = entry.target instanceof HTMLCanvasElement ? entry.target : entry.target.querySelector("canvas");
					const host = (canvas?.closest("[data-page]") as HTMLElement | null) || (entry.target as HTMLElement);
					const pageNumber = Number(host.dataset.page || canvas?.getAttribute("data-page") || "0");
					if (pageNumber > furthestPage) furthestPage = pageNumber;
				}
				const pages = document.querySelectorAll("[data-page]");
				if (pages.length) totalPages = pages.length;
			},
			{ threshold: 0.35 },
		);

		const observePages = () => {
			const pages = document.querySelectorAll("[data-page]");
			if (pages.length) totalPages = pages.length;
			pages.forEach((page) => {
				const canvas = page.querySelector("canvas") || page;
				if (seenPages.has(canvas)) return;
				seenPages.add(canvas);
				if (canvas instanceof HTMLElement) canvas.dataset.page = (page as HTMLElement).dataset.page || canvas.dataset.page;
				pageObserver.observe(canvas);
			});
		};

		const mutation = new MutationObserver(observePages);
		mutation.observe(document.body, { childList: true, subtree: true });
		observePages();
		onScroll();

		const onVisibility = () => {
			tick();
			if (document.visibilityState === "hidden") {
				visible = false;
				window.clearInterval(heartbeatTimer);
				sendHeartbeat(true);
				return;
			}
			visible = true;
			closed = false;
			lastTick = Date.now();
			armHeartbeat();
		};

		const onPageHide = () => {
			tick();
			visible = false;
			closed = true;
			window.clearInterval(heartbeatTimer);
			sendHeartbeat(true);
		};

		armHeartbeat();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("pagehide", onPageHide);
		window.addEventListener("freeze", onPageHide);
		document.addEventListener("visibilitychange", onVisibility);

		return () => {
			window.clearInterval(heartbeatTimer);
			mutation.disconnect();
			pageObserver.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("pagehide", onPageHide);
			window.removeEventListener("freeze", onPageHide);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [token, viewId, isTest]);

	return null;
}
