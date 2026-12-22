import { handlePartialLeadRequest } from "@/lib/partialLeadApi";
import { missingPartialLeadsTable, type PartialLeadRow } from "@/lib/partialLead";
import { supabaseAdmin } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	return handlePartialLeadRequest(req, {
		findExisting: async (sessionId, formName) => {
			const { data, error } = await supabaseAdmin
				.from("partial_leads")
				.select("id")
				.eq("session_id", sessionId)
				.eq("form_name", formName)
				.maybeSingle();
			if (error) {
				if (missingPartialLeadsTable(error)) return null;
				throw error;
			}
			return data?.id ? { id: String(data.id) } : null;
		},
		upsert: async (row: PartialLeadRow) => {
			const { error } = await supabaseAdmin.from("partial_leads").upsert(row, { onConflict: "session_id,form_name" });
			if (error) {
				return { ok: false, missingTable: missingPartialLeadsTable(error), error: error.code || "error" };
			}
			return { ok: true, created: false, stored: true };
		},
	});
}
