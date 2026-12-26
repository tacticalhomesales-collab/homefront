import type { Metadata } from "next";
import { REPORT_PREVIEW_DESCRIPTION, REPORT_PREVIEW_FALLBACK_TITLE, REPORT_PREVIEW_ROBOTS } from "@/lib/reportPreviewMeta";

export const metadata: Metadata = {
	title: REPORT_PREVIEW_FALLBACK_TITLE,
	description: REPORT_PREVIEW_DESCRIPTION,
	robots: REPORT_PREVIEW_ROBOTS,
};

export default function ReportShortLinkLayout({ children }: { children: React.ReactNode }) {
	return children;
}
