import { markPartialLeadSaveEnv, missingPartialLeadsTable, parsePartialLead, partialRequestIsTest, type PartialLeadInput, type PartialLeadRow } from "@/lib/partialLead";
import { deliverPartialAlert, planPartialAlert, type PartialAlertState } from "@/lib/partialLeadAlert";

export type PartialLeadStoreResult =
	| { ok: true; created: boolean; stored: boolean }
	| { ok: false; missingTable: boolean; error: string };

export type PartialLeadRecord = PartialAlertState & { id: string };

export type PartialLeadApiDeps = {
	findExisting?: (sessionId: string, formName: string) => Promise<PartialLeadRecord | null>;
	findSessionAlert?: (sessionId: string) => Promise<PartialAlertState | null>;
	upsert?: (row: PartialLeadRow) => Promise<PartialLeadStoreResult>;
	markAlerted?: (sessionId: string, formName: string, fingerprint: string, alertCount: number) => Promise<void>;
	claimAlert?: (sessionId: string, formName: string, fingerprint: string, alertCount: number) => Promise<boolean>;
	notify?: (text: string, title: string) => Promise<void>;
	vercelEnv?: string;
	hfDemo?: string;
};

export async function readPartialLeadBody(req: Request): Promise<unknown> {
	const raw = await req.text();
	if (!raw.trim()) throw new Error("invalid_body");
	// sendBeacon posts a Blob as text/plain or application/json; both are JSON text.
	return JSON.parse(raw) as unknown;
}

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

export function shouldWritePartialLead(input: { vercelEnv?: string; hfDemo?: string; hfTest?: boolean }): boolean {
	if (input.hfDemo === "1") return false;
	if (input.hfTest) return input.vercelEnv === "preview" || input.vercelEnv === "production";
	return input.vercelEnv === "production";
}

async function maybeAlert(
	row: PartialLeadRow,
	existing: PartialLeadRecord | null,
	idleAlert: boolean,
	hfTest: boolean,
	deps: PartialLeadApiDeps,
) {
	const plan = planPartialAlert({ row, existing, hfTest, idleAlert });
	if (!plan.send) return;
	if (hfTest) {
		console.log(`[partial-alert] skipped hf_test form=${row.form_name}`);
		return;
	}
	const nextCount = plan.update ? 2 : 1;
	try {
		if (deps.claimAlert) {
			const claimed = await deps.claimAlert(row.session_id, row.form_name, plan.fingerprint, nextCount);
			if (!claimed) return;
		}
		await (deps.notify ?? deliverPartialAlert)(plan.text, plan.title);
		if (!deps.claimAlert && deps.markAlerted) {
			await deps.markAlerted(row.session_id, row.form_name, plan.fingerprint, nextCount);
		}
		console.log(`[partial-alert] sent form=${row.form_name} update=${plan.update ? "1" : "0"}`);
	} catch (error) {
		console.error("[partial-alert] not sent", error instanceof Error ? error.name : "Error");
	}
}

export async function handlePartialLeadRequest(req: Request, deps: PartialLeadApiDeps = {}): Promise<Response> {
	let body: unknown;
	try {
		body = await readPartialLeadBody(req);
	} catch {
		return json(400, { ok: false, error: "invalid_body" });
	}

	const parsed = parsePartialLead(body, req.url);
	if (!parsed.ok) return json(400, { ok: false, error: parsed.error });
	const record = body && typeof body === "object" && !Array.isArray(body) ? (body as PartialLeadInput) : {};
	const testTraffic = partialRequestIsTest(record, req.url, {
		cookieHeader: req.headers.get("cookie"),
		userAgent: req.headers.get("user-agent"),
		host: req.headers.get("x-forwarded-host") || req.headers.get("host"),
		origin: req.headers.get("origin"),
		vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
	});
	if (testTraffic && parsed.ok && !parsed.skipped) {
		const writeTest = shouldWritePartialLead({
			vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
			hfDemo: deps.hfDemo ?? process.env.HF_DEMO,
			hfTest: true,
		});
		let stored = false;
		if (writeTest && deps.upsert) {
			const saved = await deps.upsert(
				markPartialLeadSaveEnv(parsed.row, {
					hfTest: true,
					vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
				}),
			);
			stored = saved.ok && saved.stored;
		}
		if (parsed.idleAlert) await maybeAlert(parsed.row, null, true, true, deps);
		return json(200, { ok: true, stored, created: stored, skipped: true });
	}
	if (parsed.skipped) {
		if (parsed.reason === "hf_test" && parsed.preview) {
			const writeTest = shouldWritePartialLead({
				vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
				hfDemo: deps.hfDemo ?? process.env.HF_DEMO,
				hfTest: true,
			});
			let stored = false;
			if (writeTest && deps.upsert) {
				const saved = await deps.upsert(
					markPartialLeadSaveEnv(parsed.preview, {
						hfTest: true,
						vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
					}),
				);
				stored = saved.ok && saved.stored;
			}
			if (parsed.idleAlert) await maybeAlert(parsed.preview, null, true, true, deps);
			return json(200, { ok: true, stored, created: stored, skipped: true });
		}
		return json(200, { ok: true, stored: false, created: false, skipped: true });
	}

	const write = shouldWritePartialLead({
		vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
		hfDemo: deps.hfDemo ?? process.env.HF_DEMO,
	});
	if (!write || !deps.upsert) {
		return json(200, { ok: true, stored: false, created: false });
	}

	try {
		const existing = deps.findExisting ? await deps.findExisting(parsed.row.session_id, parsed.row.form_name) : null;
		const sessionAlert = deps.findSessionAlert ? await deps.findSessionAlert(parsed.row.session_id) : existing;
		const saved = await deps.upsert(
			markPartialLeadSaveEnv(parsed.row, {
				hfTest: false,
				vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
			}),
		);
		if (!saved.ok) {
			if (saved.missingTable) return json(200, { ok: true, stored: false, created: false });
			console.error("[partial-lead] not stored", saved.error);
			return json(200, { ok: true, stored: false, created: false });
		}
		if (parsed.idleAlert) await maybeAlert(parsed.row, sessionAlert ? { id: existing?.id || "", ...sessionAlert } : existing, true, false, deps);
		return json(200, { ok: true, stored: saved.stored, created: saved.created || !existing });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Error";
		if (missingPartialLeadsTable({ message })) return json(200, { ok: true, stored: false, created: false });
		console.error("[partial-lead] not stored", error instanceof Error ? error.name : "Error");
		return json(200, { ok: true, stored: false, created: false });
	}
}
