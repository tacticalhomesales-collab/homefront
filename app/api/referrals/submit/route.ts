import { NextRequest, NextResponse } from "next/server";
import { createSupabaseLead } from "@/lib/leads";
import { applyLeadAttribution } from "@/lib/leadStamp";
import { allowLeadAttempt, honeypotTripped } from "@/lib/leadGuard";
import { clientIp } from "@/lib/referrals/http";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    if (honeypotTripped(data?.company_website)) {
      return NextResponse.json({ ok: true, success: true });
    }
    const ip = clientIp(req) || "unknown";
    if (!allowLeadAttempt(`referrals-submit:${ip}`)) {
      return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
    }
    if (data?.tcpa_checked !== true) {
      return NextResponse.json({ error: "Consent is required." }, { status: 400 });
    }

    const { friend_name, friend_phone, friend_email, friend_location, friend_timeline, friend_mission, ref_code } = data;
    if (!friend_name || !friend_phone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const stamped = applyLeadAttribution({
      journey: {
        mission: friend_mission ?? null,
        friend_location: friend_location ?? null,
        friend_timeline: friend_timeline ?? null,
        source: "refer_consent",
      },
      refCode: ref_code ?? null,
      cookieHeader: req.headers.get("cookie"),
      tcpaChecked: true,
      pageUrl: typeof data.page_url === "string" ? data.page_url : null,
      ip,
    });

    const result = await createSupabaseLead({
      lead_name: friend_name,
      lead_phone: friend_phone,
      lead_email: friend_email ?? null,
      ref_code: stamped.refCode,
      journey: stamped.journey,
    });

    if (!result.ok) {
      return NextResponse.json({ error: "Could not save the request." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
