import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ReportLinkRow } from "./reportLinks";
import { handleReportPdfReplace } from "./reportPdfReplace";

const token = "td6uyhwlxxxxxxxxxxxxxxxxxxxxxxxxxxx";
const pdfBytes = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a]);
const link: ReportLinkRow = {
	id: "11111111-1111-4111-8111-111111111111",
	token,
	lead_id: null,
	lead_name: "Test Lead",
	property_address: "415 9th St, Coronado, CA 92118",
	lead_email: null,
	storage_path: "keep-this-path.pdf",
	created_at: "2026-12-29T00:00:00.000Z",
	created_by: "test",
	revoked_at: null,
	first_viewed_at: "2026-12-29T01:00:00.000Z",
	view_count: 4,
	last_alerted_at: null,
};

function request(body: BodyInit, headers: Record<string, string>) {
	return new Request(`https://www.thehomefront.ai/api/reports/${token}`, {
		method: "PUT",
		headers,
		body,
	});
}

async function run() {
	const unauthorized = await handleReportPdfReplace(
		request(pdfBytes, { "content-type": "application/pdf", host: "www.thehomefront.ai" }),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async () => link,
			replacePdf: async () => {
				throw new Error("should not upload");
			},
		},
	);
	assert.equal(unauthorized.status, 401);

	const unknown = await handleReportPdfReplace(
		request(pdfBytes, {
			"content-type": "application/pdf",
			"x-report-key": "secret-key",
			host: "www.thehomefront.ai",
		}),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async () => null,
			replacePdf: async () => {
				throw new Error("should not upload");
			},
		},
	);
	assert.equal(unknown.status, 404);

	const revoked = await handleReportPdfReplace(
		request(pdfBytes, {
			"content-type": "application/pdf",
			"x-report-key": "secret-key",
			host: "www.thehomefront.ai",
		}),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async () => ({ ...link, revoked_at: "2026-12-29T02:00:00.000Z" }),
			replacePdf: async () => {
				throw new Error("should not upload");
			},
		},
	);
	assert.equal(revoked.status, 404);

	let replacedPath = "";
	let replacedSize = 0;
	const success = await handleReportPdfReplace(
		request(pdfBytes, {
			"content-type": "application/pdf",
			"x-report-key": "secret-key",
			host: "www.thehomefront.ai",
		}),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async (value) => (value === token ? link : null),
			replacePdf: async (storagePath, bytes) => {
				replacedPath = storagePath;
				replacedSize = bytes.length;
			},
		},
	);
	assert.equal(success.status, 200);
	assert.equal(replacedPath, "keep-this-path.pdf");
	assert.equal(replacedSize, pdfBytes.length);
	const payload = (await success.json()) as {
		ok: boolean;
		token: string;
		id: string;
		url: string;
		pretty_url: string;
	};
	assert.equal(payload.ok, true);
	assert.equal(payload.token, token);
	assert.equal(payload.id, link.id);
	assert.equal(payload.url, `https://www.thehomefront.ai/report/${token}`);
	assert.equal(payload.pretty_url, "https://www.thehomefront.ai/415-9th-street-td6uyhwl");

	const form = new FormData();
	form.set("file", new File([pdfBytes], "updated.pdf", { type: "application/pdf" }));
	let multipartPath = "";
	const multipart = await handleReportPdfReplace(
		new Request(`https://www.thehomefront.ai/api/reports/${token}`, {
			method: "PUT",
			headers: { "x-report-key": "secret-key", host: "www.thehomefront.ai" },
			body: form,
		}),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async () => link,
			replacePdf: async (storagePath) => {
				multipartPath = storagePath;
			},
		},
	);
	assert.equal(multipart.status, 200);
	assert.equal(multipartPath, "keep-this-path.pdf");

	const notPdf = await handleReportPdfReplace(
		request(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]), {
			"content-type": "application/pdf",
			"x-report-key": "secret-key",
			host: "www.thehomefront.ai",
		}),
		token,
		{
			uploadKey: "secret-key",
			getLinkByToken: async () => link,
			replacePdf: async () => {
				throw new Error("should not upload");
			},
		},
	);
	assert.equal(notPdf.status, 400);
}

const root = path.dirname(fileURLToPath(import.meta.url));
const route = readFileSync(path.join(root, "../app/api/reports/[id]/route.ts"), "utf8");
const store = readFileSync(path.join(root, "./reportStore.ts"), "utf8");
const fileRoute = readFileSync(path.join(root, "../app/api/reports/file/[token]/route.ts"), "utf8");
const reportPage = readFileSync(path.join(root, "../app/report/[token]/page.tsx"), "utf8");
assert.equal(route.includes("export async function PUT"), true);
assert.equal(route.includes("handleReportPdfReplace"), true);
assert.equal(route.includes("getReportLinkByToken"), true);
assert.equal(store.includes("upsert: true"), true);
assert.equal(store.includes('contentType: "application/pdf"'), true);
assert.equal(store.includes("replaceReportPdf"), true);
assert.equal(fileRoute.includes("private, no-store"), true);
assert.equal(fileRoute.includes("CDN-Cache-Control"), true);
assert.equal(reportPage.includes("/api/reports/file/"), true);

run()
	.then(() => {
		console.log("reportPdfReplace tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
