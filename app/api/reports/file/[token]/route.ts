import { isReportToken } from "@/lib/reportLinks";
import { downloadReportPdf, getReportLinkByToken } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

const ROBOTS = { "X-Robots-Tag": "noindex, nofollow, noarchive" };

export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
	const { token } = await context.params;
	if (!isReportToken(token)) {
		return new Response("Not found", { status: 404, headers: ROBOTS });
	}
	try {
		const link = await getReportLinkByToken(token);
		if (!link || link.revoked_at) {
			return new Response("Not found", { status: 404, headers: ROBOTS });
		}
		const blob = await downloadReportPdf(link.storage_path);
		const download = new URL(request.url).searchParams.get("download") === "1";
		const filename = "market-analysis.pdf";
		return new Response(blob, {
			status: 200,
			headers: {
				...ROBOTS,
				"Content-Type": "application/pdf",
				"Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
				"Cache-Control": "private, no-store",
				"CDN-Cache-Control": "no-store",
				"X-Content-Type-Options": "nosniff",
			},
		});
	} catch (error) {
		console.error("[reports] file failed", error instanceof Error ? error.name : "Error");
		return new Response("Not found", { status: 404, headers: ROBOTS });
	}
}
