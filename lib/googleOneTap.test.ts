import { strict as assert } from "node:assert";
import {
	ONE_TAP_DISMISS_MS,
	buildGoogleOneTapJourney,
	buildOneTapPostBody,
	googleOneTapNotes,
	isAllowedOneTapPath,
	oneTapSuccessMessage,
	parseCapturedLeadIdentity,
	shouldPromptGoogleOneTap,
	shouldRememberOneTapDismiss,
	validateGoogleTokenPayload,
} from "./googleOneTap";
import { handleGoogleOneTapRequest } from "./googleOneTapApi";
import type { LeadAlertInput } from "./leadAlert";
import type { LeadPayload } from "./leads";

const CLIENT_ID = "homefront-one-tap.apps.googleusercontent.com";
const NOW = 1_800_000_000;

function jwt() {
	return "aaa.bbb.ccc";
}

function validPayload(overrides: Record<string, unknown> = {}) {
	return {
		aud: CLIENT_ID,
		iss: "https://accounts.google.com",
		email: "ada@example.com",
		email_verified: "true",
		exp: NOW + 3600,
		name: "Ada Lovelace",
		given_name: "Ada",
		...overrides,
	};
}

function request(body: unknown) {
	return new Request("https://www.thehomefront.ai/api/lead/google-one-tap", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}

function tokenFetch(payload: unknown, status = 200): typeof fetch {
	return (async () =>
		new Response(JSON.stringify(payload), {
			status,
			headers: { "Content-Type": "application/json" },
		})) as typeof fetch;
}

assert.equal(isAllowedOneTapPath("/"), true);
assert.equal(isAllowedOneTapPath("/consultation"), true);
assert.equal(isAllowedOneTapPath("/market-report"), true);
assert.equal(isAllowedOneTapPath("/neighbor-news"), true);
assert.equal(isAllowedOneTapPath("/neighbor-news/fallbrook"), true);
assert.equal(isAllowedOneTapPath("/buying"), true);
assert.equal(isAllowedOneTapPath("/sell"), true);
assert.equal(isAllowedOneTapPath("/about"), true);
assert.equal(isAllowedOneTapPath("/blog"), true);
assert.equal(isAllowedOneTapPath("/blog/va-loan-basics"), true);
assert.equal(isAllowedOneTapPath("/areas"), true);
assert.equal(isAllowedOneTapPath("/real-estate/fallbrook"), true);
assert.equal(isAllowedOneTapPath("/real-estate/oceanside"), true);
assert.equal(isAllowedOneTapPath("/choose"), true);
assert.equal(isAllowedOneTapPath("/privacy-policy"), true);
assert.equal(isAllowedOneTapPath("/admin"), false);
assert.equal(isAllowedOneTapPath("/admin/leads"), false);
assert.equal(isAllowedOneTapPath("/chat"), false);
assert.equal(isAllowedOneTapPath("/chat/inbox"), false);
assert.equal(isAllowedOneTapPath("/inbox"), false);
assert.equal(isAllowedOneTapPath("/partner"), false);
assert.equal(isAllowedOneTapPath("/api/lead"), false);
assert.equal(isAllowedOneTapPath("/report/abc"), false);
assert.equal(isAllowedOneTapPath("/r/fZUW4x_n"), false);
assert.equal(isAllowedOneTapPath("/market-analysis/W66RZMAS"), false);
assert.equal(isAllowedOneTapPath("/415-9th-street-td6uyhwl"), false);
assert.equal(isAllowedOneTapPath("/market-report"), true);
assert.equal(isAllowedOneTapPath("/reviews"), true);

assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=buyer",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=buyer&gclid=abc&utm_source=google&utm_medium=cpc",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/buying",
		search: "?gclid=abc&utm_source=google&hf_test=1&hf_onetap_test=1",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=buyer&hf_test=1&hf_onetap_test=1",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=seller",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=pcs",
	}),
	true,
);
assert.equal(shouldPromptGoogleOneTap({ clientId: "", pathname: "/" }), false);
assert.equal(shouldPromptGoogleOneTap({ clientId: CLIENT_ID, pathname: "/blog" }), true);
assert.equal(shouldPromptGoogleOneTap({ clientId: CLIENT_ID, pathname: "/blog/va-loan-basics" }), true);
assert.equal(shouldPromptGoogleOneTap({ clientId: CLIENT_ID, pathname: "/admin/leads" }), false);
assert.equal(shouldPromptGoogleOneTap({ clientId: CLIENT_ID, pathname: "/chat/inbox" }), false);
assert.equal(shouldPromptGoogleOneTap({ clientId: CLIENT_ID, pathname: "/inbox" }), false);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		search: "?hf_test=1",
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		search: "?hf_test=1&hf_onetap_test=1",
	}),
	true,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		identity: { name: "Ada", email: "ada@example.com", source: "google_one_tap", capturedAt: Date.now() },
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/blog/va-loan-basics",
		identity: { name: "Ada", email: "ada@example.com", source: "google_one_tap", capturedAt: Date.now() },
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/consultation",
		search: "?offer=buyer",
		identity: { name: "Ada", email: "", source: "form", capturedAt: Date.now() },
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		identity: { name: "Ada", email: "", source: "form", capturedAt: Date.now() },
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		dismissedAt: Date.now() - 60_000,
		now: Date.now(),
	}),
	false,
);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		dismissedAt: Date.now() - ONE_TAP_DISMISS_MS - 1,
		now: Date.now(),
	}),
	true,
);

