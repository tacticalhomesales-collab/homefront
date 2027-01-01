import { parseSellerEstimateRecord } from "@/lib/sellerEstimateRecord";
import { isTestTraffic } from "@/lib/testTraffic";

export const PARTIAL_LEAD_SOURCE = "partial";
export const PARTIAL_FORM_NAMES = ["buyer", "seller", "home_value"] as const;
export type PartialFormName = string;

export const PARTIAL_SAVE_NOTICE = "We save what you enter so we can help you.";
export const PARTIAL_SAVE_DEBOUNCE_MS = 750;
export const PARTIAL_IDLE_ALERT_MS = 60_000;
export const PARTIAL_SWEEP_IDLE_MS = 30_000;
export const PARTIAL_SWEEP_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const SESSION_RE = /^[A-Za-z0-9_-]{8,80}$/;
const FORM_RE = /^[a-z0-9_/-]{1,80}$/;
const PATH_MAX = 300;
const ATTR_MAX = 200;
const NOTES_MAX = 1000;
const FIELD_KEY_RE = /^[a-z0-9_]{1,40}$/;
const BLOCKED_FIELD = /pass(word)?|card|cvv|cvc|cc-|payment|iban|routing|account.?number/i;

export type PartialLeadFields = {
	name?: string | null;
	phone?: string | null;
	email?: string | null;
	address?: string | null;
	area?: string | null;
	budget?: string | null;
	notes?: string | null;
	fields?: Record<string, unknown> | null;
};

export type PartialLeadInput = PartialLeadFields & {
	session_id?: unknown;
	form_name?: unknown;
	page_path?: unknown;
	gclid?: unknown;
	utm_source?: unknown;
	utm_medium?: unknown;
	utm_campaign?: unknown;
	utm_content?: unknown;
	utm_term?: unknown;
	sms_consent?: unknown;
	submitted?: unknown;
	lead_id?: unknown;
	hf_test?: unknown;
	page_url?: unknown;
	company?: unknown;
	idle_alert?: unknown;
};

export type PartialLeadRow = {
	session_id: string;
	form_name: string;
	source: typeof PARTIAL_LEAD_SOURCE;
	name: string | null;
	phone: string | null;
	email: string | null;
	address: string | null;
	area: string | null;
	budget: string | null;
	notes: string | null;
	fields: Record<string, unknown>;
	page_path: string | null;
	gclid: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	utm_term: string | null;
	sms_consent: false;
	submitted: boolean;
	lead_id: string | null;
	updated_at: string;
};

export type ParsedPartialLead =
	| { ok: true; skipped: true; reason: "empty" | "spam" | "hf_test"; idleAlert: boolean; preview?: PartialLeadRow }
	| { ok: true; skipped: false; row: PartialLeadRow; idleAlert: boolean }
	| { ok: false; error: "invalid_body" | "invalid_session" | "invalid_form" };

export function isPartialFormName(value: unknown): value is string {
	return typeof value === "string" && FORM_RE.test(value);
}

export function slugPartialFormName(value: string): string {
	const slug = value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "_")
		.replace(/^_+|_+$/g, "")
		.slice(0, 80);
	return slug || "form";
}

export function parsePartialSession(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const session = value.trim();
	return SESSION_RE.test(session) ? session : null;
}

export function clipPartial(value: unknown, max: number): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim().replace(/\s+/g, " ");
	if (!trimmed) return null;
	return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export function sanitizePartialFields(input: unknown): Record<string, unknown> {
	if (!input || typeof input !== "object" || Array.isArray(input)) return {};
	const out: Record<string, unknown> = {};
	for (const [rawKey, rawValue] of Object.entries(input as Record<string, unknown>)) {
		const key = rawKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40);
		if (!FIELD_KEY_RE.test(key) || BLOCKED_FIELD.test(key) || BLOCKED_FIELD.test(rawKey)) continue;
		if (key === "estimate" || key === "hf_test" || key === "saved_env") continue;
		const value = clipPartial(rawValue, 200);
		if (value) out[key] = value;
	}
	const record = input as Record<string, unknown>;
	const estimate = parseSellerEstimateRecord(record.estimate);
	if (estimate) out.estimate = estimate;
	if (record.hf_test === true || record.hf_test === "true" || record.hf_test === "1" || record.hf_test === 1) out.hf_test = true;
	const savedEnv = clipPartial(record.saved_env, 40);
	if (savedEnv) out.saved_env = savedEnv;
	return out;
}

export function mergePartialLeadFields(
	existing: Record<string, unknown> | null | undefined,
	incoming: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
	const next = { ...(existing || {}), ...(incoming || {}) };
	if (!incoming?.estimate && existing?.estimate) next.estimate = existing.estimate;
	if (existing?.hf_test === true) next.hf_test = true;
	if (!incoming?.saved_env && typeof existing?.saved_env === "string") next.saved_env = existing.saved_env;
	return next;
}

export function markPartialLeadSaveEnv(
	row: PartialLeadRow,
	input: { hfTest?: boolean; vercelEnv?: string },
): PartialLeadRow {
	if (!input.hfTest && input.vercelEnv === "production") return row;
	return {
		...row,
		fields: {
			...row.fields,
			hf_test: true,
			saved_env: input.vercelEnv || "preview",
		},
	};
}

