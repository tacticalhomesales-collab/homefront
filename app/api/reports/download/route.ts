import {
	clipHeader,
	isBotUserAgent,
	isHfTestValue,
	isReportToken,
	urlHasHfTest,
} from "@/lib/reportLinks";
import { buildReportActivityEvent } from "@/lib/reportLeadActivity";
import { ensureReportLinkLead, getReportLinkByToken, logReportActivity } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

export async function POST(request: Request) {
	let body: { token?: unknown; hf_test?: unknown; page_url?: unknown } = {};
	try {
		body = (await request.json()) as typeof body;
	} catch {
		return json(400, { error: "Invalid request." });
	}
	const token = typeof body.token === "string" ? body.token : "";
	if (!isReportToken(token)) return json(404, { error: "Not found" });

	try {
		const link = await getReportLinkByToken(token);
		if (!link || link.revoked_at) return json(404, { error: "Not found" });

		const userAgent = clipHeader(request.headers.get("user-agent"), 500);
		const isBot = isBotUserAgent(userAgent);
		const isTest =
			isHfTestValue(body.hf_test) ||
			urlHasHfTest(typeof body.page_url === "string" ? body.page_url : null) ||
			urlHasHfTest(request.headers.get("referer")) ||
			urlHasHfTest(request.url);
		if (isBot || isTest) return json(200, { ok: true, logged: false });

		const linked = await ensureReportLinkLead(link);
		await logReportActivity({
			leadId: linked.lead_id,
			event: buildReportActivityEvent({
				type: "report_pdf_downloaded",
				reportLinkId: linked.id,
				propertyAddress: linked.property_address,
				userAgent,
				source: "download",
			}),
		});
		return json(200, { ok: true, logged: Boolean(linked.lead_id) });
	} catch (error) {
		console.error("[reports] download log failed", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not record the download." });
	}
}
