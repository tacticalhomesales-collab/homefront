import { json, preflight } from "@/lib/referrals/http";
import { resolveReferralCode } from "@/lib/referrals/store";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  const result = await resolveReferralCode(code);
  return json(result, result.ok ? 200 : 400);
}
