import { after, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseServer";
import { parseSiteEvent } from "@/lib/siteEvent";
import { shouldWritePartialLead } from "@/lib/partialLeadApi";
import { deliverPartialAlert } from "@/lib/partialLeadAlert";
import { claimPartialAlert, listPartialSession } from "@/lib/partialLeadStore";
import { alertPartialSession } from "@/lib/partialLeadSweep";

export const dynamic = "force-dynamic";

const MAX_BODY = 4096;

export async function POST(req: Request) {
	let raw = "";
	try {
		raw = await req.text();
	} catch {
		return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
	}
	if (raw.length > MAX_BODY) {
		return NextResponse.json({ ok: false, error: "over_length" }, { status: 400 });
	}

	let body: unknown;
	try {
		body = JSON.parse(raw);
	} catch {
		return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
	}

	const parsed = parseSiteEvent(body);
	if (!parsed.ok) {
		return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
	}
	if (parsed.skipped) {
		return NextResponse.json({ ok: true, skipped: true, stored: false });
	}

	try {
		const { error } = await supabaseAdmin.from("site_events").insert(parsed.row);
		if (error) {
			console.error("[site-event] not stored", error.code || "error");
			return NextResponse.json({ ok: true, stored: false });
		}
		const sessionId = parsed.row.metadata.session_id;
		if (
			parsed.row.event_type === "page_exit" &&
			sessionId &&
			shouldWritePartialLead({ vercelEnv: process.env.VERCEL_ENV, hfDemo: process.env.HF_DEMO })
		) {
			after(() =>
				alertPartialSession(
					sessionId,
					{
						listSession: listPartialSession,
						claimAlert: claimPartialAlert,
						notify: (text, title) => deliverPartialAlert(text, title),
					},
					0,
				).catch((error) => {
					console.error("[partial-alert] exit sweep failed", error instanceof Error ? error.name : "Error");
				}),
			);
		}
		return NextResponse.json({ ok: true, stored: true });
	} catch (error) {
		console.error("[site-event] not stored", error instanceof Error ? error.name : "Error");
		return NextResponse.json({ ok: true, stored: false });
	}
}
