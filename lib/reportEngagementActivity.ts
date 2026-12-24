import { buildReportEngagedActivity } from "@/lib/reportEngagement";

/**
 * Optional hook for PR #86 (`cursor/report-lead-activity-3dbb`).
 * That branch appends report events onto Leads.journey.activity through
 * `logReportActivity` in `lib/reportStore`. Main does not have that helper yet,
 * so this stays a no-op until #86 lands and `report_engaged` is added to
 * REPORT_ACTIVITY_TYPES.
 *
 * Wire-up after #86:
 *   import { logReportActivity } from "@/lib/reportStore";
 *   await logReportActivity({ leadId, event: { ...buildReportEngagedActivity(...), type: "report_engaged" } });
 */
export async function appendReportEngagedActivity(input: {
	leadId: string | null;
	event: ReturnType<typeof buildReportEngagedActivity>;
}): Promise<void> {
	if (!input.leadId) return;
	const store = (await import("@/lib/reportStore")) as {
		logReportActivity?: (input: { leadId: string | null; event: unknown }) => Promise<void>;
	};
	if (typeof store.logReportActivity !== "function") return;
	await store.logReportActivity({ leadId: input.leadId, event: input.event });
}
