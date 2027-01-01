import type { SiteEventType } from "@/lib/siteEvent";

export const VISIT_STORAGE_KEY = "hf_visit_id";
export const STEP_STORAGE_KEY = "hf_step_once";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SCROLL_DEPTHS = [25, 50, 75, 100] as const;

export type ScrollDepth = (typeof SCROLL_DEPTHS)[number];

export type FunnelDetails = {
	area?: string;
	budget?: string;
	scroll_depth?: ScrollDepth;
	time_on_page_seconds?: number;
	error?: string;
	reason?: string;
	ua_family?: "chrome" | "samsung" | "safari" | "in-app" | "other";
	form?: string;
	variant?: "instant" | "request";
};

const memoryClaims = new Set<string>();
let memoryVisitId: string | null = null;

export function isVisitId(value: string): boolean {
	return UUID_RE.test(value);
}

export function deviceKind(width: number, userAgent: string): "mobile" | "desktop" {
	if (width > 0 && width < 768) return "mobile";
	if (/Mobi|iPhone|iPod|Android.+Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) return "mobile";
	return "desktop";
}

export function offerFromSearch(search: string): "buyer" | "seller" | "general" | null {
	const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	const offer = query.get("offer");
	if (offer === "buyer" || offer === "seller" || offer === "general") return offer;
	return null;
}

export function scrollDepthPercent(scrollY: number, scrollHeight: number, viewportHeight: number): number {
	const span = scrollHeight - viewportHeight;
	if (span <= 0) return 100;
	return Math.min(1, Math.max(0, scrollY / span)) * 100;
}

export function reachedScrollDepths(percent: number): ScrollDepth[] {
	return SCROLL_DEPTHS.filter((depth) => percent + 0.5 >= depth);
}

/** One token per consultation step. Null means the event is not deduped. */
export function consultationStepToken(
	pathname: string,
	search: string,
	eventType: string,
	details?: FunnelDetails,
): string | null {
	void details;
	if (pathname !== "/consultation") return null;
	const offer = offerFromSearch(search);
	// Scroll and exit reset on each page view. The site-wide tracker owns that dedupe.
	if (eventType === "scroll_depth" || eventType === "page_exit") return null;
	if (eventType === "page_view") {
		if (offer !== "buyer" && offer !== "seller") return null;
	} else if (offer !== "buyer") {
		return null;
	} else if (
		eventType !== "form_start" &&
		eventType !== "area_selected" &&
		eventType !== "budget_selected" &&
		eventType !== "name_entered" &&
		eventType !== "phone_entered" &&
		eventType !== "submit_clicked" &&
		eventType !== "submit_success" &&
		eventType !== "submit_error"
	) {
		return null;
	}
	return `/consultation|${offer}|${eventType}`;
}

export function funnelMetadata(input: {
	eventType: SiteEventType;
	search: string;
	sessionId: string;
	width: number;
	userAgent: string;
	details?: FunnelDetails;
}): Record<string, string | number> {
	const metadata: Record<string, string | number> = {};
	if (isVisitId(input.sessionId)) metadata.session_id = input.sessionId.toLowerCase();
	const offer = offerFromSearch(input.search);
	if (offer) metadata.offer = offer;
	if (input.eventType === "page_view") metadata.device = deviceKind(input.width, input.userAgent);
	const details = input.details;
	if (!details) return metadata;
	if ((input.eventType === "area_selected" || input.eventType === "form_start") && details.area) metadata.area = details.area;
	if (input.eventType === "budget_selected" && details.budget) metadata.budget = details.budget;
	if (input.eventType === "scroll_depth" && details.scroll_depth != null) metadata.scroll_depth = details.scroll_depth;
	if (input.eventType === "page_exit" && details.time_on_page_seconds != null) {
		metadata.time_on_page_seconds = details.time_on_page_seconds;
	}
	if (input.eventType === "page_exit" && details.scroll_depth != null) metadata.scroll_depth = details.scroll_depth;
	if ((input.eventType === "submit_error" || input.eventType === "estimate_failed") && details.error) metadata.error = details.error;
	if (details.reason) metadata.reason = details.reason;
	if (details.ua_family) metadata.ua_family = details.ua_family;
	if (details.form) metadata.form = details.form;
	if (details.variant === "instant" || details.variant === "request") metadata.variant = details.variant;
	return metadata;
}

export function readOrCreateVisitId(storage: Storage | null, createId: () => string): string {
	try {
		const existing = storage?.getItem(VISIT_STORAGE_KEY);
		if (existing && isVisitId(existing)) return existing.toLowerCase();
	} catch {
		// A blocked store still gets an in-memory id below.
	}
	if (memoryVisitId && isVisitId(memoryVisitId)) return memoryVisitId;
	let created = "";
	try {
		created = createId();
	} catch {
		created = "";
	}
	if (!isVisitId(created)) return memoryVisitId || "";
	const id = created.toLowerCase();
	memoryVisitId = id;
	try {
		storage?.setItem(VISIT_STORAGE_KEY, id);
	} catch {
		// The in-memory id still ties events together on this page.
	}
	return id;
}

export function claimStep(storage: Storage | null, token: string, memory: Set<string> = memoryClaims): boolean {
	if (memory.has(token)) return false;
	let claimed: string[] = [];
	try {
		const raw = storage?.getItem(STEP_STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw) as unknown;
			if (Array.isArray(parsed)) {
				claimed = parsed.filter((item): item is string => typeof item === "string").slice(-80);
			}
		}
	} catch {
		claimed = [];
	}
	if (claimed.includes(token)) {
		memory.add(token);
		return false;
	}
	claimed.push(token);
	memory.add(token);
	try {
		storage?.setItem(STEP_STORAGE_KEY, JSON.stringify(claimed.slice(-80)));
	} catch {
		// The in-memory claim still blocks a second fire in this document.
	}
	return true;
}

export function sessionStorageOrNull(): Storage | null {
	try {
		return typeof sessionStorage === "undefined" ? null : sessionStorage;
	} catch {
		return null;
	}
}

export function createVisitId(): string {
	const cryptoObj = globalThis.crypto;
	if (cryptoObj && typeof cryptoObj.randomUUID === "function") return cryptoObj.randomUUID();
	if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") return "";
	const bytes = new Uint8Array(16);
	cryptoObj.getRandomValues(bytes);
	bytes[6] = (bytes[6] & 0x0f) | 0x40;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function browserVisitId(): string {
	return readOrCreateVisitId(sessionStorageOrNull(), createVisitId);
}
