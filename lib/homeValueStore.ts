import { supabaseAdmin } from "@/lib/supabaseServer";
import type { HomeValueLeadRow } from "@/lib/homeValue";

/** Save a Step 1 address on the existing Leads table. Does not create a Referrers row. */
export async function saveHomeValueAddress(row: HomeValueLeadRow): Promise<{ ok: true } | { ok: false; error: string }> {
	const { error } = await supabaseAdmin.from("Leads").insert([row]);
	if (error) return { ok: false, error: error.message };
	return { ok: true };
}
