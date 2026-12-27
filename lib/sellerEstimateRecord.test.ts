import { strict as assert } from "node:assert";
import {
	formatEstimateAlertMoney,
	parseSellerEstimateRecord,
	partialRowIsTestSave,
	sellerEstimateAlertLine,
} from "./sellerEstimateRecord";
import { buildPartialAlertText } from "./partialLeadAlert";
import { markPartialLeadSaveEnv, mergePartialLeadFields, parsePartialLead } from "./partialLead";
import { planPartialSweep, sweepIdlePartialAlerts, type PartialSweepRow } from "./partialLeadSweep";
import { mergeHomeValueStepTwoJourney } from "./homeValueCapture";

assert.equal(formatEstimateAlertMoney(1_040_000), "$1.04M");
assert.equal(formatEstimateAlertMoney(1_110_000), "$1.11M");
assert.equal(formatEstimateAlertMoney(845_000), "$845K");

const shown = parseSellerEstimateRecord({
	outcome: "shown",
	low: 1_040_000,
	mid: 1_110_000,
	high: 1_190_000,
	shown_at: "2026-12-24T20:00:00.000Z",
	matched_address: "1377 Maloney St, San Marcos, CA 92069",
	recorded_at: "2026-12-24T20:00:00.000Z",
});
assert.equal(shown?.outcome, "shown");
assert.equal(sellerEstimateAlertLine(shown), "Saw value $1.04M–$1.19M (mid $1.11M), then left");
assert.equal(sellerEstimateAlertLine(parseSellerEstimateRecord({ outcome: "no_value", recorded_at: "2026-12-24T20:00:00.000Z" })), "No value shown (no AVM)");
assert.equal(sellerEstimateAlertLine(parseSellerEstimateRecord({ outcome: "left_before_loaded", recorded_at: "2026-12-24T20:00:00.000Z" })), "Left before the value loaded");
assert.equal(sellerEstimateAlertLine(parseSellerEstimateRecord({ outcome: "error", recorded_at: "2026-12-24T20:00:00.000Z" })), "Estimate error");
assert.equal(parseSellerEstimateRecord({ outcome: "shown", recorded_at: "2026-12-24T20:00:00.000Z" }), null);

assert.equal(partialRowIsTestSave({ hf_test: true }), true);
assert.equal(partialRowIsTestSave({ saved_env: "preview" }), true);
assert.equal(partialRowIsTestSave({ saved_env: "production" }), false);

const merged = mergePartialLeadFields({ estimate: shown, hf_test: true }, { city: "Fallbrook" });
assert.equal((merged.estimate as { outcome?: string }).outcome, "shown");
assert.equal(merged.hf_test, true);

const marked = markPartialLeadSaveEnv(
	{
		session_id: "visitor-session-01",
		form_name: "home_value",
		source: "partial",
		name: null,
		phone: null,
		email: null,
		address: "315 E Elder St",
		area: null,
		budget: null,
		notes: null,
		fields: {},
		page_path: "/consultation",
		gclid: null,
		utm_source: null,
		utm_medium: null,
		utm_campaign: null,
		utm_content: null,
		utm_term: null,
		sms_consent: false,
		submitted: false,
		lead_id: null,
		updated_at: "2026-12-24T19:44:00.000Z",
	},
	{ hfTest: true, vercelEnv: "preview" },
);
assert.equal(marked.fields.hf_test, true);
assert.equal(marked.fields.saved_env, "preview");

const parsed = parsePartialLead({
	session_id: "visitor-session-01",
	form_name: "home_value",
	address: "315 E Elder St",
	fields: { estimate: shown },
});
assert.equal(parsed.ok && !parsed.skipped && (parsed.row.fields.estimate as { mid?: number }).mid, 1_110_000);

const alertRow = {
	...marked,
	fields: { estimate: shown },
	updated_at: "2026-12-24T19:44:00.000Z",
};
const alertText = buildPartialAlertText(alertRow);
assert.equal(alertText.includes("Saw value $1.04M–$1.19M (mid $1.11M), then left"), true);
assert.equal(alertText.includes("estimate:"), false);
assert.equal(alertText.includes("[object Object]"), false);

const journey = mergeHomeValueStepTwoJourney(
	{ estimate: shown, capture_session: "visitor-session-01" },
	{ source: "seller_consultation" },
);
assert.equal((journey.estimate as { outcome?: string }).outcome, "shown");

function sweepRow(overrides: Partial<PartialSweepRow> = {}): PartialSweepRow {
	return {
		session_id: "62ac1cb3-6d3e-4f91-9a27-1b6c0d5e7f83",
		form_name: "home_value",
		source: "partial",
		name: null,
		phone: null,
		email: null,
		address: "315 E Elder St",
		area: null,
		budget: null,
		notes: null,
		fields: {},
		page_path: "/consultation",
		gclid: null,
		utm_source: null,
		utm_medium: null,
		utm_campaign: null,
		utm_content: null,
		utm_term: null,
		sms_consent: false,
		submitted: false,
		lead_id: null,
		updated_at: "2026-12-24T19:44:00.000Z",
		alert_count: 0,
		alert_fingerprint: null,
		...overrides,
	};
}

const nowMs = Date.parse("2026-12-24T19:45:31.000Z");
assert.equal(planPartialSweep({ rows: [sweepRow({ fields: { hf_test: true, saved_env: "preview" } })], nowMs, minIdleMs: 0 }).send, false);

async function runSweepDedupe() {
	const alerts: string[] = [];
	const first = sweepRow();
	const second = sweepRow({ session_id: "887ddbd7-6d3e-4f91-9a27-1b6c0d5e7f83" });
	const testRow = sweepRow({
		session_id: "aaaaaaaa-6d3e-4f91-9a27-1b6c0d5e7f83",
		fields: { hf_test: true, saved_env: "preview" },
	});
	const result = await sweepIdlePartialAlerts({
		nowMs,
		listIdle: async () => [first, second, testRow],
		listRecentAlerts: async () => [],
		claimAlert: async () => true,
		notify: async (text) => {
			alerts.push(text);
		},
	});
	assert.equal(result.sent, 1);
	assert.equal(alerts.length, 1);
	assert.equal(alerts[0]?.includes("315 E Elder St"), true);

	const blocked = await sweepIdlePartialAlerts({
		nowMs,
		listIdle: async () => [first],
		listRecentAlerts: async () => [{ address: "315 E Elder St", form_name: "home_value" }],
		claimAlert: async () => true,
		notify: async (text) => {
			alerts.push(text);
		},
	});
	assert.equal(blocked.sent, 0);
}

runSweepDedupe()
	.then(() => {
		console.log("sellerEstimateRecord tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
