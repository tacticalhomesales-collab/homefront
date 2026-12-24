import { after } from "next/server";
import { handleReportEngagementRequest, sweepIdleReportEngagements } from "@/lib/reportEngagementApi";
import { appendReportEngagedActivity } from "@/lib/reportEngagementActivity";
import {
	claimReportEngagementFollowup,
	getReportViewById,
	listIdleReportEngagements,
	upsertReportEngagement,
} from "@/lib/reportEngagementStore";
import { getReportLinkById, getReportLinkByToken } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

function deps() {
	return {
		getLinkByToken: getReportLinkByToken,
		getViewById: getReportViewById,
		upsert: upsertReportEngagement,
		claimFollowup: claimReportEngagementFollowup,
		listIdle: listIdleReportEngagements,
		getLinkById: getReportLinkById,
		appendLeadActivity: appendReportEngagedActivity,
	};
}

export async function POST(request: Request) {
	const response = await handleReportEngagementRequest(request, deps());
	after(() =>
		sweepIdleReportEngagements(deps()).catch((error) => {
			console.error("[report-engagement] sweep failed", error instanceof Error ? error.name : "Error");
		}),
	);
	return response;
}

export async function GET(request: Request) {
	const secret = process.env.CRON_SECRET?.trim();
	const auth = request.headers.get("authorization") || "";
	if (!secret || auth !== `Bearer ${secret}`) {
		return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { "Content-Type": "application/json" } });
	}
	const result = await sweepIdleReportEngagements(deps());
	return new Response(JSON.stringify({ ok: true, ...result }), { status: 200, headers: { "Content-Type": "application/json" } });
}
