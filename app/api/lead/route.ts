import { clientIp } from "@/lib/referrals/http";
import { applyLeadAttribution } from "@/lib/leadStamp";
import { allowLeadAttempt, honeypotTripped } from "@/lib/leadGuard";
import { createSupabaseLead, LeadPayload } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	try {
		const body = (await req.json()) as LeadPayload & {
			company_website?: string;
			tcpa_checked?: boolean;
			page_url?: string;
		};
		if (honeypotTripped(body.company_website)) {
			return Response.json({ ok: true });
		}
		const ip = clientIp(req) || "unknown";
		if (!allowLeadAttempt(`lead:${ip}`)) {
			return Response.json({ ok: false, error: "Please wait a moment and try again." }, { status: 429 });
		}

		const stamped = applyLeadAttribution({
			journey: (body.journey as Record<string, unknown> | null) ?? null,
			refCode: body.ref_code ?? null,
			cookieHeader: req.headers.get("cookie"),
			tcpaChecked: body.tcpa_checked === true,
			pageUrl: typeof body.page_url === "string" ? body.page_url : null,
			ip,
		});
		if (stamped.tcpaRequired && !body.tcpa_checked) {
			return Response.json({ ok: false, error: "Consent is required." }, { status: 400 });
		}

		const result = await createSupabaseLead({
			lead_name: body.lead_name,
			lead_phone: body.lead_phone,
			lead_email: body.lead_email ?? null,
			ref_code: stamped.refCode,
			journey: stamped.journey,
			notes: (body as { notes?: string | null }).notes ?? null,
		});

		if (!result.ok) {
			console.error("[Lead API] Save failed");
			return Response.json({ ok: false, error: "Could not save the request." }, { status: 500 });
		}
		console.log("[Lead API] Saved");
		return Response.json({ ok: true });
	} catch (err: unknown) {
		console.error("[Lead API] Exception", err instanceof Error ? err.name : "error");
		return Response.json({ ok: false, error: "Could not save the request." }, { status: 500 });
	}
}
