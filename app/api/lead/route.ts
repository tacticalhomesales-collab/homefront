import { after } from "next/server";
import { demoWriteResponse } from "@/lib/demoMode";
import { createSupabaseLead, LeadPayload } from "@/lib/leads";
import { planLeadAlert, scheduleLeadAlert } from "@/lib/leadAlert";
import { CONTACT_EITHER_MESSAGE, EMAIL_INVALID_MESSAGE, PHONE_INVALID_MESSAGE } from "@/lib/leadContact";

type LeadBody = LeadPayload & {
	company?: unknown;
	hf_test?: unknown;
	page_url?: unknown;
	sms_consent?: unknown;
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
		const journey = journeyWithConsent(body.journey, smsConsent);
		const result = await createSupabaseLead({
			lead_name: body.lead_name,
			lead_phone: body.lead_phone,
			lead_email: body.lead_email ?? null,
			ref_code: body.ref_code ?? null,
			journey,
			notes: body.notes ?? null,
		});

		console.log("[Lead API] Supabase response:", result);

		if (!result.ok) {
			console.error("[Lead API] Supabase error:", result.error);
			const validation = result.error === CONTACT_EITHER_MESSAGE || result.error === EMAIL_INVALID_MESSAGE || result.error === PHONE_INVALID_MESSAGE;
			return json(validation ? 400 : 500, { ok: false, error: result.error });
		}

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

		console.log("[Lead API] Success, lead:", result.lead);
		return json(200, { ok: true, lead: result.lead, alert: plan.status });
	} catch (err: unknown) {
		console.error("[Lead API] Exception:", err);
		const message = err instanceof Error ? err.message : "Unknown error";
		return json(500, { ok: false, error: message });
	}
}
