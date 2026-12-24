import { supabaseAdmin } from "@/lib/supabaseServer";
import {
	REPORT_BUCKET,
	type ReportLinkRow,
	type ReportViewRow,
	type ReportViewSource,
} from "@/lib/reportLinks";
import {
	appendActivityToJourney,
	journeyRecord,
	pickLeadForReport,
	type MatchedLeadContact,
	type ReportLeadActivityEvent,
	type ReportLeadMatchRow,
} from "@/lib/reportLeadActivity";

const LINK_COLUMNS =
	"id, token, lead_id, lead_name, property_address, lead_email, storage_path, created_at, created_by, revoked_at, first_viewed_at, view_count, last_alerted_at";

export async function insertReportLink(row: {
	id: string;
	token: string;
	lead_id: string | null;
	lead_name: string;
	property_address: string;
	lead_email: string | null;
	storage_path: string;
	created_by: string;
}): Promise<ReportLinkRow> {
	const { data, error } = await supabaseAdmin.from("report_links").insert(row).select(LINK_COLUMNS).single();
	if (error || !data) throw new Error("report_store");
	return data as ReportLinkRow;
}

export async function getReportLinkByToken(token: string): Promise<ReportLinkRow | null> {
	const { data, error } = await supabaseAdmin.from("report_links").select(LINK_COLUMNS).eq("token", token).maybeSingle();
	if (error) throw new Error("report_store");
	return (data as ReportLinkRow | null) ?? null;
}

export async function getReportLinkById(id: string): Promise<ReportLinkRow | null> {
	const { data, error } = await supabaseAdmin.from("report_links").select(LINK_COLUMNS).eq("id", id).maybeSingle();
	if (error) throw new Error("report_store");
	return (data as ReportLinkRow | null) ?? null;
}

export async function uploadReportPdf(storagePath: string, bytes: Uint8Array): Promise<void> {
	const { error } = await supabaseAdmin.storage.from(REPORT_BUCKET).upload(storagePath, bytes, {
		contentType: "application/pdf",
		upsert: false,
	});
	if (error) throw new Error("report_store");
}

export async function downloadReportPdf(storagePath: string): Promise<Blob> {
	const { data, error } = await supabaseAdmin.storage.from(REPORT_BUCKET).download(storagePath);
	if (error || !data) throw new Error("report_store");
	return data;
}

export async function insertReportView(row: {
	report_link_id: string;
	ip: string | null;
	user_agent: string | null;
	referrer: string | null;
	is_bot: boolean;
	is_test: boolean;
	source: ReportViewSource;
}): Promise<void> {
	const { error } = await supabaseAdmin.from("report_views").insert(row);
	if (error) throw new Error("report_store");
}

export async function listReportViews(reportLinkId: string): Promise<ReportViewRow[]> {
	const { data, error } = await supabaseAdmin
		.from("report_views")
		.select("id, report_link_id, viewed_at, ip, user_agent, referrer, is_bot, is_test, source")
		.eq("report_link_id", reportLinkId)
		.order("viewed_at", { ascending: false })
		.limit(200);
	if (error) throw new Error("report_store");
	return (data ?? []) as ReportViewRow[];
}

export async function recordCountedView(link: ReportLinkRow, viewedAt: string): Promise<ReportLinkRow> {
	const nextCount = link.view_count + 1;
	const { data, error } = await supabaseAdmin
		.from("report_links")
		.update({
			view_count: nextCount,
			first_viewed_at: link.first_viewed_at ?? viewedAt,
		})
		.eq("id", link.id)
		.select(LINK_COLUMNS)
		.single();
	if (error || !data) throw new Error("report_store");
	return data as ReportLinkRow;
}

export async function markReportAlerted(id: string, alertedAt: string): Promise<void> {
	const { error } = await supabaseAdmin.from("report_links").update({ last_alerted_at: alertedAt }).eq("id", id);
	if (error) throw new Error("report_store");
}

export async function leadExists(leadId: string): Promise<boolean> {
	const { data, error } = await supabaseAdmin.from("Leads").select("id").eq("id", leadId).maybeSingle();
	if (error) throw new Error("report_store");
	return Boolean(data?.id);
}

