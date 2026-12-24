import {
	buildReportEngagedActivity,
	capActiveSeconds,
	engagementDeviceLabel,
	mergeReportEngagementMetadata,
	parseReportEngagementBody,
	reportEngagementPath,
	shouldSendReportEngagementEmail,
	shouldSkipReportEngagement,
	viewIsFresh,
	type ReportEngagementMetadata,
	type ReportEngagementRow,
} from "@/lib/reportEngagement";
import { deliverReportEngagementAlert } from "@/lib/reportEngagementAlert";
import {
	clipHeader,
	isBotUserAgent,
	isHfTestValue,
	urlHasHfTest,
	type ReportLinkRow,
	type ReportViewRow,
} from "@/lib/reportLinks";
import { isSilentKnollTestAddress, testTrafficFromRequest } from "@/lib/testTraffic";

function testTrafficFromAddress(address: string | null | undefined): boolean {
	return isSilentKnollTestAddress(address);
}

export type ReportEngagementApiDeps = {
	getLinkByToken: (token: string) => Promise<ReportLinkRow | null>;
	getViewById: (id: string) => Promise<ReportViewRow | null>;
	upsert: (input: {
		path: string;
		referrer: string | null;
		metadata: ReportEngagementMetadata;
		merge: (previous: ReportEngagementMetadata | null, next: ReportEngagementMetadata) => ReportEngagementMetadata;
	}) => Promise<ReportEngagementRow>;
	claimFollowup: (id: number, metadata: ReportEngagementMetadata) => Promise<boolean>;
	listIdle?: (beforeIso: string) => Promise<ReportEngagementRow[]>;
	getLinkById?: (id: string) => Promise<ReportLinkRow | null>;
	notify?: (input: {
		leadName: string;
		propertyAddress: string;
		activeSeconds: number;
		maxScrollPct: number;
		furthestPage: number;
		totalPages: number;
		device: string;
	}) => Promise<void>;
	appendLeadActivity?: (input: {
		leadId: string | null;
		event: ReturnType<typeof buildReportEngagedActivity>;
	}) => Promise<void>;
	nowMs?: number;
};

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

export async function readEngagementBody(request: Request): Promise<unknown> {
	const raw = await request.text();
	if (!raw.trim()) throw new Error("invalid_body");
	return JSON.parse(raw) as unknown;
}

