import { NextResponse } from "next/server";
import { acceptMarketUpdate, listMarketUpdates } from "@/lib/market/updates";

export async function GET(req: Request) {
  const area = new URL(req.url).searchParams.get("area");
  return NextResponse.json({
    ok: true,
    note: "Sample rows are placeholders, not market data. Posted rows are kept in memory until the market_updates table is approved.",
    updates: listMarketUpdates(area),
  });
}

export async function POST(req: Request) {
  const header = req.headers.get("authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "").trim() || null;
  const body = (await req.json().catch(() => null)) as {
    area?: string;
    publishedOn?: string;
    source?: string;
    summary?: string;
  } | null;
  const result = acceptMarketUpdate(body || {}, token, process.env.MARKET_UPDATE_TOKEN || null);
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  return NextResponse.json(
    { ok: true, persisted: false, update: result.update },
    { status: result.status }
  );
}
