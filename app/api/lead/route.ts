import { after } from "next/server";
import { demoWriteResponse } from "@/lib/demoMode";
import { canEnrichHomeValueLead, mergeHomeValueStepTwoJourney, parseCaptureSession, parseHomeValueLeadId } from "@/lib/homeValueCapture";
import { findHomeValueAddressLead } from "@/lib/homeValueStore";
import { createSupabaseLead, LeadPayload, updateSupabaseLead } from "@/lib/leads";
import { planLeadAlert, scheduleLeadAlert } from "@/lib/leadAlert";
import { CONTACT_EITHER_MESSAGE, EMAIL_INVALID_MESSAGE, PHONE_INVALID_MESSAGE } from "@/lib/leadContact";

type LeadBody = LeadPayload & {
	company?: unknown;
	hf_test?: unknown;
	page_url?: unknown;
	sms_consent?: unknown;
	home_value_lead_id?: unknown;
	capture_session?: unknown;
	lead_id?: unknown;
};

function journeyWithConsent(journey: LeadPayload["journey"], smsConsent: boolean): Record<string, unknown> {
	const base = journey && typeof journey === "object" ? { ...journey } : {};
	return { ...base, sms_consent: smsConsent };
}

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

function leadIsHfTest(body: LeadBody, requestUrl: string): boolean {
	if (body.hf_test === 1 || body.hf_test === "1" || body.hf_test === true) return true;
	if (typeof body.page_url === "string" && /(?:^|[?&])hf_test=1(?:&|$)/.test(body.page_url)) return true;
	if (/(?:^|[?&])hf_test=1(?:&|$)/.test(requestUrl)) return true;
	const journey = body.journey;
	if (!journey || typeof journey !== "object") return false;
	const flag = (journey as { hf_test?: unknown }).hf_test;
	return flag === 1 || flag === "1" || flag === true;
}

export async function POST(req: Request) {
	try {
		const body = (await req.json()) as LeadBody;
		const demo = demoWriteResponse();
		// Preview stays in demo for normal leads. hf_test=1 still writes so a test lead can be checked, and the alert stays suppressed.
		if (demo && !leadIsHfTest(body, req.url)) return demo;

		if (typeof body.company === "string" && body.company.trim()) {
			console.error("[Lead API] ignored reason=spam_field");
			return json(200, { ok: true });
		}

		const smsConsent = body.sms_consent === true;
		let journey = journeyWithConsent(body.journey, smsConsent);
		const linked = await enrichExistingHomeValueLead(body, journey);
		if (linked) journey = linked.journey;
		const payload = {
			lead_name: body.lead_name,
			lead_phone: body.lead_phone,
			lead_email: body.lead_email ?? null,
			ref_code: body.ref_code ?? null,
			journey,
			notes: body.notes ?? null,
		};
		const result = linked
			? await updateSupabaseLead(linked.leadId, payload)
			: await createSupabaseLead(payload);
		let saved = result;
		if (linked && !result.ok) {
			console.error("[Lead API] Step 1 enrich failed, inserting a new row");
			saved = await createSupabaseLead(payload);
		}

		console.log("[Lead API] Supabase response:", saved);

		if (!saved.ok) {
			console.error("[Lead API] Supabase error:", saved.error);
			const validation = saved.error === CONTACT_EITHER_MESSAGE || saved.error === EMAIL_INVALID_MESSAGE || saved.error === PHONE_INVALID_MESSAGE;
			return json(validation ? 400 : 500, { ok: false, error: saved.error });
		}

		return finishLead(req, body, journey, saved);
	} catch (err: unknown) {
		console.error("[Lead API] Exception:", err);
		const message = err instanceof Error ? err.message : "Unknown error";
		return json(500, { ok: false, error: message });
	}
}

async function enrichExistingHomeValueLead(
	body: LeadBody,
	journey: Record<string, unknown>,
): Promise<{ leadId: string; journey: Record<string, unknown> } | null> {
	const source = typeof journey.source === "string" ? journey.source : "";
	const offer = typeof journey.offer === "string" ? journey.offer : "";
	if (source !== "seller_consultation" && offer !== "seller") return null;
	const address = typeof journey.property_address === "string" ? journey.property_address.trim() : "";
	const session = parseCaptureSession(body.capture_session ?? journey.capture_session);
	const leadId = parseHomeValueLeadId(body.home_value_lead_id ?? body.lead_id ?? journey.home_value_lead_id);
	if (!address || !session) return null;
	try {
		const existing = await findHomeValueAddressLead({ session, address, leadId });
		if (!existing || existing.id == null || !canEnrichHomeValueLead(existing, { session, address, leadId })) return null;
		const prior = existing.journey && typeof existing.journey === "object" ? (existing.journey as Record<string, unknown>) : {};
		return {
			leadId: String(existing.id),
			journey: mergeHomeValueStepTwoJourney(prior, journey),
		};
	} catch (error) {
		console.error("[Lead API] Step 1 lookup failed", error instanceof Error ? error.name : "Error");
		return null;
	}
}

function finishLead(
	req: Request,
	body: LeadBody,
	journey: Record<string, unknown>,
	result: { ok: true; lead?: { lead_phone?: string | null; lead_email?: string | null } | null },
) {
	const savedPhone = typeof result.lead?.lead_phone === "string" ? result.lead.lead_phone : "";
	const savedEmail = typeof result.lead?.lead_email === "string" ? result.lead.lead_email : null;
	const plan = planLeadAlert({
		lead_name: body.lead_name,
		lead_phone: savedPhone,
		lead_email: savedEmail,
		journey,
		hf_test: body.hf_test,
		page_url: typeof body.page_url === "string" ? body.page_url : null,
		requestUrl: req.url,
	});
	if (plan.status === "queued" && plan.message) {
		scheduleLeadAlert(plan.message, after);
	} else if (plan.status === "skipped") {
		console.error("[lead-alert] not sent reason=missing_RESEND_API_KEY");
	} else {
		console.error("[lead-alert] suppressed");
	}
	return json(200, { ok: true, lead: result.lead, alert: plan.status });
}
