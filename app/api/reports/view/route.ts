import { after } from "next/server";
import {
	clientIp,
	clipHeader,
	deliverReportAlert,
	isBotUserAgent,
	isCountedReportView,
	isHfTestValue,
	isReportToken,
	shouldSendReportAlert,
	urlHasHfTest,
} from "@/lib/reportLinks";
import { buildReportActivityEvent } from "@/lib/reportLeadActivity";
import {
	ensureReportLinkLead,
	getMatchedLeadContact,
	getReportLinkByToken,
	insertReportView,
	logReportActivity,
	markReportAlerted,
	recordCountedView,
} from "@/lib/reportStore";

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
		const referrer = clipHeader(request.headers.get("referer"), 500);
		const isBot = isBotUserAgent(userAgent);
		const isTest =
			isHfTestValue(body.hf_test) ||
			urlHasHfTest(typeof body.page_url === "string" ? body.page_url : null) ||
			urlHasHfTest(request.headers.get("referer")) ||
			urlHasHfTest(request.url);

		await insertReportView({
			report_link_id: link.id,
			ip: clientIp(request),
			user_agent: userAgent,
			referrer,
			is_bot: isBot,
			is_test: isTest,
			source: "beacon",
		});

		const counted = isCountedReportView({ source: "beacon", isBot, isTest });
		if (!counted) return json(200, { ok: true, counted: false });

		const viewedAt = new Date();
		const linked = await ensureReportLinkLead(link);
		const updated = await recordCountedView(linked, viewedAt.toISOString());
		await logReportActivity({
			leadId: updated.lead_id,
			event: buildReportActivityEvent({
				type: "report_opened",
				at: viewedAt,
				reportLinkId: updated.id,
				propertyAddress: updated.property_address,
				userAgent,
				source: "beacon",
			}),
		});
		const sendAlert = shouldSendReportAlert({
			counted: true,
			lastAlertedAt: updated.last_alerted_at,
			nowMs: viewedAt.getTime(),
		});
		if (sendAlert) {
			await markReportAlerted(updated.id, viewedAt.toISOString());
			const matchedLead = await getMatchedLeadContact(updated.lead_id);
			after(() =>
				deliverReportAlert({
					leadName: updated.lead_name,
					propertyAddress: updated.property_address,
					leadEmail: updated.lead_email,
					viewedAt,
					viewNumber: updated.view_count,
					userAgent,
					firstViewedAt: updated.first_viewed_at,
					matchedLead,
				}),
			);
		}
		return json(200, { ok: true, counted: true });
	} catch (error) {
		console.error("[reports] view failed", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not record the view." });
	}
}