export function partialHasTypedFields(fields: PartialLeadFields): boolean {
	return Boolean(
		clipPartial(fields.name, 100) ||
			clipPartial(fields.phone, 24) ||
			clipPartial(fields.email, 120) ||
			clipPartial(fields.address, 200) ||
			clipPartial(fields.area, 80) ||
			clipPartial(fields.budget, 60) ||
			clipPartial(fields.notes, NOTES_MAX) ||
			Object.keys(sanitizePartialFields(fields.fields)).length,
	);
}

export function partialHasMeaningfulContent(fields: PartialLeadFields): boolean {
	return Boolean(
		clipPartial(fields.name, 100) ||
			clipPartial(fields.phone, 24) ||
			clipPartial(fields.email, 120) ||
			clipPartial(fields.address, 200),
	);
}

export function partialAlertFingerprint(fields: PartialLeadFields): string {
	return [
		clipPartial(fields.name, 100) ? "n" : "",
		clipPartial(fields.phone, 24) ? "p" : "",
		clipPartial(fields.email, 120) ? "e" : "",
		clipPartial(fields.address, 200) ? "a" : "",
	].join("");
}

export function requestIsPartialHfTest(body: PartialLeadInput, requestUrl: string): boolean {
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) return true;
	if (typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) return true;
	return /(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl);
}

export function partialRequestIsTest(
	body: PartialLeadInput,
	requestUrl: string,
	extra: { cookieHeader?: string | null; userAgent?: string | null; host?: string | null; origin?: string | null; vercelEnv?: string | null } = {},
): boolean {
	const address = typeof body.fields === "object" && body.fields && "address" in body.fields ? String((body.fields as { address?: unknown }).address || "") : "";
	return (
		requestIsPartialHfTest(body, requestUrl) ||
		isTestTraffic({
			hfTest: body.hf_test,
			requestUrl,
			pageUrl: typeof body.page_url === "string" ? body.page_url : null,
			cookieHeader: extra.cookieHeader,
			userAgent: extra.userAgent,
			host: extra.host,
			origin: extra.origin,
			vercelEnv: extra.vercelEnv ?? process.env.VERCEL_ENV,
			address: address || (typeof (body as { address?: unknown }).address === "string" ? String((body as { address?: unknown }).address) : null),
		})
	);
}

function rowFrom(record: PartialLeadInput, session: string, formName: string): PartialLeadRow {
	return {
		session_id: session,
		form_name: formName,
		source: PARTIAL_LEAD_SOURCE,
		name: clipPartial(record.name, 100),
		phone: clipPartial(record.phone, 24),
		email: clipPartial(record.email, 120),
		address: clipPartial(record.address, 200),
		area: clipPartial(record.area, 80),
		budget: clipPartial(record.budget, 60),
		notes: clipPartial(record.notes, NOTES_MAX),
		fields: sanitizePartialFields(record.fields),
		page_path: clipPartial(record.page_path, PATH_MAX),
		gclid: clipPartial(record.gclid, ATTR_MAX),
		utm_source: clipPartial(record.utm_source, ATTR_MAX),
		utm_medium: clipPartial(record.utm_medium, ATTR_MAX),
		utm_campaign: clipPartial(record.utm_campaign, ATTR_MAX),
		utm_content: clipPartial(record.utm_content, ATTR_MAX),
		utm_term: clipPartial(record.utm_term, ATTR_MAX),
		sms_consent: false,
		submitted: record.submitted === true,
		lead_id: clipPartial(record.lead_id, 80),
		updated_at: new Date().toISOString(),
	};
}

export function parsePartialLead(body: unknown, requestUrl = ""): ParsedPartialLead {
	if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
	const record = body as PartialLeadInput;
	const idleAlert = record.idle_alert === true;
	if (typeof record.company === "string" && record.company.trim()) {
		return { ok: true, skipped: true, reason: "spam", idleAlert };
	}
	const session = parsePartialSession(record.session_id);
	if (!session) return { ok: false, error: "invalid_session" };
	if (!isPartialFormName(record.form_name)) return { ok: false, error: "invalid_form" };
	const row = rowFrom(record, session, record.form_name);
	if (requestIsPartialHfTest(record, requestUrl)) {
		return { ok: true, skipped: true, reason: "hf_test", idleAlert, preview: row };
	}
	if (!row.submitted && !partialHasTypedFields(row)) return { ok: true, skipped: true, reason: "empty", idleAlert };
	return { ok: true, skipped: false, row, idleAlert };
}

export function missingPartialLeadsTable(error: { code?: string; message?: string } | null | undefined): boolean {
	if (!error) return false;
	const code = error.code || "";
	const message = (error.message || "").toLowerCase();
	return code === "42P01" || code === "PGRST205" || message.includes("partial_leads") || message.includes("does not exist") || message.includes("schema cache");
}

export function isBlockedPartialPath(pathname: string): boolean {
	const path = pathname.split("?")[0] || "";
	return (
		path === "/admin" ||
		path.startsWith("/admin/") ||
		path === "/inbox" ||
		path.startsWith("/inbox/") ||
		path === "/partner" ||
		path.startsWith("/partner/") ||
		path === "/chat" ||
		path.startsWith("/chat/") ||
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
