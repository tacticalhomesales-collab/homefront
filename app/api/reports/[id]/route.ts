import { authorizeReportUpload, isReportId, requestOrigin } from "@/lib/reportLinks";
import { handleReportPdfReplace } from "@/lib/reportPdfReplace";
import { reportPrettyUrl } from "@/lib/reportPrettyLink";
import { reportShortCode } from "@/lib/reportShortLink";
import { getReportLinkById, getReportLinkByToken, listReportViews, replaceReportPdf } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
	if (!authorizeReportUpload(request.headers.get("x-report-key"), process.env.REPORT_UPLOAD_KEY)) {
		return json(401, { error: "Unauthorized" });
	}
	const { id } = await context.params;
	if (!isReportId(id)) return json(404, { error: "Not found" });
	try {
		const link = await getReportLinkById(id);
		if (!link) return json(404, { error: "Not found" });
		const views = await listReportViews(link.id);
		const beaconViews = views.filter((view) => view.source === "beacon");
		const realViews = beaconViews.filter((view) => !view.is_bot && !view.is_test);
		const origin = requestOrigin(request);
		return json(200, {
			id: link.id,
			lead_name: link.lead_name,
			property_address: link.property_address,
			pretty_url: reportPrettyUrl(link.property_address, reportShortCode(link.token), origin),
			lead_email: link.lead_email,
			created_at: link.created_at,
			revoked_at: link.revoked_at,
			first_viewed_at: link.first_viewed_at,
			view_count: link.view_count,
			last_alerted_at: link.last_alerted_at,
			views: {
				total: views.length,
				page_gets: views.filter((view) => view.source === "page_get").length,
				beacons: beaconViews.length,
				real: realViews.length,
				bots: views.filter((view) => view.is_bot).length,
				tests: views.filter((view) => view.is_test).length,
				recent: views.slice(0, 50).map((view) => ({
					viewed_at: view.viewed_at,
					source: view.source,
					is_bot: view.is_bot,
					is_test: view.is_test,
					user_agent: view.user_agent,
					referrer: view.referrer,
				})),
			},
		});
	} catch (error) {
		console.error("[reports] summary failed", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not load the report." });
	}
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
	const { id } = await context.params;
	return handleReportPdfReplace(request, id, {
		getLinkByToken: getReportLinkByToken,
		replacePdf: replaceReportPdf,
	});
}
