import { referralFingerprint } from "@/lib/referrals/fingerprint";
import { clientIp, json, preflight } from "@/lib/referrals/http";
import { claimReferral } from "@/lib/referrals/store";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  let body: {
    refCode?: string;
    installReferrer?: string;
    visitorKey?: string;
    productType?: string;
    channel?: string;
    eventType?: string;
    platform?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Invalid request" }, 400);
  }

  const result = await claimReferral({
    refCode: body.refCode || null,
    installReferrer: body.installReferrer || null,
    visitorKey: body.visitorKey || null,
    productType: body.productType || null,
    channel: body.channel || null,
    eventType: body.eventType || null,
    platform: body.platform || null,
    fingerprint: referralFingerprint({
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent"),
      salt: process.env.REFERRAL_FINGERPRINT_SALT,
    }),
  });
  if (!result.ok) return json(result, result.error === "Unknown partner code" ? 404 : 400);
  return json(result);
}
