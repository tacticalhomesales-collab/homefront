import { referralFingerprint } from "@/lib/referrals/fingerprint";
import { clientIp, json, preflight } from "@/lib/referrals/http";
import { touchReferral } from "@/lib/referrals/store";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  let body: {
    refCode?: string;
    visitorKey?: string;
    productType?: string;
    channel?: string;
    landingPath?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Invalid request" }, 400);
  }

  const salt = process.env.REFERRAL_FINGERPRINT_SALT;
  const result = await touchReferral({
    refCode: body.refCode || null,
    visitorKey: body.visitorKey || null,
    productType: body.productType || null,
    channel: body.channel || null,
    landingPath: body.landingPath || null,
    fingerprint: referralFingerprint({
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent"),
      salt,
    }),
  });
  if (!result.ok) return json(result, result.error === "Unknown partner code" ? 404 : 400);
  return json({ ok: true });
}
