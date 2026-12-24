import { supabaseAdmin } from "@/lib/supabaseServer";
import {
	REPORT_ENGAGEMENT_EVENT,
	type ReportEngagementMetadata,
	type ReportEngagementRow,
} from "@/lib/reportEngagement";
import type { ReportViewRow } from "@/lib/reportLinks";

export async function getReportViewById(id: string): Promise<ReportViewRow | null> {
	const { data, error } = await supabaseAdmin
		.from("report_views")
		.select("id, report_link_id, viewed_at, ip, user_agent, referrer, is_bot, is_test, source")
		.eq("id", id)
		.maybeSingle();
	if (error) throw new Error("report_engagement_store");
	return (data as ReportViewRow | null) ?? null;
}

export async function findReportEngagementByViewId(reportViewId: string): Promise<ReportEngagementRow | null> {
	const { data, error } = await supabaseAdmin
		.from("site_events")
		.select("id, created_at, event_type, path, metadata")
		.eq("event_type", REPORT_ENGAGEMENT_EVENT)
		.contains("metadata", { report_view_id: reportViewId })
		.order("created_at", { ascending: true })
		.limit(1)
		.maybeSingle();
	if (error) throw new Error("report_engagement_store");
	if (!data) return null;
	return asEngagementRow(data as Record<string, unknown>);
}

export async function insertReportEngagement(row: {
	path: string;
	referrer: string | null;
	metadata: ReportEngagementMetadata;
}): Promise<ReportEngagementRow> {
	const { data, error } = await supabaseAdmin
		.from("site_events")
		.insert({
			event_type: REPORT_ENGAGEMENT_EVENT,
			path: row.path,
			referrer: row.referrer,
			metadata: row.metadata,
		})
		.select("id, created_at, event_type, path, metadata")
		.single();
	if (error || !data) throw new Error("report_engagement_store");
	const parsed = asEngagementRow(data as Record<string, unknown>);
	if (!parsed) throw new Error("report_engagement_store");
	return parsed;
}

export async function updateReportEngagement(id: number, metadata: ReportEngagementMetadata): Promise<ReportEngagementRow> {
	const { data, error } = await supabaseAdmin
		.from("site_events")
		.update({ metadata })
		.eq("id", id)
		.eq("event_type", REPORT_ENGAGEMENT_EVENT)
		.select("id, created_at, event_type, path, metadata")
		.single();
	if (error || !data) throw new Error("report_engagement_store");
	const parsed = asEngagementRow(data as Record<string, unknown>);
	if (!parsed) throw new Error("report_engagement_store");
	return parsed;
}

export async function upsertReportEngagement(input: {
	path: string;
	referrer: string | null;
	metadata: ReportEngagementMetadata;
	merge: (previous: ReportEngagementMetadata | null, next: ReportEngagementMetadata) => ReportEngagementMetadata;
}): Promise<ReportEngagementRow> {
	const existing = await findReportEngagementByViewId(input.metadata.report_view_id);
	if (existing) {
		const metadata = input.merge(existing.metadata, input.metadata);
		return updateReportEngagement(existing.id, metadata);
	}
	try {
		return await insertReportEngagement({
			path: input.path,
			referrer: input.referrer,
			metadata: input.metadata,
		});
	} catch (error) {
		const raced = await findReportEngagementByViewId(input.metadata.report_view_id);
		if (!raced) throw error;
		const metadata = input.merge(raced.metadata, input.metadata);
		return updateReportEngagement(raced.id, metadata);
	}
}

export async function listIdleReportEngagements(beforeIso: string): Promise<ReportEngagementRow[]> {
	const { data, error } = await supabaseAdmin
		.from("site_events")
		.select("id, created_at, event_type, path, metadata")
		.eq("event_type", REPORT_ENGAGEMENT_EVENT)
		.lt("created_at", new Date(Date.now() + 60_000).toISOString())
		.order("created_at", { ascending: true })
		.limit(80);
	if (error) throw new Error("report_engagement_store");
	const rows = (Array.isArray(data) ? data : [])
		.map((row) => asEngagementRow(row as Record<string, unknown>))
		.filter((row): row is ReportEngagementRow => Boolean(row));
	return rows.filter((row) => {
		if (row.metadata.final || row.metadata.followup_sent) return false;
		return row.metadata.last_heartbeat_at < beforeIso;
	});
}

export async function claimReportEngagementFollowup(id: number, metadata: ReportEngagementMetadata): Promise<boolean> {
	if (metadata.followup_sent) return false;
	const next = { ...metadata, followup_sent: true, final: true };
	const { data, error } = await supabaseAdmin
		.from("site_events")
		.update({ metadata: next })
		.eq("id", id)
		.eq("event_type", REPORT_ENGAGEMENT_EVENT)
		.contains("metadata", { report_view_id: metadata.report_view_id })
		.or("metadata->>followup_sent.is.null,metadata->>followup_sent.eq.false")
		.select("id, metadata");
	if (error) throw new Error("report_engagement_store");
	const rows = Array.isArray(data) ? data : [];
	const claimed = rows.find((row) => {
		const meta = row.metadata && typeof row.metadata === "object" ? (row.metadata as ReportEngagementMetadata) : null;
		return Boolean(meta?.followup_sent);
	});
	return Boolean(claimed);
}

function asEngagementRow(data: Record<string, unknown>): ReportEngagementRow | null {
	if (typeof data.id !== "number" && typeof data.id !== "string") return null;
	const metadata = data.metadata && typeof data.metadata === "object" && !Array.isArray(data.metadata) ? (data.metadata as ReportEngagementMetadata) : null;
	if (!metadata || typeof metadata.report_view_id !== "string") return null;
	return {
		id: Number(data.id),
		created_at: typeof data.created_at === "string" ? data.created_at : new Date(0).toISOString(),
		event_type: typeof data.event_type === "string" ? data.event_type : REPORT_ENGAGEMENT_EVENT,
		path: typeof data.path === "string" ? data.path : "",
		metadata,
	};
}
