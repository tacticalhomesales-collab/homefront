import { homeValueAddressKey } from "@/lib/homeValue";
import { storedAddressKey } from "@/lib/homeValueCapture";

export const REPORT_ACTIVITY_TYPES = ["report_created", "report_opened", "report_pdf_downloaded"] as const;

export type ReportActivityType = (typeof REPORT_ACTIVITY_TYPES)[number];

export type ReportLeadActivityEvent = {
	type: ReportActivityType;
	at: string;
	report_link_id: string;
	property_address: string;
	device: string;
	source: string;
};

export type ReportLeadMatchRow = {
	id: string;
	created_at: string;
	lead_email: string | null;
	journey: Record<string, unknown> | null;
};

export type MatchedLeadContact = {
	id: string;
	name: string;
	phone: string;
	email: string | null;
};

export function reportAddressKey(address: string): string {
	if (!address || typeof address !== "string") return "";
	return homeValueAddressKey(address);
}

export function leadEmailKey(value: string | null | undefined): string {
	return (value || "").trim().toLowerCase();
}

export function pickLeadForReport(
	leads: ReportLeadMatchRow[],
	input: { leadEmail: string | null; propertyAddress: string },
): ReportLeadMatchRow | null {
	const newestFirst = [...leads].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
	const email = leadEmailKey(input.leadEmail);
	if (email) {
		const byEmail = newestFirst.find((lead) => leadEmailKey(lead.lead_email) === email);
		if (byEmail) return byEmail;
	}
	const addressKey = reportAddressKey(input.propertyAddress);
	if (!addressKey) return null;
	return newestFirst.find((lead) => storedAddressKey(lead.journey) === addressKey) ?? null;
}

export function shortDeviceFromUserAgent(userAgent: string | null | undefined): string {
	const ua = userAgent || "";
	if (!ua.trim()) return "Unknown device";
	const browser = browserFromUserAgent(ua);
	if (/iPhone/i.test(ua)) return browser ? `iPhone ${browser}` : "iPhone";
	if (/iPad/i.test(ua)) return browser ? `iPad ${browser}` : "iPad";
	if (/Android/i.test(ua)) return browser ? `Android ${browser}` : "Android";
	if (/Windows/i.test(ua)) return browser ? `Windows ${browser}` : "Windows";
	if (/Mac OS X|Macintosh/i.test(ua)) return browser ? `Mac ${browser}` : "Mac";
	if (/Linux/i.test(ua)) return browser ? `Linux ${browser}` : "Linux";
	return browser || "Unknown device";
}

function browserFromUserAgent(ua: string): string {
	if (/Edg\//i.test(ua)) return "Edge";
	if (/Firefox\//i.test(ua)) return "Firefox";
	if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) return "Chrome";
	if (/Safari\//i.test(ua)) return "Safari";
	return "";
}

export function buildReportActivityEvent(input: {
	type: ReportActivityType;
	at?: string | Date;
	reportLinkId: string;
	propertyAddress: string;
	userAgent?: string | null;
	device?: string;
	source: string;
}): ReportLeadActivityEvent {
	const at = input.at instanceof Date ? input.at.toISOString() : input.at || new Date().toISOString();
	return {
		type: input.type,
		at,
		report_link_id: input.reportLinkId,
		property_address: input.propertyAddress,
		device: input.device || shortDeviceFromUserAgent(input.userAgent),
		source: input.source,
	};
}

export function journeyRecord(value: unknown): Record<string, unknown> {
	if (!value || typeof value !== "object" || Array.isArray(value)) return {};
	return { ...(value as Record<string, unknown>) };
}

export function activityList(journey: Record<string, unknown>): ReportLeadActivityEvent[] {
	return Array.isArray(journey.activity) ? (journey.activity as ReportLeadActivityEvent[]) : [];
}

export function appendActivityToJourney(
	journey: unknown,
	event: ReportLeadActivityEvent,
): Record<string, unknown> {
	const next = journeyRecord(journey);
	next.activity = [...activityList(next), event];
	return next;
}

export function keepExistingActivity(
	existingJourney: unknown,
	nextJourney: Record<string, unknown> | null,
): Record<string, unknown> | null {
	const prior = activityList(journeyRecord(existingJourney));
	if (!prior.length) return nextJourney;
	const next = nextJourney ? { ...nextJourney } : {};
	if (!Array.isArray(next.activity) || next.activity.length === 0) next.activity = prior;
	return next;
}

export function activityEventKey(event: Pick<ReportLeadActivityEvent, "type" | "at" | "report_link_id">): string {
	return `${event.type}|${event.at}|${event.report_link_id}`;
}

export function mergeMissingActivity(
	journey: unknown,
	events: ReportLeadActivityEvent[],
): { journey: Record<string, unknown>; added: ReportLeadActivityEvent[] } {
	const next = journeyRecord(journey);
	const current = activityList(next);
	const seen = new Set(current.map((event) => activityEventKey(event)));
	const added: ReportLeadActivityEvent[] = [];
	for (const event of events) {
		const key = activityEventKey(event);
		if (seen.has(key)) continue;
		seen.add(key);
		added.push(event);
	}
	if (added.length) next.activity = [...current, ...added];
	else if (!Array.isArray(next.activity) && current.length === 0) {
		// Leave journey unchanged when there is nothing to add.
	}
	return { journey: next, added };
}

export function formatOpenedHistory(
	viewCount: number,
	firstViewedAt: string | Date | null,
	latestViewedAt?: string | Date | null,
): string {
	const count = Number.isFinite(viewCount) && viewCount > 0 ? viewCount : 1;
	const times = count === 1 ? "1 time" : `${count} times`;
	const parts = [`Opened ${times}`];
	const first = asDate(firstViewedAt);
	const latest = asDate(latestViewedAt ?? firstViewedAt);
	if (first) parts.push(`first ${formatShortPt(first)}`);
	if (latest) parts.push(`latest ${formatShortPt(latest)}`);
	return parts.join(" · ");
}

function asDate(value: string | Date | null | undefined): Date | null {
	if (!value) return null;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function formatShortPt(date: Date): string {
	const formatted = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	}).format(date);
	return `${formatted.replace(",", "")} PT`;
}

export function knownContactValue(value: string | null | undefined): string | null {
	const text = (value || "").trim();
	return text ? text : null;
}

export function reportAlertContactLines(input: {
	leadEmail: string | null;
	matchedLead?: MatchedLeadContact | null;
}): string[] {
	const phone = knownContactValue(input.matchedLead?.phone);
	const email = knownContactValue(input.matchedLead?.email) || knownContactValue(input.leadEmail);
	const lines: string[] = [];
	if (phone) lines.push(`Phone: ${phone}`);
	if (email) lines.push(`Email: ${email}`);
	return lines;
}
