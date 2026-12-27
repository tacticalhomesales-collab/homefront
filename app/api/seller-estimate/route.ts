import { saveSellerEstimateOutcome } from "@/lib/sellerEstimateOutcome";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	let body: unknown;
	try {
		const raw = await req.text();
		body = raw.trim() ? JSON.parse(raw) : null;
	} catch {
		return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
	}
	if (!body || typeof body !== "object" || Array.isArray(body)) {
		return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
	}
	const saved = await saveSellerEstimateOutcome(body as Record<string, unknown>, req.url);
	if (!saved.ok) return Response.json({ ok: false, error: saved.error }, { status: 400 });
	return Response.json({ ok: true, stored: saved.stored });
}
