import { json, preflight } from "@/lib/referrals/http";
import { requireUser, updatePartnerProfile } from "@/lib/referrals/partners";
import { supabaseAdmin } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return json({ ok: false, error: user.error }, user.status);
  const { data, error } = await supabaseAdmin
    .from("partners")
    .select("id, ref_code, display_name, business_name, role, email, phone, photo_path, status")
    .eq("id", user.userId)
    .maybeSingle();
  if (error) return json({ ok: false, error: "Could not load your profile." }, 500);
  if (!data) return json({ ok: false, error: "Partner profile not found." }, 404);
  return json({ ok: true, partner: data });
}

export async function PATCH(req: Request) {
  const user = await requireUser(req);
  if (!user.ok) return json({ ok: false, error: user.error }, user.status);
  let body: {
    displayName?: string;
    businessName?: string | null;
    role?: string;
    phone?: string;
    photoPath?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Invalid request" }, 400);
  }
  const result = await updatePartnerProfile(user.userId, body);
  if (!result.ok) return json({ ok: false, error: result.error }, result.status);
  return json({ ok: true, partner: result.partner });
}
