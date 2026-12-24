import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
	REPORT_ENGAGEMENT_MAX_SECONDS,
	buildReportEngagedActivity,
	capActiveSeconds,
	formatActiveDuration,
	mergeReportEngagementMetadata,
	parseReportEngagementBody,
	reportEngagementBody,
	reportEngagementSubject,
	reportPageSectionLabel,
	shouldSendReportEngagementEmail,
	shouldSkipReportEngagement,
} from "./reportEngagement";
import { handleReportEngagementRequest, sweepIdleReportEngagements } from "./reportEngagementApi";
import type { ReportEngagementMetadata, ReportEngagementRow } from "./reportEngagement";
import type { ReportLinkRow, ReportViewRow } from "./reportLinks";

const token = "A".repeat(43);
const viewId = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const linkId = "11111111-2222-4333-8444-555555555555";

assert.equal(formatActiveDuration(200), "3m 20s");
assert.equal(formatActiveDuration(9), "9s");
assert.equal(reportEngagementSubject("Test Lead", "123 Test St"), "Report viewed: Test Lead – 123 Test St");
assert.equal(
	reportEngagementBody({
		activeSeconds: 200,
		maxScrollPct: 80,
		furthestPage: 4,
		totalPages: 9,
		device: "Android",
	}),
	"Viewed 3m 20s · scrolled 80% · reached page 4 of 9 (comps) · Android",
);
assert.equal(reportPageSectionLabel(4, 9), "comps");
assert.equal(reportPageSectionLabel(7, 10), null);

assert.equal(shouldSkipReportEngagement({ hfTest: true, isBot: false, viewIsTest: false, viewIsBot: false }), true);
assert.equal(shouldSkipReportEngagement({ hfTest: false, isBot: true, viewIsTest: false, viewIsBot: false }), true);
assert.equal(shouldSkipReportEngagement({ hfTest: false, isBot: false, viewIsTest: true, viewIsBot: false }), true);
assert.equal(shouldSkipReportEngagement({ hfTest: false, isBot: false, viewIsTest: false, viewIsBot: false }), false);

const viewedAt = "2026-12-24T02:00:00.000Z";
assert.equal(capActiveSeconds(50, viewedAt, Date.parse("2026-12-24T02:00:20.000Z")), 35);
assert.equal(capActiveSeconds(REPORT_ENGAGEMENT_MAX_SECONDS + 90, viewedAt, Date.parse("2026-12-24T08:00:00.000Z")), REPORT_ENGAGEMENT_MAX_SECONDS);

const parsed = parseReportEngagementBody(
	{
		token,
		report_view_id: viewId,
		active_seconds: 12,
		max_scroll_pct: 40,
		furthest_page: 3,
		total_pages: 9,
		final: false,
	},
	"https://preview.example/api/reports/engagement",
);
assert.equal(parsed.ok, true);
assert.equal(
	parseReportEngagementBody(
		{ token, report_view_id: viewId, active_seconds: 12, max_scroll_pct: 40, furthest_page: 3, total_pages: 9, hf_test: "1" },
		"https://preview.example/api/reports/engagement",
	).ok &&
		(
			parseReportEngagementBody(
				{ token, report_view_id: viewId, active_seconds: 12, max_scroll_pct: 40, furthest_page: 3, total_pages: 9, hf_test: "1" },
				"https://preview.example/api/reports/engagement",
			) as { ok: true; value: { hfTest: boolean } }
		).value.hfTest,
	true,
);

