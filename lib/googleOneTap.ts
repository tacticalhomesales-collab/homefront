export const GOOGLE_ONE_TAP_SOURCE = "google_one_tap";
export const GOOGLE_ONE_TAP_CLIENT_ID_ENV = "NEXT_PUBLIC_GOOGLE_CLIENT_ID";
export const GOOGLE_ONE_TAP_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
export const GOOGLE_TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo";
export const LEAD_IDENTITY_STORAGE_KEY = "hf_lead_identity";
export const ONE_TAP_DISMISS_STORAGE_KEY = "hf_onetap_dismissed_at";
export const ONE_TAP_DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
export const ONE_TAP_EVENT_TYPE = "submit_success" as const;

const BLOCKED_PREFIXES = ["/admin", "/api", "/chat", "/inbox", "/partner", "/report", "/r", "/market-analysis"];

export type CapturedLeadIdentity = {
	name: string;
	email: string;
	source: "google_one_tap" | "form";
	capturedAt: number;
};

export type OneTapEligibilityInput = {
	clientId?: string | null;
	pathname: string;
	search?: string;
	identity?: CapturedLeadIdentity | null;
	dismissedAt?: number | null;
	now?: number;
};

export type GoogleTokenPayload = {
	aud?: unknown;
	iss?: unknown;
	email?: unknown;
	email_verified?: unknown;
	exp?: unknown;
	name?: unknown;
	given_name?: unknown;
	picture?: unknown;
};

export type VerifiedGoogleIdentity = {
	email: string;
	name: string;
	givenName: string;
};

export type TokenCheckResult =
	| { ok: true; identity: VerifiedGoogleIdentity }
	| { ok: false; status: 400 | 401 | 503; error: string };

export type OneTapRequestBody = {
	credential?: unknown;
	pagePath?: unknown;
	referrer?: unknown;
	utm_source?: unknown;
	utm_medium?: unknown;
	utm_campaign?: unknown;
	utm_content?: unknown;
	utm_term?: unknown;
	gclid?: unknown;
	hf_test?: unknown;
	page_url?: unknown;
};

export function resolveGoogleClientId(value: string | undefined = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID): string {
	return typeof value === "string" ? value.trim() : "";
}

export function isAllowedOneTapPath(pathname: string): boolean {
	const path = normalizePath(pathname);
	if (!path) return false;
	return !isInternalOneTapPath(path);
}

export function isInternalOneTapPath(pathname: string): boolean {
	const path = normalizePath(pathname);
	return (
		BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)) ||
		/^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path)
	);
}

export function queryFlag(search: string | undefined, key: string): boolean {
	const query = new URLSearchParams((search || "").startsWith("?") ? (search || "").slice(1) : search || "");
	return query.get(key) === "1";
}

export function oneTapTestOverride(search: string | undefined): boolean {
	return queryFlag(search, "hf_onetap_test");
}

export function shouldSkipForHfTest(search: string | undefined): boolean {
	return queryFlag(search, "hf_test") && !oneTapTestOverride(search);
}

export function identityAlreadyCaptured(identity: CapturedLeadIdentity | null | undefined): boolean {
	if (!identity) return false;
	return Boolean(identity.email.trim() || identity.name.trim() || identity.source);
}

export function dismissCooldownActive(dismissedAt: number | null | undefined, now = Date.now()): boolean {
	if (!dismissedAt || !Number.isFinite(dismissedAt) || dismissedAt <= 0) return false;
	return now - dismissedAt < ONE_TAP_DISMISS_MS;
}

export function shouldPromptGoogleOneTap(input: OneTapEligibilityInput): boolean {
	if (!resolveGoogleClientId(input.clientId ?? "")) return false;
	if (!isAllowedOneTapPath(input.pathname)) return false;
	if (isInternalOneTapPath(input.pathname)) return false;
	if (shouldSkipForHfTest(input.search)) return false;
	if (identityAlreadyCaptured(input.identity)) return false;
	if (dismissCooldownActive(input.dismissedAt, input.now ?? Date.now())) return false;
	return true;
}

