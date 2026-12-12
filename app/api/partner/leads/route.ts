import { NextResponse } from "next/server";
import { requireUser } from "@/lib/referrals/partners";
import { partnerDashboard } from "@/lib/referrals/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await requireUser(req);
    if (!user.ok) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const result = await partnerDashboard(user.userId);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({
      leads: result.leads.map((lead) => ({
        id: lead.id,
        name: lead.display_name,
        status: lead.status,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
