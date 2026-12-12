import { partnerJson, partnerPreflight } from "@/lib/referrals/http";
import { requireUser } from "@/lib/referrals/partners";
import { partnerDashboard } from "@/lib/referrals/store";

export const dynamic = "force-dynamic";

export function OPTIONS(req: Request) {
  return partnerPreflight(req);
}

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return partnerJson(req, { ok: false, error: user.error }, user.status);
  const result = await partnerDashboard(user.userId);
  if (!result.ok) return partnerJson(req, { ok: false, error: result.error }, result.status);
  return partnerJson(req, result);
}
