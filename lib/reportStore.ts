import { supabaseAdmin } from "@/lib/supabaseServer";
import {
	REPORT_BUCKET,
	type ReportLinkRow,
	type ReportViewRow,
	type ReportViewSource,
} from "@/lib/reportLinks";
import { isReportShortCode } from "@/lib/reportShortLink";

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

export async function getReportLinksByTokenPrefix(code: string): Promise<ReportLinkRow[]> {
	if (!isReportShortCode(code)) return [];
	const { data, error } = await supabaseAdmin
		.from("report_links")
		.select(LINK_COLUMNS)
		.filter("token", "match", `^${code}`)
		.limit(3);
	if (error) throw new Error("report_store");
	return (data as ReportLinkRow[] | null) ?? [];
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

export async function replaceReportPdf(storagePath: string, bytes: Uint8Array): Promise<void> {
	const { error } = await supabaseAdmin.storage.from(REPORT_BUCKET).upload(storagePath, bytes, {
		contentType: "application/pdf",
		upsert: true,
		cacheControl: "0",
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
}): Promise<string> {
	const { data, error } = await supabaseAdmin.from("report_views").insert(row).select("id").single();
	if (error || !data?.id) throw new Error("report_store");
	return String(data.id);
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
