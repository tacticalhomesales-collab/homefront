/**
 * One-off backfill: link existing report_links to Leads and copy report_created
 * plus past real report_opened events onto Leads.journey.activity.
 *
 * Default is a read-only dry run. Pass --write only after Kienan approves.
 * This script does not change schema.
 *
 *   npx tsx scripts/backfill-report-lead-activity.ts
 *   npx tsx scripts/backfill-report-lead-activity.ts --write
 */
import { createClient } from "@supabase/supabase-js";
import {
	buildReportActivityEvent,
	mergeMissingActivity,
	pickLeadForReport,
	type ReportLeadActivityEvent,
	type ReportLeadMatchRow,
} from "../lib/reportLeadActivity";
import { deviceFromUserAgent, isCountedReportView, type ReportViewSource } from "../lib/reportLinks";

type ReportLink = {
	id: string;
	lead_id: string | null;
	lead_name: string;
	property_address: string;
	lead_email: string | null;
	created_at: string;
	revoked_at: string | null;
};

type ReportView = {
	report_link_id: string;
	viewed_at: string;
	user_agent: string | null;
	is_bot: boolean;
	is_test: boolean;
	source: ReportViewSource;
};

const write = process.argv.includes("--write");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !key) {
	console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
	process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

async function main() {
	console.log(write ? "WRITE mode: updating report_links.lead_id and Leads.journey.activity" : "dry-run: no writes");

	const [{ data: links, error: linkError }, { data: views, error: viewError }, { data: leads, error: leadError }] =
		await Promise.all([
			supabase
				.from("report_links")
				.select("id, lead_id, lead_name, property_address, lead_email, created_at, revoked_at")
				.order("created_at", { ascending: true }),
			supabase
				.from("report_views")
				.select("report_link_id, viewed_at, user_agent, is_bot, is_test, source")
				.order("viewed_at", { ascending: true }),
			supabase.from("Leads").select("id, created_at, lead_email, journey").order("created_at", { ascending: false }),
		]);
	if (linkError || viewError || leadError) {
		throw new Error(linkError?.message || viewError?.message || leadError?.message || "query_failed");
	}

	const leadRows = ((leads ?? []) as ReportLeadMatchRow[]).map((row) => ({
		...row,
		journey: row.journey && typeof row.journey === "object" ? (row.journey as Record<string, unknown>) : null,
	}));
	const viewsByLink = new Map<string, ReportView[]>();
	for (const view of (views ?? []) as ReportView[]) {
		const list = viewsByLink.get(view.report_link_id) ?? [];
		list.push(view);
		viewsByLink.set(view.report_link_id, list);
	}

	let matched = 0;
	let unmatched = 0;
	for (const link of (links ?? []) as ReportLink[]) {
		const existingLead = link.lead_id ? leadRows.find((lead) => lead.id === link.lead_id) ?? null : null;
		const picked =
			existingLead ??
			pickLeadForReport(leadRows, { leadEmail: link.lead_email, propertyAddress: link.property_address });
		const realOpens = (viewsByLink.get(link.id) ?? []).filter((view) =>
			isCountedReportView({ source: view.source, isBot: view.is_bot, isTest: view.is_test }),
		);
		const events: ReportLeadActivityEvent[] = [
			buildReportActivityEvent({
				type: "report_created",
				at: link.created_at,
				reportLinkId: link.id,
				propertyAddress: link.property_address,
				device: deviceFromUserAgent(null),
				source: "upload",
			}),
			...realOpens.map((view) =>
				buildReportActivityEvent({
					type: "report_opened",
					at: view.viewed_at,
					reportLinkId: link.id,
					propertyAddress: link.property_address,
					userAgent: view.user_agent,
					source: "beacon",
				}),
			),
		];

		if (!picked) {
			unmatched += 1;
			console.log(
				JSON.stringify({
					report_link_id: link.id,
					lead_name: link.lead_name,
					property_address: link.property_address,
					lead_email: link.lead_email,
					revoked: Boolean(link.revoked_at),
					match: null,
					opens: realOpens.length,
				}),
			);
			continue;
		}

		matched += 1;
		const preview = mergeMissingActivity(picked.journey, events);
		console.log(
			JSON.stringify({
				report_link_id: link.id,
				lead_name: link.lead_name,
				property_address: link.property_address,
				lead_email: link.lead_email,
				revoked: Boolean(link.revoked_at),
				stored_lead_id: link.lead_id,
				match: {
					lead_id: picked.id,
					via: link.lead_id ? "stored_lead_id" : leadEmailMatch(picked, link.lead_email) ? "lead_email" : "normalized_address",
				},
				opens: realOpens.length,
				events_to_add: preview.added.length,
			}),
		);

		if (!write) continue;

		if (link.lead_id !== picked.id) {
			const { error } = await supabase.from("report_links").update({ lead_id: picked.id }).eq("id", link.id);
			if (error) throw new Error(error.message);
		}
		if (preview.added.length) {
			const { error } = await supabase.from("Leads").update({ journey: preview.journey }).eq("id", picked.id);
			if (error) throw new Error(error.message);
			picked.journey = preview.journey;
		}
	}

	console.log(JSON.stringify({ mode: write ? "write" : "dry-run", matched, unmatched, links: (links ?? []).length }));
}

function leadEmailMatch(lead: ReportLeadMatchRow, email: string | null): boolean {
	return Boolean(email && lead.lead_email && lead.lead_email.trim().toLowerCase() === email.trim().toLowerCase());
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : "backfill_failed");
	process.exit(1);
});
