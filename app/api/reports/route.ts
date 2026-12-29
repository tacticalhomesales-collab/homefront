import { randomUUID } from "node:crypto";
import {
	authorizeReportUpload,
	cleanOptionalEmail,
	cleanOptionalLeadId,
	cleanReportText,
	newReportToken,
	reportPageUrl,
	requestOrigin,
	validateReportPdf,
} from "@/lib/reportLinks";
import { reportPrettyUrl } from "@/lib/reportPrettyLink";
import { reportShortCode, reportShortUrl } from "@/lib/reportShortLink";
import { insertReportLink, leadExists, uploadReportPdf } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});
}

export async function POST(request: Request) {
	if (!authorizeReportUpload(request.headers.get("x-report-key"), process.env.REPORT_UPLOAD_KEY)) {
		return json(401, { error: "Unauthorized" });
	}

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return json(400, { error: "Expected multipart form data." });
	}

	const file = form.get("file");
	if (!(file instanceof File)) return json(400, { error: "A PDF file is required." });

	const leadName = cleanReportText(form.get("lead_name"), 120);
	const propertyAddress = cleanReportText(form.get("property_address"), 200);
	if (!leadName) return json(400, { error: "lead_name is required." });
	if (!propertyAddress) return json(400, { error: "property_address is required." });

	const rawEmail = form.get("lead_email");
	const leadEmail = rawEmail == null || rawEmail === "" ? null : cleanOptionalEmail(rawEmail);
	if (rawEmail != null && String(rawEmail).trim() && !leadEmail) {
		return json(400, { error: "lead_email is invalid." });
	}

	const rawLeadId = form.get("lead_id");
	const leadId = rawLeadId == null || rawLeadId === "" ? null : cleanOptionalLeadId(rawLeadId);
	if (rawLeadId != null && String(rawLeadId).trim() && !leadId) {
		return json(400, { error: "lead_id is invalid." });
	}

	const bytes = new Uint8Array(await file.arrayBuffer());
	const pdf = validateReportPdf({
		bytes,
		size: file.size || bytes.length,
		filename: file.name,
		mimeType: file.type,
	});
	if (!pdf.ok) return json(400, { error: pdf.error });

	try {
		if (leadId && !(await leadExists(leadId))) return json(400, { error: "lead_id was not found." });
		const id = randomUUID();
		const token = newReportToken();
		const storagePath = `${id}.pdf`;
		await uploadReportPdf(storagePath, bytes);
		const row = await insertReportLink({
			id,
			token,
			lead_id: leadId,
			lead_name: leadName,
			property_address: propertyAddress,
			lead_email: leadEmail,
			storage_path: storagePath,
			created_by: "report-upload-api",
		});
		const origin = requestOrigin(request);
		return json(200, {
			url: reportPageUrl(row.token, origin),
			shortUrl: reportShortUrl(row.token, origin),
			pretty_url: reportPrettyUrl(row.property_address, reportShortCode(row.token), origin),
			token: row.token,
			id: row.id,
		});
	} catch (error) {
		console.error("[reports] upload failed", error instanceof Error ? error.name : "Error");
		return json(500, { error: "Could not store the report." });
	}
}
