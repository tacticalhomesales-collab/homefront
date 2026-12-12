import { demoWriteResponse } from "@/lib/demoMode";
import { createSupabaseLead, LeadPayload } from "@/lib/leads";

export async function POST(req: Request) {
	const demo = demoWriteResponse();
	if (demo) return demo;

	try {
		const body = (await req.json()) as LeadPayload;
		const result = await createSupabaseLead({
			lead_name: body.lead_name,
			lead_phone: body.lead_phone,
			lead_email: body.lead_email ?? null,
			ref_code: body.ref_code ?? null,
			journey: body.journey ?? null,
			notes: (body as { notes?: string | null }).notes ?? null,
		});

		if (!result.ok) {
			console.error("[Lead API] save failed");
			return new Response(JSON.stringify({ ok: false, error: "Unable to save the request." }), {
				status: 500,
				headers: { "Content-Type": "application/json" },
			});
		}

		return new Response(JSON.stringify({ ok: true }), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	} catch {
		console.error("[Lead API] request failed");
		return new Response(JSON.stringify({ ok: false, error: "Unable to save the request." }), {
			status: 500,
			headers: { "Content-Type": "application/json" },
		});
	}
}