export function parseCapturedLeadIdentity(raw: string | null | undefined): CapturedLeadIdentity | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as Partial<CapturedLeadIdentity>;
		if (!parsed || typeof parsed !== "object") return null;
		const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
		const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
		const source = parsed.source === "form" ? "form" : parsed.source === "google_one_tap" ? "google_one_tap" : null;
		if (!source && !name && !email) return null;
		return {
			name,
			email,
			source: source || "form",
			capturedAt: typeof parsed.capturedAt === "number" ? parsed.capturedAt : Date.now(),
		};
	} catch {
		return null;
	}
}

export function firstNameFrom(name: string): string {
	const first = name.trim().split(/\s+/)[0] || "";
	return first;
}

export function oneTapSuccessMessage(name: string): string {
	const first = firstNameFrom(name);
	if (first) return `Signed in as ${first} — we saved your details so you don't have to retype them.`;
	return "Signed in — we saved your details so you don't have to retype them.";
}

export type OneTapPostBody = {
	credential: string;
	pagePath: string;
	referrer: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	utm_term: string | null;
	gclid: string | null;
	hf_test?: "1";
	page_url?: string;
};

export function buildOneTapPostBody(input: {
	credential: string;
	pagePath: string;
	referrer?: string | null;
	search?: string;
	pageUrl?: string;
	attribution?: Record<string, string | undefined>;
}): OneTapPostBody {
	const attribution = input.attribution || {};
	const search = input.search || "";
	const body: OneTapPostBody = {
		credential: input.credential.trim(),
		pagePath: safePagePath(input.pagePath),
		referrer: clipAttr(input.referrer, 500),
		utm_source: clipAttr(attribution.utm_source),
		utm_medium: clipAttr(attribution.utm_medium),
		utm_campaign: clipAttr(attribution.utm_campaign),
		utm_content: clipAttr(attribution.utm_content),
		utm_term: clipAttr(attribution.utm_term),
		gclid: clipAttr(attribution.gclid),
	};
	if (queryFlag(search, "hf_test") || (typeof input.pageUrl === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(input.pageUrl))) {
		body.hf_test = "1";
	}
	if (typeof input.pageUrl === "string" && input.pageUrl.trim()) body.page_url = input.pageUrl.trim().slice(0, 500);
	return body;
}

const INTENTIONAL_DISMISS_REASONS = new Set(["user_cancel", "tap_outside", "dismissed"]);
const SIGNED_OUT_OR_UNAVAILABLE_REASONS = new Set([
	"opt_out_or_no_session",
	"browser_not_supported",
	"unregistered_origin",
	"invalid_client",
	"missing_client_id",
	"secure_http_required",
	"unknown_reason",
	"auto_cancel",
	"issuing_failed",
	"cancel_called",
	"flow_restarted",
	"credential_returned",
	"suppressed_by_user",
]);

export function shouldRememberOneTapDismiss(notification: {
	isDismissedMoment?: () => boolean;
	isSkippedMoment?: () => boolean;
	isNotDisplayed?: () => boolean;
	getDismissedReason?: () => string;
	getSkippedReason?: () => string;
	getNotDisplayedReason?: () => string;
} | null | undefined): boolean {
	if (!notification) return false;
	if (notification.isNotDisplayed?.() === true) return false;
	const notDisplayedReason = notification.getNotDisplayedReason?.() || "";
	if (notDisplayedReason && SIGNED_OUT_OR_UNAVAILABLE_REASONS.has(notDisplayedReason)) return false;
	const dismissed = notification.isDismissedMoment?.() === true;
	const skipped = notification.isSkippedMoment?.() === true;
	if (!dismissed && !skipped) return false;
	const reason = ((dismissed ? notification.getDismissedReason?.() : notification.getSkippedReason?.()) || "").trim();
	if (!reason || SIGNED_OUT_OR_UNAVAILABLE_REASONS.has(reason)) return false;
	return INTENTIONAL_DISMISS_REASONS.has(reason);
}

