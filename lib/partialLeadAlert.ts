import { LEAD_ALERT_TO } from "@/lib/leadAlert";
import { planNtfy, type ChatEnv } from "@/lib/chatCore";
import { alertsAllowedInThisEnv } from "@/lib/testTraffic";
import {
	partialAlertFingerprint,
	partialHasMeaningfulContent,
	type PartialLeadRow,
} from "@/lib/partialLead";
import { estimateRecordFromFields, sellerEstimateAlertLine } from "@/lib/sellerEstimateRecord";

export const PARTIAL_ALERT_TITLE = "Unfinished form";

export type PartialAlertState = {
	submitted?: boolean | null;
	alert_count?: number | null;
	alert_fingerprint?: string | null;
};

export function planPartialAlert(input: {
	row: PartialLeadRow;
	existing?: PartialAlertState | null;
	hfTest: boolean;
	idleAlert: boolean;
}): { send: false; reason: string } | { send: true; update: boolean; fingerprint: string; title: string; text: string } {
	if (!input.idleAlert) return { send: false, reason: "not_idle" };
	if (input.row.submitted || input.existing?.submitted) return { send: false, reason: "submitted" };
	if (!partialHasMeaningfulContent(input.row)) return { send: false, reason: "no_contact" };
	const fingerprint = partialAlertFingerprint(input.row);
	const count = input.existing?.alert_count ?? 0;
	const prior = input.existing?.alert_fingerprint || "";
	if (count >= 2) return { send: false, reason: "already_updated" };
	if (count === 1 && fingerprint === prior) return { send: false, reason: "already_alerted" };
	if (count === 1 && !materialPartialChange(prior, fingerprint)) return { send: false, reason: "no_material_change" };
	const update = count === 1;
	return {
		send: true,
		update,
		fingerprint,
		title: update ? "Unfinished form update" : PARTIAL_ALERT_TITLE,
		text: buildPartialAlertText(input.row, update),
	};
}

export function materialPartialChange(previous: string, next: string): boolean {
	return Boolean(next) && next !== previous && [...next].some((flag) => !previous.includes(flag));
}

export function formatPartialAlertTime(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
	}).formatToParts(date);
	const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value || "";
	return `${pick("month")} ${pick("day")}, ${pick("hour")}:${pick("minute")} ${pick("dayPeriod")} PT`;
}

export function buildPartialAlertText(row: PartialLeadRow, update = false): string {
	void update;
	const extra = Object.entries(row.fields || {})
		.filter(([key, value]) => key !== "estimate" && key !== "hf_test" && key !== "saved_env" && typeof value === "string")
		.map(([key, value]) => `${key}: ${value}`)
		.join("\n");
	const estimateLine = sellerEstimateAlertLine(estimateRecordFromFields(row.fields));
	return [
		`Form: ${row.form_name}`,
		`Page: ${row.page_path || "/"}`,
		`Name: ${row.name || "—"}`,
		`Phone: ${row.phone || "—"}`,
		`Email: ${row.email || "—"}`,
		`Address: ${row.address || "—"}`,
		estimateLine || "",
		row.area ? `Area: ${row.area}` : "",
		row.budget ? `Budget: ${row.budget}` : "",
		row.notes ? `Notes: ${row.notes}` : "",
		extra,
		`gclid: ${row.gclid ? "yes" : "no"}`,
		`utm_term: ${row.utm_term ? "yes" : "no"}`,
		`Time: ${formatPartialAlertTime(row.updated_at)}`,
		"Not a submitted lead. Typing is not consent to text or call.",
	]
		.filter(Boolean)
		.join("\n");
}

export async function deliverPartialAlert(
	text: string,
	title: string,
	env: ChatEnv & { RESEND_API_KEY?: string; RESEND_FROM?: string } = {
		NTFY_TOPIC: process.env.NTFY_TOPIC,
		NTFY_SERVER: process.env.NTFY_SERVER,
		NTFY_TOKEN: process.env.NTFY_TOKEN,
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		RESEND_FROM: process.env.RESEND_FROM,
	},
	send: typeof fetch = fetch,
): Promise<void> {
	if (!alertsAllowedInThisEnv()) {
		console.log("[partial-alert] skipped hf_test form=env");
		return;
	}
	const push = planNtfy(env);
	const tasks: Promise<void>[] = [];
	if (push.ok) {
		const headers: Record<string, string> = {
			Title: title,
			Priority: "high",
			"Content-Type": "text/plain; charset=utf-8",
		};
		if (push.authorization) headers.Authorization = push.authorization;
		tasks.push(
			send(push.url, {
				method: "POST",
				headers,
				body: text,
				signal: AbortSignal.timeout(2500),
			}).then((response) => {
				if (!response.ok) console.error(`[partial-alert] ntfy status=${response.status}`);
			}),
		);
	} else if (push.reason !== "unset") {
		console.warn(`[partial-alert] ntfy skipped reason=${push.reason}`);
	}
	const apiKey = env.RESEND_API_KEY?.trim();
	if (apiKey) {
		tasks.push(
			send("https://api.resend.com/emails", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					from: env.RESEND_FROM?.trim() || "HomeFront <alerts@thehomefront.ai>",
					to: [LEAD_ALERT_TO],
					subject: title,
					text,
					html: `<div>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</div>`,
				}),
				signal: AbortSignal.timeout(8000),
			}).then((response) => {
				if (!response.ok) console.error(`[partial-alert] email status=${response.status}`);
			}),
		);
	}
	await Promise.allSettled(tasks);
}