export async function handleReportEngagementRequest(request: Request, deps: ReportEngagementApiDeps): Promise<Response> {
	let body: unknown;
	try {
		body = await readEngagementBody(request);
	} catch {
		return json(400, { error: "Invalid request." });
	}
	const parsed = parseReportEngagementBody(body, request.url);
	if (!parsed.ok) {
		if (parsed.error === "not_found") return json(404, { error: "Not found" });
		return json(400, { error: "Invalid request." });
	}

	const userAgent = clipHeader(request.headers.get("user-agent"), 500);
	const referrer = clipHeader(request.headers.get("referer"), 500);
	const isBot = isBotUserAgent(userAgent);
	const hfTest =
		parsed.value.hfTest ||
		isHfTestValue((body as { hf_test?: unknown }).hf_test) ||
		urlHasHfTest(referrer) ||
		testTrafficFromRequest(request, {
			hfTest: (body as { hf_test?: unknown }).hf_test,
		});

	try {
		const link = await deps.getLinkByToken(parsed.value.token);
		if (!link || link.revoked_at) return json(404, { error: "Not found" });
		const view = await deps.getViewById(parsed.value.reportViewId);
		if (!view || view.report_link_id !== link.id) return json(404, { error: "Not found" });
		if (!viewIsFresh(view.viewed_at, deps.nowMs ?? Date.now())) return json(404, { error: "Not found" });

		const testTraffic =
			hfTest ||
			testTrafficFromRequest(request, {
				hfTest: (body as { hf_test?: unknown }).hf_test,
				address: link.property_address,
			});
		if (
			shouldSkipReportEngagement({
				hfTest: testTraffic,
				isBot,
				viewIsTest: view.is_test,
				viewIsBot: view.is_bot,
			})
		) {
			return json(200, { ok: true, stored: false, skipped: true });
		}

		const nowMs = deps.nowMs ?? Date.now();
		const nowIso = new Date(nowMs).toISOString();
		const metadata: ReportEngagementMetadata = {
			report_link_id: link.id,
			report_view_id: view.id,
			active_seconds: capActiveSeconds(parsed.value.activeSeconds, view.viewed_at, nowMs),
			max_scroll_pct: parsed.value.maxScrollPct,
			furthest_page: parsed.value.furthestPage,
			total_pages: parsed.value.totalPages,
			device: engagementDeviceLabel(userAgent || view.user_agent),
			last_heartbeat_at: nowIso,
			final: parsed.value.final,
		};

		const stored = await deps.upsert({
			path: reportEngagementPath(link.token),
			referrer,
			metadata,
			merge: mergeReportEngagementMetadata,
		});

		if (
			shouldSendReportEngagementEmail({
				activeSeconds: stored.metadata.active_seconds,
				final: stored.metadata.final,
				followupSent: Boolean(stored.metadata.followup_sent),
			})
		) {
			await sendFollowup(stored, link, deps);
		}

		return json(200, { ok: true, stored: true, skipped: false });
	} catch (error) {
		console.error("[report-engagement] not stored", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not record engagement." });
	}
}

export async function sweepIdleReportEngagements(deps: ReportEngagementApiDeps): Promise<{ checked: number; sent: number }> {
	if (!deps.listIdle || !deps.getLinkById) return { checked: 0, sent: 0 };
	const nowMs = deps.nowMs ?? Date.now();
	const beforeIso = new Date(nowMs - 2 * 60 * 1000).toISOString();
	const rows = await deps.listIdle(beforeIso);
	let sent = 0;
	for (const row of rows) {
		if (
			!shouldSendReportEngagementEmail({
				activeSeconds: row.metadata.active_seconds,
				final: true,
				followupSent: Boolean(row.metadata.followup_sent),
				lastHeartbeatAt: row.metadata.last_heartbeat_at,
				nowMs,
			})
		) {
			if (row.metadata.active_seconds < 5 && !row.metadata.followup_sent) {
				await deps.claimFollowup(row.id, { ...row.metadata, final: true });
			}
			continue;
		}
		const link = await deps.getLinkById(row.metadata.report_link_id);
		if (!link) continue;
		const didSend = await sendFollowup({ ...row, metadata: { ...row.metadata, final: true } }, link, deps);
		if (didSend) sent += 1;
	}
	return { checked: rows.length, sent };
}

async function sendFollowup(row: ReportEngagementRow, link: ReportLinkRow, deps: ReportEngagementApiDeps): Promise<boolean> {
	const claimed = await deps.claimFollowup(row.id, row.metadata);
	if (!claimed) return false;
	const payload = {
		leadName: link.lead_name,
		propertyAddress: link.property_address,
		activeSeconds: row.metadata.active_seconds,
		maxScrollPct: row.metadata.max_scroll_pct,
		furthestPage: row.metadata.furthest_page,
		totalPages: row.metadata.total_pages,
		device: row.metadata.device,
	};
	if (testTrafficFromAddress(link.property_address)) return false;
	try {
		await (deps.notify ?? deliverReportEngagementAlert)(payload);
	} catch (error) {
		console.error("[report-engagement] alert failed", error instanceof Error ? error.name : "Error");
	}
	if (deps.appendLeadActivity && link.lead_id) {
		try {
			await deps.appendLeadActivity({
				leadId: link.lead_id,
				event: buildReportEngagedActivity({
					reportLinkId: link.id,
					propertyAddress: link.property_address,
					device: row.metadata.device,
					activeSeconds: row.metadata.active_seconds,
					maxScrollPct: row.metadata.max_scroll_pct,
					furthestPage: row.metadata.furthest_page,
					totalPages: row.metadata.total_pages,
				}),
			});
		} catch (error) {
			console.error("[report-engagement] activity skipped", error instanceof Error ? error.name : "Error");
		}
	}
	return true;
}
