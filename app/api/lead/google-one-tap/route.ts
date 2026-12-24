import { after } from "next/server";
import { demoWriteResponse } from "@/lib/demoMode";
import { handleGoogleOneTapRequest } from "@/lib/googleOneTapApi";
import { createSupabaseLead } from "@/lib/leads";
import { planLeadAlert, scheduleLeadAlert } from "@/lib/leadAlert";
import { supabaseAdmin } from "@/lib/supabaseServer";

export async function POST(req: Request) {
	return handleGoogleOneTapRequest(req, {
		createLead: createSupabaseLead,
		insertSiteEvent: async (row) => {
			const { error } = await supabaseAdmin.from("site_events").insert(row);
			if (error) console.error("[google-one-tap] event not stored", error.code || "error");
		},
		planAlert: (input) => planLeadAlert(input),
		scheduleAlert: (message) => scheduleLeadAlert(message, after),
		demoResponse: () => demoWriteResponse(),
	});
}
