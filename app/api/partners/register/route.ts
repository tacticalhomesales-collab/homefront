import { TCPA_DISCLOSURE_VERSION } from "@/lib/compliance";
import { allowLeadAttempt, honeypotTripped } from "@/lib/leadGuard";
import { partnerJson, partnerPreflight, clientIp } from "@/lib/referrals/http";
import { registerPartner } from "@/lib/referrals/partners";

export const dynamic = "force-dynamic";

export function OPTIONS(req: Request) {
  return partnerPreflight(req);
}

export async function POST(req: Request) {
  let body: {
    displayName?: string;
    businessName?: string | null;
    role?: string;
    email?: string;
    phone?: string;
    password?: string;
    referredByCode?: string | null;
    visitorKey?: string | null;
    tcpa_checked?: boolean;
    page_url?: string;
    company_website?: string;
  };
  try {
    body = await req.json();
  } catch {
    return partnerJson(req, { ok: false, error: "Invalid request" }, 400);
  }
  if (honeypotTripped(body.company_website)) return partnerJson(req, { ok: true });
  if (!allowLeadAttempt(`partner:${clientIp(req) || "unknown"}`, 5)) {
    return partnerJson(req, { ok: false, error: "Please wait a moment and try again." }, 429);
  }
  if (body.tcpa_checked !== true) return partnerJson(req, { ok: false, error: "Consent is required." }, 400);
  const result = await registerPartner({
    displayName: body.displayName || "",
    businessName: body.businessName,
    role: body.role || "",
    email: body.email || "",
    phone: body.phone || "",
    password: body.password || "",
    referredByCode: body.referredByCode,
    visitorKey: body.visitorKey,
    tcpa: {
      acceptedAt: new Date().toISOString(),
      ip: clientIp(req) || "unknown",
      pageUrl: (body.page_url || "").slice(0, 300),
      version: TCPA_DISCLOSURE_VERSION,
    },
  });
  if (!result.ok) return partnerJson(req, { ok: false, error: result.error }, result.status);
  return partnerJson(req, { ok: true, refCode: result.refCode, email: result.email });
}