export function clipAttr(value: unknown, max = 200): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export function safePagePath(value: unknown): string {
	if (typeof value !== "string") return "/";
	const trimmed = value.trim();
	if (!trimmed.startsWith("/") || trimmed.includes("://") || trimmed.includes("?") || trimmed.includes("#")) return "/";
	return trimmed.slice(0, 300) || "/";
}

export function googleOneTapNotes(pagePath: string): string {
	return `${GOOGLE_ONE_TAP_SOURCE} ${safePagePath(pagePath)}`;
}

export function buildGoogleOneTapJourney(body: OneTapRequestBody): Record<string, string> {
	const pagePath = safePagePath(body.pagePath);
	const journey: Record<string, string> = {
		source: GOOGLE_ONE_TAP_SOURCE,
		notes: googleOneTapNotes(pagePath),
		page_path: pagePath,
		lead_type: "google one tap",
		offer: "general",
	};
	const utmSource = clipAttr(body.utm_source);
	const utmMedium = clipAttr(body.utm_medium);
	const utmCampaign = clipAttr(body.utm_campaign);
	const utmContent = clipAttr(body.utm_content);
	const utmTerm = clipAttr(body.utm_term);
	const gclid = clipAttr(body.gclid);
	const referrer = clipAttr(body.referrer, 500);
	if (utmSource) journey.utm_source = utmSource;
	if (utmMedium) journey.utm_medium = utmMedium;
	if (utmCampaign) journey.utm_campaign = utmCampaign;
	if (utmContent) journey.utm_content = utmContent;
	if (utmTerm) journey.utm_term = utmTerm;
	if (gclid) journey.gclid = gclid;
	if (referrer) journey.referrer = referrer;
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) journey.hf_test = "1";
	return journey;
}

export function emailVerified(value: unknown): boolean {
	return value === true || value === "true";
}

export function issuerAllowed(value: unknown): boolean {
	return value === "accounts.google.com" || value === "https://accounts.google.com";
}

export function tokenExpired(exp: unknown, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
	const seconds = typeof exp === "number" ? exp : typeof exp === "string" && /^\d+$/.test(exp) ? Number(exp) : NaN;
	if (!Number.isFinite(seconds)) return true;
	return seconds <= nowSeconds;
}

export function validateGoogleTokenPayload(
	payload: GoogleTokenPayload | null | undefined,
	clientId: string,
	nowSeconds = Math.floor(Date.now() / 1000),
): TokenCheckResult {
	const expectedAud = resolveGoogleClientId(clientId);
	if (!expectedAud) return { ok: false, status: 503, error: "missing_client_id" };
	if (!payload || typeof payload !== "object") return { ok: false, status: 401, error: "invalid_token" };
	if (payload.aud !== expectedAud) return { ok: false, status: 401, error: "invalid_audience" };
	if (!issuerAllowed(payload.iss)) return { ok: false, status: 401, error: "invalid_issuer" };
	if (tokenExpired(payload.exp, nowSeconds)) return { ok: false, status: 401, error: "token_expired" };
	const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
	if (!email) return { ok: false, status: 400, error: "missing_email" };
	if (!emailVerified(payload.email_verified)) return { ok: false, status: 400, error: "email_unverified" };
	const givenName = typeof payload.given_name === "string" ? payload.given_name.trim() : "";
	const fullName = typeof payload.name === "string" ? payload.name.trim() : "";
	return {
		ok: true,
		identity: {
			email,
			name: fullName || givenName || email.split("@")[0] || "Website lead",
			givenName: givenName || firstNameFrom(fullName),
		},
	};
}

export function credentialLooksLikeJwt(value: unknown): value is string {
	if (typeof value !== "string") return false;
	const token = value.trim();
	if (!token || token.length > 4096) return false;
	return token.split(".").length === 3;
}

function normalizePath(pathname: string): string {
	if (!pathname) return "";
	const trimmed = pathname.trim();
	if (!trimmed) return "";
	const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
	if (withSlash.length > 1 && withSlash.endsWith("/")) return withSlash.slice(0, -1);
	return withSlash;
}
