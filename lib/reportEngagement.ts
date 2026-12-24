import { SAMPLE_CMA_PAGE_TITLES } from "@/lib/sampleCma";
import {
	REPORT_ALERT_TO,
	deviceFromUserAgent,
	isBotUserAgent,
	isHfTestValue,
	isReportId,
	isReportToken,
	urlHasHfTest,
} from "@/lib/reportLinks";

export const REPORT_ENGAGEMENT_EVENT = "report_engagement";
export const REPORT_ENGAGEMENT_PATH_PREFIX = "/report/";
export const REPORT_ENGAGEMENT_HEARTBEAT_MS = 12_000;
export const REPORT_ENGAGEMENT_IDLE_MS = 2 * 60 * 1000;
export const REPORT_ENGAGEMENT_MIN_EMAIL_SECONDS = 5;
export const REPORT_ENGAGEMENT_MAX_SECONDS = 4 * 60 * 60;
export const REPORT_ENGAGEMENT_MAX_PAGES = 200;
export const REPORT_ENGAGEMENT_VIEW_MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const REPORT_ENGAGEMENT_ALERT_TO = REPORT_ALERT_TO;

export type ReportEngagementDevice = string;

export type ReportEngagementMetadata = {
	report_link_id: string;
	report_view_id: string;
	active_seconds: number;
	max_scroll_pct: number;
	furthest_page: number;
	total_pages: number;
	device: string;
	last_heartbeat_at: string;
	final: boolean;
	followup_sent?: boolean;
};

export type ReportEngagementInput = {
	token: string;
	reportViewId: string;
	activeSeconds: number;
	maxScrollPct: number;
	furthestPage: number;
	totalPages: number;
	final: boolean;
	hfTest: boolean;
	pageUrl: string | null;
};

export type ReportEngagementRow = {
	id: number;
	created_at: string;
	event_type: string;
	path: string;
	metadata: ReportEngagementMetadata;
};

const PAGE_SHORT_LABELS: Record<string, string> = {
	Cover: "cover",
	"Executive Summary": "summary",
	"Subject Property": "subject",
	"Comparable Sales": "comps",
	"The Comparable Sales Up Close": "comps",
	"Lot-Size & Market Adjustments": "adjustments",
	"Pricing Strategy": "pricing",
	"Potential Seller Net Sheet": "net sheet",
	"How We'll Walk Through This": "next steps",
};

export function reportEngagementPath(token: string): string {
	return `${REPORT_ENGAGEMENT_PATH_PREFIX}${token}`;
}

export function clampInt(value: unknown, min: number, max: number): number | null {
	const number = typeof value === "number" ? value : typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : NaN;
	if (!Number.isFinite(number)) return null;
	return Math.min(max, Math.max(min, Math.round(number)));
}

export function capActiveSeconds(reported: number, viewedAt: string, nowMs = Date.now()): number {
	const capped = Math.min(REPORT_ENGAGEMENT_MAX_SECONDS, Math.max(0, Math.round(reported)));
	const viewedMs = Date.parse(viewedAt);
	if (!Number.isFinite(viewedMs)) return capped;
	const elapsed = Math.max(0, Math.ceil((nowMs - viewedMs) / 1000) + 15);
	return Math.min(capped, elapsed, REPORT_ENGAGEMENT_MAX_SECONDS);
}

export function parseReportEngagementBody(body: unknown, requestUrl: string): { ok: true; value: ReportEngagementInput } | { ok: false; error: string } {
	if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
	const record = body as Record<string, unknown>;
	const token = typeof record.token === "string" ? record.token : "";
	if (!isReportToken(token)) return { ok: false, error: "not_found" };
	const reportViewId = typeof record.report_view_id === "string" ? record.report_view_id : "";
	if (!isReportId(reportViewId)) return { ok: false, error: "invalid_view" };
	const activeSeconds = clampInt(record.active_seconds, 0, REPORT_ENGAGEMENT_MAX_SECONDS);
	const maxScrollPct = clampInt(record.max_scroll_pct, 0, 100);
	const furthestPage = clampInt(record.furthest_page, 0, REPORT_ENGAGEMENT_MAX_PAGES);
	const totalPages = clampInt(record.total_pages, 0, REPORT_ENGAGEMENT_MAX_PAGES);
	if (activeSeconds == null || maxScrollPct == null || furthestPage == null || totalPages == null) {
		return { ok: false, error: "invalid_metrics" };
	}
	const pageUrl = typeof record.page_url === "string" ? record.page_url.slice(0, 500) : null;
	const hfTest =
		isHfTestValue(record.hf_test) ||
		urlHasHfTest(pageUrl) ||
		urlHasHfTest(requestUrl);
	return {
		ok: true,
		value: {
			token,
			reportViewId,
			activeSeconds,
			maxScrollPct,
			furthestPage: totalPages > 0 ? Math.min(furthestPage, totalPages) : furthestPage,
			totalPages,
			final: record.final === true || record.final === "true" || record.final === 1 || record.final === "1",
			hfTest,
			pageUrl,
		},
	};
}

export function shouldSkipReportEngagement(input: {
	hfTest: boolean;
	isBot: boolean;
	viewIsTest: boolean;
	viewIsBot: boolean;
}): boolean {
	return input.hfTest || input.isBot || input.viewIsTest || input.viewIsBot;
}

