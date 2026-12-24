import { strict as assert } from "node:assert";
import { oneTapMomentLog, oneTapSuppressionReason, userAgentFamily } from "./oneTapAnalytics";

const CLIENT_ID = "homefront-one-tap.apps.googleusercontent.com";

assert.equal(userAgentFamily("Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36"), "chrome");
assert.equal(userAgentFamily("Mozilla/5.0 SamsungBrowser/24.0 Chrome/120.0.0.0 Mobile Safari/537.36"), "samsung");
assert.equal(userAgentFamily("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"), "safari");
assert.equal(userAgentFamily("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.0"), "in-app");
assert.equal(userAgentFamily("Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36 [FBAN/FB4A;FBAV/450.0.0.0]"), "in-app");
assert.equal(userAgentFamily("Mozilla/5.0 Firefox/120.0"), "other");

assert.equal(oneTapSuppressionReason({ clientId: "", pathname: "/" }), "missing_client_id");
assert.equal(oneTapSuppressionReason({ clientId: CLIENT_ID, pathname: "/admin/leads" }), "excluded_path");
assert.equal(oneTapSuppressionReason({ clientId: CLIENT_ID, pathname: "/", search: "?hf_test=1" }), "hf_test");
assert.equal(oneTapSuppressionReason({ clientId: CLIENT_ID, pathname: "/", search: "?hf_test=1&hf_onetap_test=1" }), null);
assert.equal(
	oneTapSuppressionReason({
		clientId: CLIENT_ID,
		pathname: "/",
		identity: { name: "Ada", email: "ada@example.com", source: "google_one_tap", capturedAt: 1 },
	}),
	"known_lead",
);
assert.equal(
	oneTapSuppressionReason({
		clientId: CLIENT_ID,
		pathname: "/",
		dismissedAt: Date.now() - 60_000,
		now: Date.now(),
	}),
	"dismiss_cooldown",
);

assert.deepEqual(oneTapMomentLog({ isDisplayed: () => true }), { event: "one_tap_shown" });
assert.deepEqual(oneTapMomentLog({ isNotDisplayed: () => true, getNotDisplayedReason: () => "opt_out_or_no_session" }), {
	event: "one_tap_not_displayed",
	reason: "opt_out_or_no_session",
});
assert.deepEqual(oneTapMomentLog({ isSkippedMoment: () => true, getSkippedReason: () => "user_cancel" }), {
	event: "one_tap_skipped",
	reason: "user_cancel",
});
assert.deepEqual(oneTapMomentLog({ isDismissedMoment: () => true, getDismissedReason: () => "credential_returned" }), {
	event: "one_tap_dismissed",
	reason: "credential_returned",
});
assert.deepEqual(
	oneTapMomentLog({
		isNotDisplayed: () => {
			throw new Error("fedcm");
		},
		isSkippedMoment: () => {
			throw new Error("fedcm");
		},
		isDismissedMoment: () => {
			throw new Error("fedcm");
		},
	}),
	{ event: "one_tap_shown", reason: "fedcm_or_unknown" },
);

console.log("oneTapAnalytics tests passed");
