import { partnerJson, partnerPreflight } from "@/lib/referrals/http";
import { deletePartnerAccount, requireUser } from "@/lib/referrals/partners";

export const dynamic = "force-dynamic";

export function OPTIONS(req: Request) {
  return partnerPreflight(req);
}

export async function DELETE(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return partnerJson(req, { ok: false, error: user.error }, user.status);
  let body: { confirm?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  if (body.confirm !== "DELETE") {
    return partnerJson(req, { ok: false, error: "Confirm account deletion." }, 400);
  }
  const result = await deletePartnerAccount(user.userId);
  if (!result.ok) return partnerJson(req, { ok: false, error: result.error }, result.status);
  return partnerJson(req, { ok: true });
}
