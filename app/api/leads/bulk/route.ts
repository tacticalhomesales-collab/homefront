import { NextRequest, NextResponse } from "next/server";
import { createSupabaseLead } from "@/lib/leads";
import { applyLeadAttribution } from "@/lib/leadStamp";
import { allowLeadAttempt, honeypotTripped } from "@/lib/leadGuard";
import { requireUser } from "@/lib/referrals/partners";
import { clientIp } from "@/lib/referrals/http";
import { supabaseAdmin } from "@/lib/supabaseServer";

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		if (honeypotTripped(body?.company_website)) {
			return NextResponse.json({ success: true, leads_processed: 0, leads_rejected: 0 });
		}
		const ip = clientIp(request) || "unknown";
		if (!allowLeadAttempt(`bulk:${ip}`, 4)) {
			return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
		}
		if (body?.tcpa_checked !== true) {
			return NextResponse.json({ error: "Consent is required." }, { status: 400 });
		}

		const user = await requireUser(request);
		if (!user.ok) {
			return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
		}
		const { data: partner } = await supabaseAdmin
			.from("partners")
			.select("ref_code")
			.eq("id", user.userId)
			.maybeSingle();
		const { leads, submitted_at } = body;

		if (!Array.isArray(leads) || leads.length === 0) {
			return NextResponse.json(
				{ error: "Missing required fields or empty leads array" },
				{ status: 400 }
			);
		}

		// Validate lead limit
		if (leads.length > 50) {
			return NextResponse.json(
				{ error: "Maximum 50 leads per submission" },
				{ status: 400 }
			);
		}

		// Validate each lead
		const validLeads = leads.filter(
			(lead: any) =>
				lead.first_name &&
				lead.last_name &&
				lead.phone &&
				lead.consented_at
		);

		if (validLeads.length === 0) {
			return NextResponse.json(
				{ error: "No valid leads found" },
				{ status: 400 }
			);
		}

		let processed = 0;
		const errors: string[] = [];

		for (const lead of validLeads) {
			const fullName = `${lead.first_name} ${lead.last_name}`.trim();
			const stamped = applyLeadAttribution({
				journey: {
					source: "partner_bulk",
					mission: lead.mission || "buy",
					location: lead.location || null,
					notes: lead.notes || null,
					consented_at: lead.consented_at,
					partner_id: user.userId,
					submitted_at,
				},
				refCode: partner?.ref_code ?? null,
				cookieHeader: request.headers.get("cookie"),
				tcpaChecked: true,
				pageUrl: typeof body.page_url === "string" ? body.page_url : null,
				ip,
			});

			const result = await createSupabaseLead({
				lead_name: fullName,
				lead_phone: lead.phone,
				lead_email: null,
				ref_code: stamped.refCode,
				journey: stamped.journey,
			});

			if (result.ok) {
				processed += 1;
			} else {
				errors.push(result.error);
			}
		}

		return NextResponse.json(
			{
				success: errors.length === 0,
				leads_processed: processed,
				leads_rejected: leads.length - processed,
				errors: errors.length ? errors : undefined,
			},
			{ status: errors.length ? 207 : 200 }
		);
	} catch {
		console.error("Bulk leads submission failed");
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
