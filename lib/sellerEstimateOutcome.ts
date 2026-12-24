import { homeValueAddressKey } from "@/lib/homeValue";
import { findHomeValueAddressLead } from "@/lib/homeValueStore";
import { parseCaptureSession, parseHomeValueLeadId } from "@/lib/homeValueCapture";
import { parsePartialSession } from "@/lib/partialLead";
import { shouldWritePartialLead } from "@/lib/partialLeadApi";
import { parseSellerEstimateRecord, type SellerEstimateRecord } from "@/lib/sellerEstimateRecord";
import { isTestTraffic } from "@/lib/testTraffic";
import { supabaseAdmin } from "@/lib/supabaseServer";

export type SellerEstimateOutcomeInput = {
	session_id?: unknown;
	capture_session?: unknown;
	lead_id?: unknown;
	address?: unknown;
	estimate?: unknown;
	hf_test?: unknown;
	page_url?: unknown;
};

export function requestIsEstimateHfTest(body: SellerEstimateOutcomeInput, requestUrl: string): boolean {
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) return true;
	if (typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) return true;
	if (/(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl)) return true;
	return isTestTraffic({
		hfTest: body.hf_test,
		requestUrl,
		pageUrl: typeof body.page_url === "string" ? body.page_url : null,
		address: typeof body.address === "string" ? body.address : null,
		vercelEnv: process.env.VERCEL_ENV,
	});
}

export async function saveSellerEstimateOutcome(
	body: SellerEstimateOutcomeInput,
	requestUrl: string,
	env: { vercelEnv?: string; hfDemo?: string } = {},
): Promise<{ ok: true; stored: boolean } | { ok: false; error: string }> {
	const session = parsePartialSession(body.session_id);
	const address = typeof body.address === "string" ? body.address.trim().slice(0, 200) : "";
	const estimate = parseSellerEstimateRecord(body.estimate);
	if (!session || !address || !estimate) return { ok: false, error: "invalid_body" };

	const hfTest = requestIsEstimateHfTest(body, requestUrl);
	const vercelEnv = env.vercelEnv ?? process.env.VERCEL_ENV;
	const writePartial = shouldWritePartialLead({
		vercelEnv,
		hfDemo: env.hfDemo ?? process.env.HF_DEMO,
		hfTest,
	});
	let stored = false;
	if (writePartial) {
		stored = (await mergePartialEstimate(session, estimate, hfTest || vercelEnv !== "production", vercelEnv || "")) || stored;
	}

	const writeLead = vercelEnv === "production" && !hfTest && env.hfDemo !== "1" && process.env.HF_DEMO !== "1";
	if (writeLead) {
		const captureSession = parseCaptureSession(body.capture_session) || session;
		const leadId = parseHomeValueLeadId(body.lead_id);
		stored = (await mergeLeadEstimate({ session: captureSession, address, leadId, estimate })) || stored;
	}
	return { ok: true, stored };
}

async function mergePartialEstimate(
	sessionId: string,
	estimate: SellerEstimateRecord,
	markTest: boolean,
	savedEnv: string,
): Promise<boolean> {
	const { data, error } = await supabaseAdmin
		.from("partial_leads")
		.select("id, form_name, fields")
		.eq("session_id", sessionId)
		.in("form_name", ["home_value", "seller"]);
	if (error || !Array.isArray(data) || !data.length) return false;
	let stored = false;
	for (const row of data) {
		const fields = row.fields && typeof row.fields === "object" && !Array.isArray(row.fields) ? { ...(row.fields as Record<string, unknown>) } : {};
		fields.estimate = estimate;
		if (markTest) {
			fields.hf_test = true;
			if (savedEnv) fields.saved_env = savedEnv;
		}
		const { error: updateError } = await supabaseAdmin.from("partial_leads").update({ fields, updated_at: new Date().toISOString() }).eq("id", row.id);
		if (!updateError) stored = true;
	}
	return stored;
}

async function mergeLeadEstimate(input: {
	session: string;
	address: string;
	leadId: string | null;
	estimate: SellerEstimateRecord;
}): Promise<boolean> {
	const existing = await findHomeValueAddressLead({ session: input.session, address: input.address, leadId: input.leadId });
	if (!existing?.id) return false;
	const journey = existing.journey && typeof existing.journey === "object" && !Array.isArray(existing.journey) ? { ...(existing.journey as Record<string, unknown>) } : {};
	journey.estimate = input.estimate;
	if (!journey.normalized_address) journey.normalized_address = homeValueAddressKey(input.address);
	const { error } = await supabaseAdmin.from("Leads").update({ journey }).eq("id", existing.id);
	return !error;
}