export function mergeReportEngagementMetadata(
	previous: Partial<ReportEngagementMetadata> | null | undefined,
	next: ReportEngagementMetadata,
): ReportEngagementMetadata {
	const prior = previous || {};
	return {
		report_link_id: next.report_link_id,
		report_view_id: next.report_view_id,
		active_seconds: Math.max(prior.active_seconds || 0, next.active_seconds),
		max_scroll_pct: Math.max(prior.max_scroll_pct || 0, next.max_scroll_pct),
		furthest_page: Math.max(prior.furthest_page || 0, next.furthest_page),
		total_pages: Math.max(prior.total_pages || 0, next.total_pages),
		device: next.device || prior.device || "Unknown device",
		last_heartbeat_at: next.last_heartbeat_at,
		final: Boolean(prior.final) || next.final,
		followup_sent: Boolean(prior.followup_sent) || Boolean(next.followup_sent),
	};
}

export function engagementDeviceLabel(userAgent: string | null | undefined): string {
	const device = deviceFromUserAgent(userAgent);
	if (device === "Android phone" || device === "Android tablet") return "Android";
	if (device === "Unknown device") return "Unknown device";
	return device;
}

export function formatActiveDuration(seconds: number): string {
	const whole = Math.max(0, Math.round(seconds));
	const minutes = Math.floor(whole / 60);
	const rest = whole % 60;
	if (minutes <= 0) return `${rest}s`;
	return `${minutes}m ${rest}s`;
}

export function reportPageSectionLabel(page: number, totalPages: number): string | null {
	if (page < 1) return null;
	if (totalPages === SAMPLE_CMA_PAGE_TITLES.length && page <= SAMPLE_CMA_PAGE_TITLES.length) {
		const title = SAMPLE_CMA_PAGE_TITLES[page - 1];
		return PAGE_SHORT_LABELS[title] || title.toLowerCase();
	}
	return null;
}

export function reportEngagementSubject(leadName: string, propertyAddress: string): string {
	return `Report viewed: ${leadName} – ${propertyAddress}`;
}

export function reportEngagementBody(input: {
	activeSeconds: number;
	maxScrollPct: number;
	furthestPage: number;
	totalPages: number;
	device: string;
}): string {
	const parts = [`Viewed ${formatActiveDuration(input.activeSeconds)}`, `scrolled ${Math.max(0, Math.round(input.maxScrollPct))}%`];
	if (input.totalPages > 0 && input.furthestPage > 0) {
		const section = reportPageSectionLabel(input.furthestPage, input.totalPages);
		parts.push(
			section
				? `reached page ${input.furthestPage} of ${input.totalPages} (${section})`
				: `reached page ${input.furthestPage} of ${input.totalPages}`,
		);
	} else if (input.furthestPage > 0) {
		parts.push(`reached page ${input.furthestPage}`);
	}
	parts.push(input.device || "Unknown device");
	return parts.join(" · ");
}

export function reportEngagementHtml(text: string): string {
	const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	return `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.5;color:#101c2e">${escaped}</div>`;
}

export function shouldSendReportEngagementEmail(input: {
	activeSeconds: number;
	final: boolean;
	followupSent: boolean;
	idleMs?: number;
	lastHeartbeatAt?: string | null;
	nowMs?: number;
}): boolean {
	if (input.followupSent) return false;
	if (input.activeSeconds < REPORT_ENGAGEMENT_MIN_EMAIL_SECONDS) return false;
	if (input.final) return true;
	const last = input.lastHeartbeatAt ? Date.parse(input.lastHeartbeatAt) : NaN;
	if (!Number.isFinite(last)) return false;
	const idleMs = input.idleMs ?? REPORT_ENGAGEMENT_IDLE_MS;
	return (input.nowMs ?? Date.now()) - last >= idleMs;
}

export function isIdleReportEngagement(metadata: Partial<ReportEngagementMetadata> | null | undefined, nowMs = Date.now()): boolean {
	if (!metadata || metadata.final || metadata.followup_sent) return false;
	const last = metadata.last_heartbeat_at ? Date.parse(metadata.last_heartbeat_at) : NaN;
	if (!Number.isFinite(last)) return false;
	return nowMs - last >= REPORT_ENGAGEMENT_IDLE_MS;
}

export function viewIsFresh(viewedAt: string, nowMs = Date.now()): boolean {
	const viewedMs = Date.parse(viewedAt);
	if (!Number.isFinite(viewedMs)) return false;
	return nowMs - viewedMs <= REPORT_ENGAGEMENT_VIEW_MAX_AGE_MS && nowMs - viewedMs >= -60_000;
}

export function requestLooksLikeBot(userAgent: string | null | undefined): boolean {
	return isBotUserAgent(userAgent);
}

/**
 * Payload for Leads.journey.activity after PR #86 merges.
 * Current main has no activity append helper, so callers should no-op until
 * `logReportActivity` exists and `report_engaged` is added to REPORT_ACTIVITY_TYPES.
 */
export function buildReportEngagedActivity(input: {
	reportLinkId: string;
	propertyAddress: string;
	device: string;
	activeSeconds: number;
	maxScrollPct: number;
	furthestPage: number;
	totalPages: number;
	at?: string;
}): {
	type: "report_engaged";
	at: string;
	report_link_id: string;
	property_address: string;
	device: string;
	source: "engagement";
	active_seconds: number;
	max_scroll_pct: number;
	furthest_page: number;
	total_pages: number;
} {
	return {
		type: "report_engaged",
		at: input.at || new Date().toISOString(),
		report_link_id: input.reportLinkId,
		property_address: input.propertyAddress,
		device: input.device,
		source: "engagement",
		active_seconds: input.activeSeconds,
		max_scroll_pct: input.maxScrollPct,
		furthest_page: input.furthestPage,
		total_pages: input.totalPages,
	};
}
