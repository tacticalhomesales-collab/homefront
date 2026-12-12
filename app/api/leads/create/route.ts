import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allowLeadAttempt, honeypotTripped } from "@/lib/leadGuard";
import { clientIp } from "@/lib/referrals/http";
import { normalizeRefCode } from "@/lib/referrals/model";

export async function POST(req: NextRequest) {
  let data: { refCode?: string; name?: string; phone?: string; company_website?: string };
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (honeypotTripped(data.company_website)) {
    return NextResponse.json({ ok: true });
  }
  const ip = clientIp(req) || "unknown";
  if (!allowLeadAttempt(`leads-create:${ip}`)) {
    return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
  }
  const refCode = normalizeRefCode(data.refCode);
  const name = (data.name || "").trim();
  const phone = (data.phone || "").replace(/\D+/g, "");
  if (!refCode || name.length < 2 || phone.length < 10) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const partner = await prisma.partner.findUnique({ where: { refCode } });
  if (!partner) {
    return NextResponse.json({ error: "Invalid partner code" }, { status: 404 });
  }
  const lead = await prisma.lead.create({
    data: {
      partnerId: partner.id,
      name,
      phone,
      status: "new",
    },
  });
  return NextResponse.json({ ok: true, id: lead.id });
}
