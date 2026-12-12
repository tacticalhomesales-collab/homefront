import { NextRequest, NextResponse } from "next/server";
import { hashToken } from "@/lib/auth";
import { demoWriteResponse } from "@/lib/demoMode";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const demo = demoWriteResponse();
  if (demo) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const token = req.cookies.get("hf_partner")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const partner = await prisma.partner.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!partner) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const leads = await prisma.lead.findMany({
      where: { partnerId: partner.id },
      select: { id: true, name: true, phone: true, status: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ leads });
  } catch {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
}