assert.equal(parseCapturedLeadIdentity('{"name":"Ada","email":"ada@example.com","source":"google_one_tap","capturedAt":1}')?.email, "ada@example.com");
assert.equal(parseCapturedLeadIdentity("not-json"), null);
assert.equal(oneTapSuccessMessage("Ada Lovelace"), "Signed in as Ada — we saved your details so you don't have to retype them.");
assert.equal(googleOneTapNotes("/consultation"), "google_one_tap /consultation");
assert.equal(buildGoogleOneTapJourney({ pagePath: "/sell", utm_source: "google", gclid: "abc" }).source, "google_one_tap");
assert.equal(buildGoogleOneTapJourney({ pagePath: "/sell", utm_source: "google", gclid: "abc" }).notes, "google_one_tap /sell");

const postBody = buildOneTapPostBody({
	credential: " aaa.bbb.ccc ",
	pagePath: "/consultation",
	referrer: "https://www.google.com/",
	search: "?utm_source=google&gclid=abc&hf_test=1",
	pageUrl: "https://www.thehomefront.ai/consultation?hf_test=1",
	attribution: { utm_source: "google", utm_medium: "cpc", utm_campaign: "va", utm_content: "buyer", utm_term: "fallbrook real estate", gclid: "abc" },
});
assert.equal(postBody.credential, "aaa.bbb.ccc");
assert.equal(postBody.pagePath, "/consultation");
assert.equal(postBody.utm_source, "google");
assert.equal(postBody.utm_term, "fallbrook real estate");
assert.equal(postBody.gclid, "abc");
assert.equal(postBody.hf_test, "1");

assert.equal(shouldRememberOneTapDismiss({ isDismissedMoment: () => true, getDismissedReason: () => "credential_returned" }), false);
assert.equal(shouldRememberOneTapDismiss({ isDismissedMoment: () => true, getDismissedReason: () => "cancel_called" }), false);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => true, getSkippedReason: () => "user_cancel" }), true);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => true, getSkippedReason: () => "tap_outside" }), true);
assert.equal(shouldRememberOneTapDismiss({ isDismissedMoment: () => true, getDismissedReason: () => "dismissed" }), true);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => false, isDismissedMoment: () => false }), false);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => true, getSkippedReason: () => "" }), false);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => true }), false);
assert.equal(shouldRememberOneTapDismiss({ isNotDisplayed: () => true, getNotDisplayedReason: () => "opt_out_or_no_session" }), false);
assert.equal(shouldRememberOneTapDismiss({ isNotDisplayed: () => true, getNotDisplayedReason: () => "browser_not_supported" }), false);
assert.equal(shouldRememberOneTapDismiss({ isNotDisplayed: () => true, getNotDisplayedReason: () => "unregistered_origin" }), false);
assert.equal(shouldRememberOneTapDismiss({ isSkippedMoment: () => true, getSkippedReason: () => "auto_cancel" }), false);
assert.equal(
	shouldPromptGoogleOneTap({
		clientId: CLIENT_ID,
		pathname: "/",
		dismissedAt: null,
	}),
	true,
);

