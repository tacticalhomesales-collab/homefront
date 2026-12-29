import { scrollDepthPercent, reachedScrollDepths, type ScrollDepth } from "@/lib/funnelEvent";

export type PageViewState = {
	key: string;
	href: string;
	startedAt: number;
	sentDepths: Set<number>;
	maxDepth: ScrollDepth | 0;
	exited: boolean;
};

export type PageExitDetails = {
	time_on_page_seconds: number;
	scroll_depth?: ScrollDepth;
};

/** Public pages only. `/admin`, `/api`, and private `/report` links stay out of the visit log. */
export function isInternalTrackingPath(pathname: string): boolean {
	const path = pathname.split("?")[0] || "";
	return (
		path === "/admin" ||
		path.startsWith("/admin/") ||
		path === "/api" ||
		path.startsWith("/api/") ||
		path === "/report" ||
		path.startsWith("/report/") ||
		path === "/r" ||
		path.startsWith("/r/") ||
		path === "/market-analysis" ||
		path.startsWith("/market-analysis/") ||
		/^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path)
	);
}

export function shouldTrackPublicPage(pathname: string): boolean {
	return Boolean(pathname) && pathname.startsWith("/") && !isInternalTrackingPath(pathname);
}

export function pageViewKey(pathname: string, search: string): string {
	const query = search.startsWith("?") ? search.slice(1) : search;
	return `${pathname}|${query}`;
}

export function timeOnPageSeconds(startedAtMs: number, nowMs: number): number {
	if (!Number.isFinite(startedAtMs) || !Number.isFinite(nowMs)) return 0;
	return Math.max(0, Math.round((nowMs - startedAtMs) / 1000));
}

export function startPageView(key: string, href: string, nowMs: number): PageViewState {
	return {
		key,
		href,
		startedAt: nowMs,
		sentDepths: new Set<number>(),
		maxDepth: 0,
		exited: false,
	};
}

/** Newly reached 25/50/75/100 milestones for this page view. Already-sent depths stay quiet. */
export function noteScrollDepth(
	view: PageViewState,
	scrollY: number,
	scrollHeight: number,
	viewportHeight: number,
): ScrollDepth[] {
	const percent = scrollDepthPercent(scrollY, scrollHeight, viewportHeight);
	const fresh: ScrollDepth[] = [];
	for (const depth of reachedScrollDepths(percent)) {
		if (view.sentDepths.has(depth)) continue;
		view.sentDepths.add(depth);
		view.maxDepth = depth;
		fresh.push(depth);
	}
	return fresh;
}

/** First caller wins. Later pagehide, visibility, and route-change flushes are ignored. */
export function claimPageExit(view: PageViewState): boolean {
	if (view.exited) return false;
	view.exited = true;
	return true;
}

export function pageExitDetails(view: PageViewState, nowMs: number): PageExitDetails {
	const details: PageExitDetails = {
		time_on_page_seconds: timeOnPageSeconds(view.startedAt, nowMs),
	};
	if (view.maxDepth) details.scroll_depth = view.maxDepth;
	return details;
}
