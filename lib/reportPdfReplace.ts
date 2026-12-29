import {
	authorizeReportUpload,
	isReportToken,
	reportPageUrl,
	requestOrigin,
	validateReportPdf,
	type ReportLinkRow,
} from "@/lib/reportLinks";
import { reportPrettyUrl } from "@/lib/reportPrettyLink";
import { reportShortCode, reportShortUrl } from "@/lib/reportShortLink";

export type ReportPdfReplaceDeps = {
	getLinkByToken: (token: string) => Promise<ReportLinkRow | null>;
	replacePdf: (storagePath: string, bytes: Uint8Array) => Promise<void>;
	uploadKey?: string;
};

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

async function readPdfPayload(request: Request): Promise<
	| { ok: true; bytes: Uint8Array; filename?: string | null; mimeType?: string | null }
	| { ok: false; error: string }
> {
	const contentType = (request.headers.get("content-type") || "").toLowerCase();
	if (contentType.includes("multipart/form-data")) {
		let form: FormData;
		try {
			form = await request.formData();
		} catch {
			return { ok: false, error: "Expected multipart form data." };
		}
		const file = form.get("file");
		if (!(file instanceof File)) return { ok: false, error: "A PDF file is required." };
		const bytes = new Uint8Array(await file.arrayBuffer());
		return { ok: true, bytes, filename: file.name, mimeType: file.type };
	}

	const bytes = new Uint8Array(await request.arrayBuffer());
	return {
		ok: true,
		bytes,
		mimeType: contentType.split(";")[0]?.trim() || "application/pdf",
	};
}

export async function handleReportPdfReplace(
	request: Request,
	token: string,
	deps: ReportPdfReplaceDeps,
): Promise<Response> {
	if (!authorizeReportUpload(request.headers.get("x-report-key"), deps.uploadKey ?? process.env.REPORT_UPLOAD_KEY)) {
		return json(401, { error: "Unauthorized" });
	}
	if (!isReportToken(token)) return json(404, { error: "Not found" });

	const payload = await readPdfPayload(request);
	if (!payload.ok) return json(400, { error: payload.error });

	const pdf = validateReportPdf({
		bytes: payload.bytes,
		size: payload.bytes.length,
		filename: payload.filename,
		mimeType: payload.mimeType,
	});
	if (!pdf.ok) return json(400, { error: pdf.error });

	try {
		const link = await deps.getLinkByToken(token);
		if (!link || link.revoked_at) return json(404, { error: "Not found" });
		await deps.replacePdf(link.storage_path, payload.bytes);
		const origin = requestOrigin(request);
		return json(200, {
			ok: true,
			id: link.id,
			token: link.token,
			url: reportPageUrl(link.token, origin),
			shortUrl: reportShortUrl(link.token, origin),
			pretty_url: reportPrettyUrl(link.property_address, reportShortCode(link.token), origin),
		});
	} catch (error) {
		console.error("[reports] replace failed", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not store the report." });
	}
}
