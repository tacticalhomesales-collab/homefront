import { strict as assert } from "node:assert";
import { PARTIAL_SWEEP_MAX_AGE_MS } from "./partialLead";
import { partialSweepTooOld, pickPartialSweepRow, planPartialSweep, sweepIdlePartialAlerts, type PartialSweepRow } from "./partialLeadSweep";

function row(overrides: Partial<PartialSweepRow> = {}): PartialSweepRow {
	return {
		session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83",
		form_name: "seller",
		source: "partial",
		name: null,
		phone: null,
		email: "test.visitor@example.com",
		address: "100 Test Street, Fallbrook, CA",
		area: null,
		budget: null,
		notes: null,
		fields: {},
		page_path: "/consultation",
		gclid: null,
		utm_source: "google",
		utm_medium: "cpc",
		utm_campaign: null,
		utm_content: null,
		utm_term: null,
		sms_consent: false,
		submitted: false,
		lead_id: null,
		updated_at: "2026-12-23T23:55:58.000Z",
		alert_count: 0,
		alert_fingerprint: null,
		...overrides,
	};
}

const nowMs = Date.parse("2026-12-23T23:58:30.000Z");

assert.equal(planPartialSweep({ rows: [row()], nowMs, minIdleMs: 30_000 }).send, true);
assert.equal(planPartialSweep({ rows: [row({ updated_at: "2026-12-23T23:58:10.000Z" })], nowMs, minIdleMs: 30_000 }).send, false);
assert.equal(planPartialSweep({ rows: [row({ submitted: true })], nowMs, minIdleMs: 0 }).send, false);
assert.equal(planPartialSweep({ rows: [row({ email: null, address: null, phone: null, name: null })], nowMs, minIdleMs: 0 }).send, false);
assert.equal(planPartialSweep({ rows: [row({ alert_count: 1, alert_fingerprint: "ea" })], nowMs, minIdleMs: 0 }).send, false);
assert.equal(planPartialSweep({ rows: [row({ address: "4657 Silent Knoll Dr, Fallbrook, CA 92028" })], nowMs, minIdleMs: 0 }).send, false);
assert.equal(planPartialSweep({ rows: [row({ email: null, address: "100 Test Street" })], nowMs, minIdleMs: 0 }).send, true);
const twoDaysAgo = new Date(nowMs - 2 * 24 * 60 * 60 * 1000).toISOString();
assert.equal(PARTIAL_SWEEP_MAX_AGE_MS, 24 * 60 * 60 * 1000);
assert.equal(partialSweepTooOld(twoDaysAgo, nowMs), true);
assert.equal(planPartialSweep({ rows: [row({ updated_at: twoDaysAgo })], nowMs, minIdleMs: 30_000 }).send, false);

const home = row({ form_name: "home_value", email: null, alert_count: 0 });
const seller = row({ form_name: "seller", email: "test.visitor@example.com" });
assert.equal(pickPartialSweepRow([home, seller])?.form_name, "seller");
const leave = planPartialSweep({ rows: [home, seller], nowMs, minIdleMs: 0 });
assert.equal(leave.send, true);
if (leave.send) {
	assert.equal(leave.formName, "seller");
	assert.equal(leave.title, "Unfinished form");
	assert.equal(leave.text.includes("test.visitor@example.com"), true);
}

async function runSweep() {
	const alerts: string[] = [];
	const claimed = new Set<string>();
	const result = await sweepIdlePartialAlerts({
		nowMs,
		listIdle: async () => [home, seller],
		claimAlert: async (sessionId) => {
			if (claimed.has(sessionId)) return false;
			claimed.add(sessionId);
			return true;
		},
		notify: async (_text, title) => {
			alerts.push(title);
		},
	});
	assert.equal(result.sent, 1);
	assert.deepEqual(alerts, ["Unfinished form"]);
}

async function runIdleEmailSweepOnce() {
	const idleEmail = row({
		email: "leave.behind@example.com",
		updated_at: "2026-12-23T23:57:50.000Z",
		alert_count: 0,
		alert_fingerprint: null,
	});
	assert.equal(nowMs - Date.parse(idleEmail.updated_at) > 30_000, true);
	const alerts: string[] = [];
	let stored = idleEmail;
	const deps = {
		nowMs,
		listIdle: async () => [stored],
		claimAlert: async (_sessionId: string, _formName: string, fingerprint: string, alertCount: number) => {
			if (stored.alert_count !== alertCount - 1) return false;
			stored = { ...stored, alert_count: alertCount, alert_fingerprint: fingerprint };
			return true;
		},
		notify: async (text: string, title: string) => {
			alerts.push(`${title}|${text}`);
		},
	};
	const first = await sweepIdlePartialAlerts(deps);
	assert.equal(first.checked, 1);
	assert.equal(first.sent, 1);
	assert.equal(alerts.length, 1);
	assert.equal(alerts[0]?.startsWith("Unfinished form|"), true);
	assert.equal(alerts[0]?.includes("leave.behind@example.com"), true);

	const second = await sweepIdlePartialAlerts(deps);
	assert.equal(second.sent, 0);
	assert.equal(alerts.length, 1);
}

async function runHfTestSweepNeverAlerts() {
	const alerts: string[] = [];
	const testRow = row({
		email: "qa.visitor@example.com",
		fields: { hf_test: true, saved_env: "production" },
		updated_at: "2026-12-23T23:57:00.000Z",
	});
	const silentKnoll = row({
		session_id: "aaaaaaaa-6d3e-4f91-9a27-1b6c0d5e7f83",
		email: "qa.visitor@example.com",
		address: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
		updated_at: "2026-12-23T23:57:00.000Z",
	});
	assert.equal(planPartialSweep({ rows: [testRow], nowMs, minIdleMs: 30_000 }).send, false);
	const result = await sweepIdlePartialAlerts({
		nowMs,
		listIdle: async () => [testRow, silentKnoll],
		claimAlert: async () => true,
		notify: async (_text, title) => {
			alerts.push(title);
		},
	});
	assert.equal(result.sent, 0);
	assert.deepEqual(alerts, []);
}

async function runStaleSweepNeverAlerts() {
	const alerts: string[] = [];
	const stale = row({
		email: "old.visitor@example.com",
		updated_at: twoDaysAgo,
	});
	const result = await sweepIdlePartialAlerts({
		nowMs,
		listIdle: async () => [stale],
		claimAlert: async () => true,
		notify: async (_text, title) => {
			alerts.push(title);
		},
	});
	assert.equal(result.sent, 0);
	assert.deepEqual(alerts, []);
}

Promise.all([runSweep(), runIdleEmailSweepOnce(), runHfTestSweepNeverAlerts(), runStaleSweepNeverAlerts()])
	.then(() => {
		console.log("partialLeadSweep tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
