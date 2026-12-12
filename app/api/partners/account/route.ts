import { json, preflight } from "@/lib/referrals/http";
import { deletePartnerAccount, requireUser } from "@/lib/referrals/partners";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function DELETE(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return json({ ok: false, error: user.error }, user.status);
  let body: { confirm?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  if (body.confirm !== "DELETE") {
    return json({ ok: false, error: "Confirm account deletion." }, 400);
  }
  const result = await deletePartnerAccount(user.userId);
  if (!result.ok) return json({ ok: false, error: result.error }, result.status);
  return json({ ok: true });
}
