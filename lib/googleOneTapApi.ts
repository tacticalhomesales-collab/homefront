import {
	GOOGLE_TOKENINFO_URL,
	ONE_TAP_EVENT_TYPE,
	buildGoogleOneTapJourney,
	credentialLooksLikeJwt,
	googleOneTapNotes,
	resolveGoogleClientId,
	safePagePath,
	validateGoogleTokenPayload,
	type GoogleTokenPayload,
	type OneTapRequestBody,
	type VerifiedGoogleIdentity,
} from "@/lib/googleOneTap";
import { parseSiteEvent } from "@/lib/siteEvent";
import type { LeadPayload } from "@/lib/leads";
import type { LeadAlertInput, LeadAlertMessage, LeadAlertStatus } from "@/lib/leadAlert";
import { testTrafficFromRequest } from "@/lib/testTraffic";

export type GoogleOneTapLeadResult =
	| { ok: true; lead?: { lead_phone?: string | null; lead_email?: string | null } | null }
	| { ok: false; error: string };

export type GoogleOneTapDeps = {
	clientId?: string;
	nowSeconds?: number;
	fetchImpl?: typeof fetch;
	createLead: (payload: LeadPayload) => Promise<GoogleOneTapLeadResult>;
	insertSiteEvent?: (row: Record<string, unknown>) => Promise<void>;
	planAlert: (input: LeadAlertInput) => { status: LeadAlertStatus; message: LeadAlertMessage | null };
	scheduleAlert?: (message: LeadAlertMessage) => void;
	demoResponse?: (body: OneTapRequestBody, requestUrl: string) => Response | null;
};

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

export async function verifyGoogleIdToken(
	credential: string,
	clientId: string,
	options: { fetchImpl?: typeof fetch; nowSeconds?: number } = {},
): Promise<ReturnType<typeof validateGoogleTokenPayload>> {
	const expected = resolveGoogleClientId(clientId);
	if (!expected) return { ok: false, status: 503, error: "missing_client_id" };
	if (!credentialLooksLikeJwt(credential)) return { ok: false, status: 401, error: "invalid_token" };
	const fetchImpl = options.fetchImpl || fetch;
	try {
		const response = await fetchImpl(`${GOOGLE_TOKENINFO_URL}?id_token=${encodeURIComponent(credential.trim())}`, {
			method: "GET",
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) return { ok: false, status: 401, error: "invalid_token" };
		const payload = (await response.json()) as GoogleTokenPayload;
		return validateGoogleTokenPayload(payload, expected, options.nowSeconds);
	} catch {
		return { ok: false, status: 401, error: "invalid_token" };
	}
}

function requestIsHfTest(body: OneTapRequestBody, req: Request): boolean {
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) return true;
	if (typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) return true;
	if (/(?:^|[?&])hf_test=1(?:&|$)/.test(req.url)) return true;
	return testTrafficFromRequest(req, {
		hfTest: body.hf_test,
		pageUrl: typeof body.page_url === "string" ? body.page_url : null,
	});
}

async function logCaptureEvent(
	body: OneTapRequestBody,
	requestUrl: string,
	insertSiteEvent?: GoogleOneTapDeps["insertSiteEvent"],
) {
	if (!insertSiteEvent) return;
	if (
		body.hf_test === 1 ||
		body.hf_test === "1" ||
		body.hf_test === true ||
		(typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) ||
		/(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl)
	) {
		return;
	}
	const parsed = parseSiteEvent({
		event_type: ONE_TAP_EVENT_TYPE,
		path: safePagePath(body.pagePath),
		gclid: typeof body.gclid === "string" ? body.gclid : null,
		utm_source: typeof body.utm_source === "string" ? body.utm_source : null,
		utm_medium: typeof body.utm_medium === "string" ? body.utm_medium : null,
		utm_campaign: typeof body.utm_campaign === "string" ? body.utm_campaign : null,
		utm_content: typeof body.utm_content === "string" ? body.utm_content : null,
		utm_term: typeof body.utm_term === "string" ? body.utm_term : null,
		referrer: typeof body.referrer === "string" ? body.referrer : null,
		hf_test: body.hf_test,
	});
	if (!parsed.ok || parsed.skipped) return;
	try {
		await insertSiteEvent(parsed.row);
	} catch (error) {
		console.error("[google-one-tap] event not stored", error instanceof Error ? error.name : "Error");
	}
}

export async function handleGoogleOneTapRequest(req: Request, deps: GoogleOneTapDeps): Promise<Response> {
	const clientId = resolveGoogleClientId(deps.clientId ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);
	if (!clientId) return json(503, { ok: false, error: "missing_client_id" });

	let body: OneTapRequestBody;
	try {
		body = (await req.json()) as OneTapRequestBody;
	} catch {
		return json(400, { ok: false, error: "invalid_body" });
	}

	if (typeof body.credential !== "string" || !body.credential.trim()) {
		return json(400, { ok: false, error: "missing_credential" });
	}

	const verified = await verifyGoogleIdToken(body.credential, clientId, {
		fetchImpl: deps.fetchImpl,
		nowSeconds: deps.nowSeconds,
	});
	if (!verified.ok) return json(verified.status, { ok: false, error: verified.error });

	const identity: VerifiedGoogleIdentity = verified.identity;
	const demo = deps.demoResponse?.(body, req.url) || null;
	const testTraffic = requestIsHfTest(body, req);
	if (demo && !testTraffic) {
		return json(200, {
			ok: true,
			demo: true,
			name: identity.name,
			email: identity.email,
			givenName: identity.givenName,
		});
	}

	const pagePath = safePagePath(body.pagePath);
	const notes = googleOneTapNotes(pagePath);
	const journey = {
		...buildGoogleOneTapJourney({ ...body, pagePath }),
		...(testTraffic ? { hf_test: "1", is_test: true } : {}),
	};
	const result = await deps.createLead({
		lead_name: identity.name,
		lead_phone: "",
		lead_email: identity.email,
		journey,
		notes,
	});

	if (!result.ok) {
		console.error("[google-one-tap] lead not saved");
		return json(500, { ok: false, error: "save_failed" });
	}

	await logCaptureEvent(body, req.url, deps.insertSiteEvent);

	const savedEmail = typeof result.lead?.lead_email === "string" ? result.lead.lead_email : identity.email;
	const savedPhone = typeof result.lead?.lead_phone === "string" ? result.lead.lead_phone : "";
	const plan = deps.planAlert({
		lead_name: identity.name,
		lead_phone: savedPhone,
		lead_email: savedEmail,
		journey,
		hf_test: body.hf_test ?? (testTraffic ? "1" : undefined),
		page_url: typeof body.page_url === "string" ? body.page_url : null,
		requestUrl: req.url,
		cookieHeader: req.headers.get("cookie"),
		userAgent: req.headers.get("user-agent"),
		host: req.headers.get("x-forwarded-host") || req.headers.get("host"),
		origin: req.headers.get("origin"),
	});

	if (plan.status === "queued" && plan.message) {
		deps.scheduleAlert?.(plan.message);
	} else if (plan.status === "skipped") {
		console.error("[lead-alert] not sent reason=missing_RESEND_API_KEY");
	} else {
		console.error("[lead-alert] suppressed");
	}

	return json(200, {
		ok: true,
		name: identity.name,
		email: identity.email,
		givenName: identity.givenName,
		alert: plan.status,
	});
}
