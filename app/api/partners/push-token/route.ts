import { partnerJson, partnerPreflight } from "@/lib/referrals/http";
import { requireUser, savePushToken } from "@/lib/referrals/partners";

export const dynamic = "force-dynamic";

export function OPTIONS(req: Request) {
  return partnerPreflight(req);
}

export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return partnerJson(req, { ok: false, error: user.error }, user.status);
  let body: { platform?: string; token?: string };
  try {
    body = await req.json();
  } catch {
    return partnerJson(req, { ok: false, error: "Invalid request" }, 400);
  }
  const result = await savePushToken(user.userId, body.platform || "", body.token || "");
  if (!result.ok) return partnerJson(req, { ok: false, error: result.error }, result.status);
  return partnerJson(req, { ok: true });
}
