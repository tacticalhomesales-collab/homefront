import { headers } from "next/headers";
import { reportPreviewOrigin } from "@/lib/reportPreviewMeta";

export async function currentReportPreviewOrigin(): Promise<string> {
	const headerStore = await headers();
	return reportPreviewOrigin(
		headerStore.get("x-forwarded-host") || headerStore.get("host"),
		headerStore.get("x-forwarded-proto"),
	);
}
