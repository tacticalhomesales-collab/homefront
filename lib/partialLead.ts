export const PARTIAL_LEAD_SOURCE = "partial";
export const PARTIAL_FORM_NAMES = ["buyer", "seller", "home_value"] as const;
export type PartialFormName = (typeof PARTIAL_FORM_NAMES)[number];

export const PARTIAL_SAVE_NOTICE = "We save what you enter so we can help you.";
export const PARTIAL_SAVE_DEBOUNCE_MS = 1000;

const SESSION_RE = /^[A-Za-z0-9_-]{8,80}$/;
const PATH_MAX = 300;
const ATTR_MAX = 200;

export type PartialLeadFields = {
	name?: string | null;
	phone?: string | null;
	email?: string | null;
	address?: string | null;
	area?: string | null;
	budget?: string | null;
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
};

export type PartialLeadRow = {
	session_id: string;
	form_name: PartialFormName;
	source: typeof PARTIAL_LEAD_SOURCE;
	name: string | null;
	phone: string | null;
	email: string | null;
	address: string | null;
	area: string | null;
	budget: string | null;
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
	| { ok: true; skipped: true; reason: "empty" | "spam" | "hf_test" }
	| { ok: true; skipped: false; row: PartialLeadRow }
	| { ok: false; error: "invalid_body" | "invalid_session" | "invalid_form" };

export function isPartialFormName(value: unknown): value is PartialFormName {
	return typeof value === "string" && (PARTIAL_FORM_NAMES as readonly string[]).includes(value);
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

export function partialHasTypedFields(fields: PartialLeadFields): boolean {
	return Boolean(
		clipPartial(fields.name, 100) ||
			clipPartial(fields.phone, 24) ||
			clipPartial(fields.email, 120) ||
			clipPartial(fields.address, 200) ||
			clipPartial(fields.area, 80) ||
			clipPartial(fields.budget, 60),
	);
}

export function requestIsPartialHfTest(body: PartialLeadInput, requestUrl: string): boolean {
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) return true;
	if (typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) return true;
	return /(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl);
}

export function parsePartialLead(body: unknown, requestUrl = ""): ParsedPartialLead {
	if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
	const record = body as PartialLeadInput;
	if (typeof record.company === "string" && record.company.trim()) return { ok: true, skipped: true, reason: "spam" };
	const session = parsePartialSession(record.session_id);
	if (!session) return { ok: false, error: "invalid_session" };
	if (!isPartialFormName(record.form_name)) return { ok: false, error: "invalid_form" };
	if (requestIsPartialHfTest(record, requestUrl)) return { ok: true, skipped: true, reason: "hf_test" };

	const fields: PartialLeadFields = {
		name: clipPartial(record.name, 100),
		phone: clipPartial(record.phone, 24),
		email: clipPartial(record.email, 120),
		address: clipPartial(record.address, 200),
		area: clipPartial(record.area, 80),
		budget: clipPartial(record.budget, 60),
	};
	const submitted = record.submitted === true;
	if (!submitted && !partialHasTypedFields(fields)) return { ok: true, skipped: true, reason: "empty" };

	return {
		ok: true,
		skipped: false,
		row: {
			session_id: session,
			form_name: record.form_name,
			source: PARTIAL_LEAD_SOURCE,
			name: fields.name ?? null,
			phone: fields.phone ?? null,
			email: fields.email ?? null,
			address: fields.address ?? null,
			area: fields.area ?? null,
			budget: fields.budget ?? null,
			page_path: clipPartial(record.page_path, PATH_MAX),
			gclid: clipPartial(record.gclid, ATTR_MAX),
			utm_source: clipPartial(record.utm_source, ATTR_MAX),
			utm_medium: clipPartial(record.utm_medium, ATTR_MAX),
			utm_campaign: clipPartial(record.utm_campaign, ATTR_MAX),
			utm_content: clipPartial(record.utm_content, ATTR_MAX),
			utm_term: clipPartial(record.utm_term, ATTR_MAX),
			sms_consent: false,
			submitted,
			lead_id: clipPartial(record.lead_id, 80),
			updated_at: new Date().toISOString(),
		},
	};
}

export function missingPartialLeadsTable(error: { code?: string; message?: string } | null | undefined): boolean {
	if (!error) return false;
	const code = error.code || "";
	const message = (error.message || "").toLowerCase();
	return code === "42P01" || code === "PGRST205" || message.includes("partial_leads") || message.includes("does not exist") || message.includes("schema cache");
}
