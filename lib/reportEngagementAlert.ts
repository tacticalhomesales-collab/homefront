import { planNtfy, type ChatEnv } from "@/lib/chatCore";
import { alertsAllowedInThisEnv, isSilentKnollTestAddress } from "@/lib/testTraffic";
import {
	REPORT_ALERT_FROM,
	type ReportAlertEnv,
} from "@/lib/reportLinks";
import {
	REPORT_ENGAGEMENT_ALERT_TO,
	reportEngagementBody,
	reportEngagementHtml,
	reportEngagementSubject,
} from "@/lib/reportEngagement";

export async function deliverReportEngagementAlert(
	input: {
		leadName: string;
		propertyAddress: string;
		activeSeconds: number;
		maxScrollPct: number;
		furthestPage: number;
		totalPages: number;
		device: string;
	},
	env: ReportAlertEnv = {
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		RESEND_FROM: process.env.RESEND_FROM,
		NTFY_TOPIC: process.env.NTFY_TOPIC,
		NTFY_SERVER: process.env.NTFY_SERVER,
		NTFY_TOKEN: process.env.NTFY_TOKEN,
	},
	send: typeof fetch = fetch,
): Promise<void> {
	if (!alertsAllowedInThisEnv() || isSilentKnollTestAddress(input.propertyAddress)) {
		console.log("[report-engagement] suppressed");
		return;
	}
	const subject = reportEngagementSubject(input.leadName, input.propertyAddress);
	const text = reportEngagementBody(input);
	const apiKey = env.RESEND_API_KEY?.trim();
	const tasks: Promise<void>[] = [];
	if (apiKey) {
		tasks.push(
			send("https://api.resend.com/emails", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					from: env.RESEND_FROM?.trim() || REPORT_ALERT_FROM,
					to: [REPORT_ENGAGEMENT_ALERT_TO],
					subject,
					text,
					html: reportEngagementHtml(text),
				}),
				signal: AbortSignal.timeout(8000),
			}).then((response) => {
				if (!response.ok) console.error(`[report-engagement] provider rejected status=${response.status}`);
				else console.log("[report-engagement] sent");
			}),
		);
	} else {
		console.error("[report-engagement] not sent reason=missing_RESEND_API_KEY");
		console.log(`[report-engagement] preview subject=${subject} body=${text}`);
	}
	const push = planNtfy(env as ChatEnv);
	if (push.ok) {
		const headers: Record<string, string> = {
			Title: "Report viewed",
			Priority: "default",
			"Content-Type": "text/plain; charset=utf-8",
		};
		if (push.authorization) headers.Authorization = push.authorization;
		tasks.push(
			send(push.url, {
				method: "POST",
				headers,
				body: `${subject}\n${text}`,
				signal: AbortSignal.timeout(2500),
			}).then((response) => {
				if (!response.ok) console.error(`[report-engagement-push] provider rejected status=${response.status}`);
				else console.log("[report-engagement-push] sent");
			}),
		);
	} else if (push.reason !== "unset") {
		console.warn(`[report-engagement-push] skipped reason=${push.reason}`);
	}
	await Promise.allSettled(tasks);
}