const validCheck = validateGoogleTokenPayload(validPayload(), CLIENT_ID, NOW);
assert.equal(validCheck.ok, true);
if (validCheck.ok) {
	assert.equal(validCheck.identity.email, "ada@example.com");
	assert.equal(validCheck.identity.givenName, "Ada");
}
assert.equal(validateGoogleTokenPayload(validPayload({ aud: "other-client" }), CLIENT_ID, NOW).ok, false);
assert.equal(validateGoogleTokenPayload(validPayload({ aud: "other-client" }), CLIENT_ID, NOW).status, 401);
assert.equal(validateGoogleTokenPayload(validPayload({ email_verified: false }), CLIENT_ID, NOW).status, 400);
assert.equal(validateGoogleTokenPayload(validPayload({ exp: NOW - 1 }), CLIENT_ID, NOW).status, 401);
assert.equal(validateGoogleTokenPayload(validPayload(), "", NOW).status, 503);

async function runApiTests() {
	const saved: LeadPayload[] = [];
	const events: Record<string, unknown>[] = [];
	const alerts: LeadAlertInput[] = [];

	const deps = {
		clientId: CLIENT_ID,
		nowSeconds: NOW,
		fetchImpl: tokenFetch(validPayload()),
		createLead: async (payload: LeadPayload) => {
			saved.push(payload);
			return { ok: true as const, lead: { lead_phone: "", lead_email: payload.lead_email || null } };
		},
		insertSiteEvent: async (row: Record<string, unknown>) => {
			events.push(row);
		},
		planAlert: (input: LeadAlertInput) => {
			alerts.push(input);
			return { status: "queued" as const, message: { to: "kienan@thehomefront.ai", subject: "lead", text: "lead", html: "lead" } };
		},
		scheduleAlert: () => {},
	};

	const missingClient = await handleGoogleOneTapRequest(request({ credential: jwt() }), { ...deps, clientId: "" });
	assert.equal(missingClient.status, 503);
	assert.equal(((await missingClient.json()) as { error?: string }).error, "missing_client_id");

	const missingCredential = await handleGoogleOneTapRequest(request({ pagePath: "/" }), deps);
	assert.equal(missingCredential.status, 400);

	const badAud = await handleGoogleOneTapRequest(request({ credential: jwt(), pagePath: "/" }), {
		...deps,
		fetchImpl: tokenFetch(validPayload({ aud: "wrong-client.apps.googleusercontent.com" })),
	});
	assert.equal(badAud.status, 401);
	assert.equal(saved.length, 0);

	const unverified = await handleGoogleOneTapRequest(request({ credential: jwt(), pagePath: "/" }), {
		...deps,
		fetchImpl: tokenFetch(validPayload({ email_verified: false })),
	});
	assert.equal(unverified.status, 400);
	assert.equal(saved.length, 0);

	const ok = await handleGoogleOneTapRequest(
		request({
			credential: jwt(),
			pagePath: "/consultation",
			referrer: "https://www.google.com/",
			utm_source: "google",
			utm_medium: "cpc",
			utm_campaign: "va",
			utm_content: "buyer_shortlist",
			utm_term: "fallbrook real estate",
			gclid: "abc",
		}),
		deps,
	);
	assert.equal(ok.status, 200);
	const okBody = (await ok.json()) as { ok?: boolean; email?: string; name?: string };
	assert.equal(okBody.ok, true);
	assert.equal(okBody.email, "ada@example.com");
	assert.equal(okBody.name, "Ada Lovelace");
	assert.equal(saved.length, 1);
	assert.equal(saved[0]?.lead_email, "ada@example.com");
	assert.equal(saved[0]?.lead_phone, "");
	assert.equal(saved[0]?.notes, "google_one_tap /consultation");
	assert.equal((saved[0]?.journey as { source?: string } | undefined)?.source, "google_one_tap");
	assert.equal(events.length, 1);
	assert.equal(events[0]?.event_type, "submit_success");
	assert.equal(events[0]?.path, "/consultation");
	assert.equal(events[0]?.utm_term, "fallbrook real estate");
	assert.equal(events[0]?.utm_content, "buyer_shortlist");
	assert.equal(alerts.length, 1);
	assert.equal(alerts[0]?.lead_email, "ada@example.com");
}

runApiTests()
	.then(() => {
		console.log("googleOneTap tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
