import { PUBLIC_SITE_URL } from "@/lib/referrals/model";
import { json, preflight } from "@/lib/referrals/http";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return preflight();
}

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || "";
  if (!supabaseUrl || !anonKey) {
    return json(
      {
        ok: false,
        error: "Mobile config is not set. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      503
    );
  }
  return json({
    ok: true,
    supabaseUrl,
    anonKey,
    apiBaseUrl: process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || PUBLIC_SITE_URL,
    iosAppStoreUrl: process.env.NEXT_PUBLIC_IOS_APP_STORE_URL || null,
  });
}
