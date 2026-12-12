import { json, preflight } from "@/lib/referrals/http";
import { requireUser, savePushToken } from "@/lib/referrals/partners";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return json({ ok: false, error: user.error }, user.status);
  let body: { platform?: string; token?: string };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Invalid request" }, 400);
  }
  const result = await savePushToken(user.userId, body.platform || "", body.token || "");
  if (!result.ok) return json({ ok: false, error: result.error }, result.status);
  return json({ ok: true });
}