const merged = mergeReportEngagementMetadata(
	{
		report_link_id: linkId,
		report_view_id: viewId,
		active_seconds: 10,
		max_scroll_pct: 20,
		furthest_page: 2,
		total_pages: 9,
		device: "Android",
		last_heartbeat_at: "2026-12-24T02:00:10.000Z",
		final: false,
	},
	{
		report_link_id: linkId,
		report_view_id: viewId,
		active_seconds: 8,
		max_scroll_pct: 55,
		furthest_page: 1,
		total_pages: 9,
		device: "Android",
		last_heartbeat_at: "2026-12-24T02:00:22.000Z",
		final: true,
	},
);
assert.equal(merged.active_seconds, 10);
assert.equal(merged.max_scroll_pct, 55);
assert.equal(merged.furthest_page, 2);
assert.equal(merged.final, true);

assert.equal(shouldSendReportEngagementEmail({ activeSeconds: 4, final: true, followupSent: false }), false);
assert.equal(shouldSendReportEngagementEmail({ activeSeconds: 5, final: true, followupSent: false }), true);
assert.equal(shouldSendReportEngagementEmail({ activeSeconds: 30, final: true, followupSent: true }), false);

const activity = buildReportEngagedActivity({
	reportLinkId: linkId,
	propertyAddress: "123 Test St",
	device: "Android",
	activeSeconds: 20,
	maxScrollPct: 80,
	furthestPage: 4,
	totalPages: 9,
	at: "2026-12-24T02:10:00.000Z",
});
assert.equal(activity.type, "report_engaged");

const link: ReportLinkRow = {
	id: linkId,
	token,
	lead_id: null,
	lead_name: "TEST Kienan",
	property_address: "1234 Sample Ridge Way",
	lead_email: null,
	storage_path: "x.pdf",
	created_at: viewedAt,
	created_by: "test",
	revoked_at: null,
	first_viewed_at: null,
	view_count: 0,
	last_alerted_at: null,
};

const view: ReportViewRow = {
	id: viewId,
	report_link_id: linkId,
	viewed_at: viewedAt,
	ip: null,
	user_agent: "Mozilla/5.0 (Linux; Android 14) Chrome/120.0.0.0 Mobile Safari/537.36",
	referrer: null,
	is_bot: false,
	is_test: false,
	source: "page_get",
};

function memoryDeps(seed?: ReportEngagementRow) {
	let row = seed || null;
	const alerts: string[] = [];
	return {
		alerts,
		get row() {
			return row;
		},
		deps: {
			nowMs: Date.parse("2026-12-24T02:00:40.000Z"),
			getLinkByToken: async (value: string) => (value === token ? link : null),
			getLinkById: async (id: string) => (id === linkId ? link : null),
			getViewById: async (id: string) => (id === viewId ? view : null),
			upsert: async (input: {
				path: string;
				referrer: string | null;
				metadata: ReportEngagementMetadata;
				merge: (previous: ReportEngagementMetadata | null, next: ReportEngagementMetadata) => ReportEngagementMetadata;
			}) => {
				const metadata = input.merge(row?.metadata || null, input.metadata);
				row = {
					id: 7,
					created_at: viewedAt,
					event_type: "report_engagement",
					path: input.path,
					metadata,
				};
				return row;
			},
			claimFollowup: async (_id: number, metadata: ReportEngagementMetadata) => {
				if (!row || row.metadata.followup_sent) return false;
				row = { ...row, metadata: { ...metadata, followup_sent: true, final: true } };
				return true;
			},
			listIdle: async () => (row && !row.metadata.followup_sent ? [row] : []),
			notify: async (input: { leadName: string }) => {
				alerts.push(input.leadName);
			},
		},
	};
}

const chromeUa = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

async function post(body: unknown, ua = chromeUa) {
	return new Request("https://preview.example/api/reports/engagement", {
		method: "POST",
		headers: { "Content-Type": "application/json", "user-agent": ua },
		body: JSON.stringify(body),
	});
}

