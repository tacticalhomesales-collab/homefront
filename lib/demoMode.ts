import { NextResponse } from "next/server";

/**
 * Preview and local runs must not write to the production database.
 * Vercel sets VERCEL_ENV to "production" only on the production deployment.
 */
export function isProductionRuntime(): boolean {
  if (process.env.HF_DEMO === "1") return false;
  return process.env.VERCEL_ENV === "production";
}

export function isDemoRuntime(): boolean {
  return !isProductionRuntime();
}

/** JSON success for a write route that must not touch Supabase or Prisma. */
export function demoWriteResponse(): NextResponse | null {
  if (isProductionRuntime()) return null;
  return NextResponse.json({ ok: true, demo: true });
}
