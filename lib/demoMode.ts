import { NextResponse } from "next/server";

/** Production Vercel is the only runtime that may write leads. Preview and local stay in demo. */
export function isProductionRuntime(): boolean {
	if (process.env.HF_DEMO === "1") return false;
	return process.env.VERCEL_ENV === "production";
}

export function demoWriteResponse(): NextResponse | null {
	if (isProductionRuntime()) return null;
	return NextResponse.json({ ok: true, demo: true });
}
