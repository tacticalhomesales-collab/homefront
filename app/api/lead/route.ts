import { after } from "next/server";
import { demoWriteResponse } from "@/lib/demoMode";
import { leadContactForInsert } from "@/lib/leadContact";
import { createSupabaseLead, LeadPayload } from "@/lib/leads";
import { planLeadAlert, scheduleLeadAlert } from "@/lib/leadAlert";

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

export async function POST(req: Request) {
	const demo = demoWriteResponse();
	if (demo) return demo;
	try {
		const body = (await req.json()) as LeadBody;

		if (typeof body.company === "string" && body.company.trim()) {
			console.error("[Lead API] ignored reason=spam_field");
			return json(200, { ok: true });
		}

		const contact = leadContactForInsert({ lead_phone: body.lead_phone, lead_email: body.lead_email });
		if (!contact.ok) return json(400, { ok: false, error: contact.error });

		const smsConsent = contact.emailOnly ? false : body.sms_consent === true;
		const journey = journeyWithConsent(body.journey, smsConsent);
		if (contact.emailOnly) journey.contact_preference = "email";
		const result = await createSupabaseLead({
			lead_name: body.lead_name,
			lead_phone: contact.lead_phone,
			lead_email: contact.lead_email,
			ref_code: body.ref_code ?? null,
			journey,
			notes: body.notes ?? null,
		});

		console.log("[Lead API] Supabase response:", result);

		if (!result.ok) {
			console.error("[Lead API] Supabase error:", result.error);
			return json(500, { ok: false, error: result.error });
		}

		const plan = planLeadAlert({
			lead_name: body.lead_name,
			lead_phone: contact.lead_phone,
			lead_email: contact.lead_email,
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
