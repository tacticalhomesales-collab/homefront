import { after } from "next/server";
import { handlePartialLeadRequest, shouldWritePartialLead } from "@/lib/partialLeadApi";
import { deliverPartialAlert } from "@/lib/partialLeadAlert";
import {
	claimPartialAlert,
	findPartialLead,
	findPartialSessionAlert,
	listIdlePartialLeads,
	listPartialSession,
	listRecentPartialAlerts,
	markPartialAlerted,
	upsertPartialLead,
} from "@/lib/partialLeadStore";
import { sweepIdlePartialAlerts } from "@/lib/partialLeadSweep";
import { authorizePartialLeadSweep } from "@/lib/githubOidc";

export const dynamic = "force-dynamic";

function productionWrites(): boolean {
	return shouldWritePartialLead({
		vercelEnv: process.env.VERCEL_ENV,
		hfDemo: process.env.HF_DEMO,
	});
}

export async function POST(req: Request) {
	const response = await handlePartialLeadRequest(req, {
		findExisting: findPartialLead,
		findSessionAlert: findPartialSessionAlert,
		upsert: upsertPartialLead,
		markAlerted: markPartialAlerted,
		claimAlert: claimPartialAlert,
		notify: async (text, title) => {
			after(() => deliverPartialAlert(text, title));
		},
	});
	if (productionWrites()) {
		after(() =>
			sweepIdlePartialAlerts({
				listIdle: listIdlePartialLeads,
				listRecentAlerts: listRecentPartialAlerts,
				claimAlert: claimPartialAlert,
				notify: (text, title) => deliverPartialAlert(text, title),
			}).catch((error) => {
				console.error("[partial-alert] sweep failed", error instanceof Error ? error.name : "Error");
			}),
		);
	}
	return response;
}

export async function GET(req: Request) {
	const allowed = await authorizePartialLeadSweep(req.headers.get("authorization"), process.env.CRON_SECRET);
	if (!allowed) {
		return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { "Content-Type": "application/json" } });
	}
	if (!productionWrites()) {
		return new Response(JSON.stringify({ ok: true, skipped: true }), { status: 200, headers: { "Content-Type": "application/json" } });
	}
	const result = await sweepIdlePartialAlerts({
		listIdle: listIdlePartialLeads,
		listSession: listPartialSession,
		listRecentAlerts: listRecentPartialAlerts,
		claimAlert: claimPartialAlert,
		notify: (text, title) => deliverPartialAlert(text, title),
	});
	return new Response(JSON.stringify({ ok: true, ...result }), { status: 200, headers: { "Content-Type": "application/json" } });
}