export async function listLeadsForReportMatch(): Promise<ReportLeadMatchRow[]> {
	const { data, error } = await supabaseAdmin
		.from("Leads")
		.select("id, created_at, lead_email, journey")
		.order("created_at", { ascending: false })
		.limit(1000);
	if (error) throw new Error("report_store");
	return ((data ?? []) as ReportLeadMatchRow[]).map((row) => ({
		id: row.id,
		created_at: row.created_at,
		lead_email: row.lead_email,
		journey: row.journey && typeof row.journey === "object" ? (row.journey as Record<string, unknown>) : null,
	}));
}

export async function resolveReportLeadId(input: {
	leadId: string | null;
	leadEmail: string | null;
	propertyAddress: string;
}): Promise<string | null> {
	if (input.leadId) return input.leadId;
	const match = pickLeadForReport(await listLeadsForReportMatch(), {
		leadEmail: input.leadEmail,
		propertyAddress: input.propertyAddress,
	});
	return match?.id ?? null;
}

export async function ensureReportLinkLead(link: ReportLinkRow): Promise<ReportLinkRow> {
	if (link.lead_id) return link;
	const leadId = await resolveReportLeadId({
		leadId: null,
		leadEmail: link.lead_email,
		propertyAddress: link.property_address,
	});
	if (!leadId) return link;
	await setReportLinkLeadId(link.id, leadId);
	return { ...link, lead_id: leadId };
}

export async function getMatchedLeadContact(leadId: string | null): Promise<MatchedLeadContact | null> {
	if (!leadId) return null;
	const { data, error } = await supabaseAdmin
		.from("Leads")
		.select("id, NAME, lead_phone, lead_email")
		.eq("id", leadId)
		.maybeSingle();
	if (error) throw new Error("report_store");
	if (!data?.id) return null;
	return {
		id: String(data.id),
		name: typeof data.NAME === "string" ? data.NAME : "",
		phone: typeof data.lead_phone === "string" ? data.lead_phone : "",
		email: typeof data.lead_email === "string" ? data.lead_email : null,
	};
}

export async function setReportLinkLeadId(reportLinkId: string, leadId: string): Promise<void> {
	const { error } = await supabaseAdmin.from("report_links").update({ lead_id: leadId }).eq("id", reportLinkId);
	if (error) throw new Error("report_store");
}

/**
 * Append one event onto Leads.journey.activity without dropping other journey keys.
 * supabase-js cannot send a jsonb concatenation expression, and adding an RPC would
 * be a schema change, so this read-modify-write retries when a concurrent write lands.
 */
export async function appendLeadActivity(leadId: string, event: ReportLeadActivityEvent): Promise<void> {
	for (let attempt = 0; attempt < 6; attempt += 1) {
		const { data, error } = await supabaseAdmin.from("Leads").select("id, journey").eq("id", leadId).maybeSingle();
		if (error) throw new Error("report_store");
		if (!data?.id) return;
		const current = journeyRecord(data.journey);
		const next = appendActivityToJourney(current, event);
		const { error: updateError } = await supabaseAdmin.from("Leads").update({ journey: next }).eq("id", leadId);
		if (updateError) throw new Error("report_store");
		const { data: savedRow, error: readError } = await supabaseAdmin
			.from("Leads")
			.select("journey")
			.eq("id", leadId)
			.maybeSingle();
		if (readError) throw new Error("report_store");
		const saved = journeyRecord(savedRow?.journey);
		const activity = Array.isArray(saved.activity) ? saved.activity : [];
		const wrote = activity.some(
			(item) =>
				item &&
				typeof item === "object" &&
				(item as ReportLeadActivityEvent).type === event.type &&
				(item as ReportLeadActivityEvent).at === event.at &&
				(item as ReportLeadActivityEvent).report_link_id === event.report_link_id,
		);
		const keptOtherKeys = Object.keys(current)
			.filter((key) => key !== "activity")
			.every((key) => key in saved);
		if (wrote && keptOtherKeys) return;
	}
	throw new Error("report_store");
}

export async function logReportActivity(input: {
	leadId: string | null;
	event: ReportLeadActivityEvent;
}): Promise<void> {
	if (!input.leadId) return;
	try {
		await appendLeadActivity(input.leadId, input.event);
	} catch (error) {
		console.error("[reports] lead activity failed", error instanceof Error ? error.name : "Error");
	}
}