async function runApiChecks() {
	const live = memoryDeps();
	const heartbeat = await handleReportEngagementRequest(
		await post({
			token,
			report_view_id: viewId,
			active_seconds: 12,
			max_scroll_pct: 40,
			furthest_page: 2,
			total_pages: 9,
			final: false,
		}),
		live.deps,
	);
	assert.equal(heartbeat.status, 200);
	assert.equal(live.row?.path, `/report/${token}`);
	assert.equal(live.row?.metadata.active_seconds, 12);
	assert.equal(live.alerts.length, 0);

	const skipped = memoryDeps();
	const testResponse = await handleReportEngagementRequest(
		await post({
			token,
			report_view_id: viewId,
			active_seconds: 12,
			max_scroll_pct: 40,
			furthest_page: 2,
			total_pages: 9,
			hf_test: "1",
		}),
		skipped.deps,
	);
	assert.equal(((await testResponse.json()) as { skipped?: boolean }).skipped, true);
	assert.equal(skipped.row, null);

	const botResponse = await handleReportEngagementRequest(
		await post(
			{
				token,
				report_view_id: viewId,
				active_seconds: 12,
				max_scroll_pct: 40,
				furthest_page: 2,
				total_pages: 9,
			},
			"Mozilla/5.0 HeadlessChrome/120.0",
		),
		memoryDeps().deps,
	);
	assert.equal(((await botResponse.json()) as { skipped?: boolean }).skipped, true);

	const forged = await handleReportEngagementRequest(
		await post({
			token,
			report_view_id: "bbbbbbbb-cccc-4ddd-8eee-ffffffffffff",
			active_seconds: 12,
			max_scroll_pct: 40,
			furthest_page: 2,
			total_pages: 9,
		}),
		memoryDeps().deps,
	);
	assert.equal(forged.status, 404);

	const ending = memoryDeps();
	await handleReportEngagementRequest(
		await post({
			token,
			report_view_id: viewId,
			active_seconds: 20,
			max_scroll_pct: 80,
			furthest_page: 4,
			total_pages: 9,
			final: true,
		}),
		ending.deps,
	);
	assert.equal(ending.alerts.length, 1);
	await handleReportEngagementRequest(
		await post({
			token,
			report_view_id: viewId,
			active_seconds: 25,
			max_scroll_pct: 90,
			furthest_page: 5,
			total_pages: 9,
			final: true,
		}),
		ending.deps,
	);
	assert.equal(ending.alerts.length, 1);

	const idle = memoryDeps({
		id: 9,
		created_at: viewedAt,
		event_type: "report_engagement",
		path: `/report/${token}`,
		metadata: {
			report_link_id: linkId,
			report_view_id: viewId,
			active_seconds: 18,
			max_scroll_pct: 50,
			furthest_page: 3,
			total_pages: 9,
			device: "Android",
			last_heartbeat_at: "2026-12-24T01:57:00.000Z",
			final: false,
		},
	});
	idle.deps.nowMs = Date.parse("2026-12-24T02:00:00.000Z");
	const swept = await sweepIdleReportEngagements(idle.deps);
	assert.equal(swept.sent, 1);
	assert.equal(idle.alerts.length, 1);

	const page = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/report/[token]/page.tsx"), "utf8");
	assert.equal(page.includes("ReportEngagementTracker"), true);
	assert.equal(page.includes("reportViewId"), true);

	const tracker = readFileSync(
		path.join(path.dirname(fileURLToPath(import.meta.url)), "../components/report/ReportEngagementTracker.tsx"),
		"utf8",
	);
	assert.equal(tracker.includes("visibilitychange"), true);
	assert.equal(tracker.includes("sendBeacon"), true);
	assert.equal(tracker.includes("IntersectionObserver"), true);
	assert.equal(tracker.includes("keepalive"), true);

	const viewRoute = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/api/reports/view/route.ts"), "utf8");
	assert.equal(viewRoute.includes("REPORT_ALERT_THROTTLE_MS") || viewRoute.includes("shouldSendReportAlert"), true);
	assert.equal(viewRoute.includes("report_engagement"), false);
}

runApiChecks()
	.then(() => {
		console.log("reportEngagement tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
