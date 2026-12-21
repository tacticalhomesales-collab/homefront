import { supabaseAdmin } from "@/lib/supabaseServer";
import type { HomeValueLeadRow } from "@/lib/homeValue";
import { homeValueLeadMatchesCapture, type HomeValueLeadRecord } from "@/lib/homeValueCapture";

const LEAD_COLUMNS = "id, NAME, lead_phone, lead_email, journey, status";

/** Save a Step 1 address on the existing Leads table. Does not create a Referrers row. */
export async function saveHomeValueAddress(
	row: HomeValueLeadRow,
): Promise<{ ok: true; id: string | null } | { ok: false; error: string }> {
	const { data, error } = await supabaseAdmin.from("Leads").insert([row]).select("id").maybeSingle();
	if (error) return { ok: false, error: error.message };
	const id = data && (typeof data.id === "string" || typeof data.id === "number") ? String(data.id) : null;
	return { ok: true, id };
}

export async function findHomeValueAddressLead(input: {
	session: string;
	address: string;
	leadId?: string | null;
}): Promise<HomeValueLeadRecord | null> {
	if (input.leadId) {
		const { data } = await supabaseAdmin.from("Leads").select(LEAD_COLUMNS).eq("id", input.leadId).maybeSingle();
		if (homeValueLeadMatchesCapture(data as HomeValueLeadRecord | null, input)) return data as HomeValueLeadRecord;
	}
	const { data, error } = await supabaseAdmin
		.from("Leads")
		.select(LEAD_COLUMNS)
		.eq("journey->>source", "home_value")
		.eq("journey->>capture_session", input.session)
		.limit(20);
	if (error || !Array.isArray(data)) return null;
	return (data as HomeValueLeadRecord[]).find((row) => homeValueLeadMatchesCapture(row, input)) ?? null;
}
