import { supabaseAdmin } from "@/lib/supabaseServer";

export async function recordConsent(row: {
  subjectType: "partner_signup" | "lead";
  subjectRef: string | null;
  disclosureVersion: string;
  pageUrl: string | null;
  ip: string | null;
}) {
  const { error } = await supabaseAdmin.from("consents").insert({
    subject_type: row.subjectType,
    subject_ref: row.subjectRef,
    disclosure_version: row.disclosureVersion,
    checked: true,
    page_url: row.pageUrl,
    ip: row.ip,
  });
  if (!error) return { ok: true as const };
  const missing = /consents|schema cache|PGRST205|42P01|does not exist/i.test(error.message || "");
  if (missing) return { ok: false as const, pendingMigration: true };
  console.error("[consent] insert failed");
  return { ok: false as const, pendingMigration: false };
}
