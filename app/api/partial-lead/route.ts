import { after } from "next/server";
import { handlePartialLeadRequest } from "@/lib/partialLeadApi";
import { missingPartialLeadsTable, type PartialLeadRow } from "@/lib/partialLead";
import { deliverPartialAlert } from "@/lib/partialLeadAlert";
import { supabaseAdmin } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	return handlePartialLeadRequest(req, {
		findExisting: async (sessionId, formName) => {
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
		},
		findSessionAlert: async (sessionId) => {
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
		},
		upsert: async (row: PartialLeadRow) => {
			const { error } = await supabaseAdmin.from("partial_leads").upsert(row, { onConflict: "session_id,form_name" });
			if (error) {
				return { ok: false, missingTable: missingPartialLeadsTable(error), error: error.code || "error" };
			}
			return { ok: true, created: false, stored: true };
		},
		markAlerted: async (sessionId, formName, fingerprint, alertCount) => {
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
		},
		notify: async (text, title) => {
			after(() => deliverPartialAlert(text, title));
		},
	});
}
