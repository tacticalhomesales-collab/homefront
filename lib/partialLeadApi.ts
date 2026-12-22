import { missingPartialLeadsTable, parsePartialLead, type PartialLeadRow } from "@/lib/partialLead";

export type PartialLeadStoreResult =
	| { ok: true; created: boolean; stored: boolean }
	| { ok: false; missingTable: boolean; error: string };

export type PartialLeadApiDeps = {
	findExisting?: (sessionId: string, formName: string) => Promise<{ id: string } | null>;
	upsert?: (row: PartialLeadRow) => Promise<PartialLeadStoreResult>;
	vercelEnv?: string;
	hfDemo?: string;
};

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

export function shouldWritePartialLead(input: { vercelEnv?: string; hfDemo?: string }): boolean {
	if (input.hfDemo === "1") return false;
	return input.vercelEnv === "production";
}

export async function handlePartialLeadRequest(req: Request, deps: PartialLeadApiDeps = {}): Promise<Response> {
	let body: unknown;
	try {
		body = await req.json();
	} catch {
		return json(400, { ok: false, error: "invalid_body" });
	}

	const parsed = parsePartialLead(body, req.url);
	if (!parsed.ok) return json(400, { ok: false, error: parsed.error });
	if (parsed.skipped) return json(200, { ok: true, stored: false, created: false, skipped: true });

	const write = shouldWritePartialLead({
		vercelEnv: deps.vercelEnv ?? process.env.VERCEL_ENV,
		hfDemo: deps.hfDemo ?? process.env.HF_DEMO,
	});
	if (!write || !deps.upsert) {
		return json(200, { ok: true, stored: false, created: false });
	}

	try {
		const existing = deps.findExisting ? await deps.findExisting(parsed.row.session_id, parsed.row.form_name) : null;
		const saved = await deps.upsert(parsed.row);
		if (!saved.ok) {
			if (saved.missingTable) return json(200, { ok: true, stored: false, created: false });
			console.error("[partial-lead] not stored", saved.error);
			return json(200, { ok: true, stored: false, created: false });
		}
		return json(200, { ok: true, stored: saved.stored, created: saved.created || !existing });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Error";
		if (missingPartialLeadsTable({ message })) return json(200, { ok: true, stored: false, created: false });
		console.error("[partial-lead] not stored", error instanceof Error ? error.name : "Error");
		return json(200, { ok: true, stored: false, created: false });
	}
}
