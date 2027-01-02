import { mergePartialLeadFields, missingPartialLeadsTable, PARTIAL_SWEEP_MAX_AGE_MS, type PartialLeadRow } from "@/lib/partialLead";
import type { PartialLeadRecord, PartialLeadStoreResult } from "@/lib/partialLeadApi";
import type { PartialAlertState } from "@/lib/partialLeadAlert";
import type { PartialSweepRow } from "@/lib/partialLeadSweep";
import { supabaseAdmin } from "@/lib/supabaseServer";

const SWEEP_SELECT =
	"session_id, form_name, source, name, phone, email, address, area, budget, notes, fields, page_path, gclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term, sms_consent, submitted, lead_id, updated_at, alert_count, alert_fingerprint";

function asSweepRow(data: Record<string, unknown>): PartialSweepRow | null {
	if (typeof data.session_id !== "string" || typeof data.form_name !== "string") return null;
	const fields = data.fields && typeof data.fields === "object" && !Array.isArray(data.fields) ? (data.fields as Record<string, unknown>) : {};
	return {
		session_id: data.session_id,
		form_name: data.form_name,
		source: "partial",
		name: typeof data.name === "string" ? data.name : null,
		phone: typeof data.phone === "string" ? data.phone : null,
		email: typeof data.email === "string" ? data.email : null,
		address: typeof data.address === "string" ? data.address : null,
		area: typeof data.area === "string" ? data.area : null,
		budget: typeof data.budget === "string" ? data.budget : null,
		notes: typeof data.notes === "string" ? data.notes : null,
		fields,
		page_path: typeof data.page_path === "string" ? data.page_path : null,
		gclid: typeof data.gclid === "string" ? data.gclid : null,
		utm_source: typeof data.utm_source === "string" ? data.utm_source : null,
		utm_medium: typeof data.utm_medium === "string" ? data.utm_medium : null,
		utm_campaign: typeof data.utm_campaign === "string" ? data.utm_campaign : null,
		utm_content: typeof data.utm_content === "string" ? data.utm_content : null,
		utm_term: typeof data.utm_term === "string" ? data.utm_term : null,
		sms_consent: false,
		submitted: data.submitted === true,
		lead_id: typeof data.lead_id === "string" ? data.lead_id : null,
		updated_at: typeof data.updated_at === "string" ? data.updated_at : new Date(0).toISOString(),
		alert_count: typeof data.alert_count === "number" ? data.alert_count : 0,
		alert_fingerprint: typeof data.alert_fingerprint === "string" ? data.alert_fingerprint : null,
	};
}

export async function findPartialLead(sessionId: string, formName: string): Promise<PartialLeadRecord | null> {
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.select("id, submitted, alert_count, alert_fingerprint")
		.eq("session_id", sessionId)
		.eq("form_name", formName)
		.maybeSingle();
	if (error) {
		if (missingPartialLeadsTable(error)) return null;
		throw error;
	}
	if (!data?.id) return null;
	return {
		id: String(data.id),
		submitted: data.submitted === true,
		alert_count: typeof data.alert_count === "number" ? data.alert_count : 0,
		alert_fingerprint: typeof data.alert_fingerprint === "string" ? data.alert_fingerprint : null,
	};
}

export async function findPartialSessionAlert(sessionId: string): Promise<PartialAlertState | null> {
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.select("submitted, alert_count, alert_fingerprint")
		.eq("session_id", sessionId);
	if (error) {
		if (missingPartialLeadsTable(error)) return null;
		throw error;
	}
	const rows = Array.isArray(data) ? data : [];
	if (!rows.length) return null;
	const alerted = rows
		.filter((row) => typeof row.alert_count === "number" && row.alert_count > 0)
		.sort((a, b) => (b.alert_count || 0) - (a.alert_count || 0))[0];
	return {
		submitted: rows.some((row) => row.submitted === true),
		alert_count: alerted?.alert_count || 0,
		alert_fingerprint: typeof alerted?.alert_fingerprint === "string" ? alerted.alert_fingerprint : null,
	};
}

export async function upsertPartialLead(row: PartialLeadRow): Promise<PartialLeadStoreResult> {
	const { data: existing } = await supabaseAdmin
		.from("partial_leads")
		.select("fields")
		.eq("session_id", row.session_id)
		.eq("form_name", row.form_name)
		.maybeSingle();
	const prior = existing?.fields && typeof existing.fields === "object" && !Array.isArray(existing.fields) ? (existing.fields as Record<string, unknown>) : {};
	const merged = { ...row, fields: mergePartialLeadFields(prior, row.fields) };
	const { error } = await supabaseAdmin.from("partial_leads").upsert(merged, { onConflict: "session_id,form_name" });
	if (error) {
		return { ok: false, missingTable: missingPartialLeadsTable(error), error: error.code || "error" };
	}
	return { ok: true, created: false, stored: true };
}

export async function markPartialAlerted(sessionId: string, _formName: string, fingerprint: string, alertCount: number): Promise<void> {
	const { error } = await supabaseAdmin
		.from("partial_leads")
		.update({
			alerted_at: new Date().toISOString(),
			alert_count: alertCount,
			alert_fingerprint: fingerprint,
		})
		.eq("session_id", sessionId);
	if (error && !missingPartialLeadsTable(error)) {
		console.error("[partial-alert] state not stored", error.code || "error");
	}
}

export async function claimPartialAlert(sessionId: string, _formName: string, fingerprint: string, alertCount: number): Promise<boolean> {
	const previous = alertCount - 1;
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.update({
			alerted_at: new Date().toISOString(),
			alert_count: alertCount,
			alert_fingerprint: fingerprint,
		})
		.eq("session_id", sessionId)
		.eq("alert_count", previous)
		.select("id");
	if (error) {
		if (!missingPartialLeadsTable(error)) console.error("[partial-alert] state not stored", error.code || "error");
		return false;
	}
	return Array.isArray(data) && data.length > 0;
}

export async function listPartialSession(sessionId: string): Promise<PartialSweepRow[]> {
	const { data, error } = await supabaseAdmin.from("partial_leads").select(SWEEP_SELECT).eq("session_id", sessionId);
	if (error) {
		if (missingPartialLeadsTable(error)) return [];
		throw error;
	}
	return (Array.isArray(data) ? data : []).map((row) => asSweepRow(row as Record<string, unknown>)).filter((row): row is PartialSweepRow => Boolean(row));
}

export async function listRecentPartialAlerts(sinceIso: string): Promise<{ address: string | null; form_name: string }[]> {
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.select("address, form_name, alerted_at")
		.gte("alerted_at", sinceIso)
		.limit(80);
	if (error) {
		if (missingPartialLeadsTable(error)) return [];
		throw error;
	}
	return (Array.isArray(data) ? data : [])
		.filter((row) => typeof row.form_name === "string")
		.map((row) => ({
			address: typeof row.address === "string" ? row.address : null,
			form_name: String(row.form_name),
		}));
}

export async function listIdlePartialLeads(beforeIso: string): Promise<PartialSweepRow[]> {
	const afterIso = new Date(Date.now() - PARTIAL_SWEEP_MAX_AGE_MS).toISOString();
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.select(SWEEP_SELECT)
		.eq("submitted", false)
		.eq("alert_count", 0)
		.lt("updated_at", beforeIso)
		.gt("updated_at", afterIso)
		.order("updated_at", { ascending: true })
		.limit(40);
	if (error) {
		if (missingPartialLeadsTable(error)) return [];
		throw error;
	}
	const idle = (Array.isArray(data) ? data : []).map((row) => asSweepRow(row as Record<string, unknown>)).filter((row): row is PartialSweepRow => Boolean(row));
	const sessionIds = [...new Set(idle.map((row) => row.session_id))];
	if (!sessionIds.length) return [];
	const { data: sessionData, error: sessionError } = await supabaseAdmin.from("partial_leads").select(SWEEP_SELECT).in("session_id", sessionIds);
	if (sessionError) {
		if (missingPartialLeadsTable(sessionError)) return idle;
		throw sessionError;
	}
	return (Array.isArray(sessionData) ? sessionData : [])
		.map((row) => asSweepRow(row as Record<string, unknown>))
		.filter((row): row is PartialSweepRow => Boolean(row));
}
