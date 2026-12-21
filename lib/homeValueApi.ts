import {
	allowHomeValueLookup,
	homeValueClientIp,
	homeValueLeadRow,
	homeValueResponse,
	newHomeValueCaptureSession,
	parseCaptureSession,
	parseHomeValueRequest,
	planHomeValueAlert,
	requestIsHfTest,
	resolveHomeValueEstimate,
	shouldWriteHomeValueLead,
	type HomeValueEnv,
} from "@/lib/homeValue";
import { planHomeValueCapture, type HomeValueLeadRecord } from "@/lib/homeValueCapture";
import type { LeadAlertMessage } from "@/lib/leadAlert";

export type HomeValueSaveResult = { ok: true; id: string | null } | { ok: false; error: string };

export type HomeValueApiDeps = {
	findLead?: (input: { session: string; address: string; leadId?: string | null }) => Promise<HomeValueLeadRecord | null>;
	saveLead?: (row: ReturnType<typeof homeValueLeadRow>) => Promise<HomeValueSaveResult>;
	scheduleAlert?: (message: LeadAlertMessage) => void;
	resolveEstimate?: typeof resolveHomeValueEstimate;
	env?: HomeValueEnv & { HF_DEMO?: string };
	now?: number;
	allowLookup?: (ip: string) => boolean;
};

const recentCaptures = new Map<string, { leadId: string | null; at: number }>();
const inflightCaptures = new Map<string, Promise<{ leadId: string | null; duplicate: boolean; saved: boolean }>>();
const RECENT_CAPTURE_MS = 30 * 60 * 1000;

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

function captureCacheKey(session: string, address: string): string {
	return `${session}::${address.trim().toLowerCase()}`;
}

function readRecentCapture(session: string, address: string, now: number): { leadId: string | null } | null {
	const key = captureCacheKey(session, address);
	const hit = recentCaptures.get(key);
	if (!hit) return null;
	if (now - hit.at > RECENT_CAPTURE_MS) {
		recentCaptures.delete(key);
		return null;
	}
	return { leadId: hit.leadId };
}

function writeRecentCapture(session: string, address: string, leadId: string | null, now: number): void {
	recentCaptures.set(captureCacheKey(session, address), { leadId, at: now });
}

export function resetHomeValueCaptureCache(): void {
	recentCaptures.clear();
	inflightCaptures.clear();
}

export async function handleHomeValueRequest(req: Request, deps: HomeValueApiDeps = {}): Promise<Response> {
	let body: unknown;
	try {
		body = await req.json();
	} catch {
		return json(400, { ok: false, error: "invalid_body" });
	}

	const parsed = parseHomeValueRequest(body);
	if (!parsed.ok) return json(400, { ok: false, error: parsed.error });
	if (parsed.honeypot) {
		console.error("[home-value] ignored reason=spam_field");
		return json(200, { ok: true });
	}

	const env = deps.env ?? {
		PROPERTYRADAR_API_KEY: process.env.PROPERTYRADAR_API_KEY,
		VERCEL_ENV: process.env.VERCEL_ENV,
		RESEND_API_KEY: process.env.RESEND_API_KEY,
		HF_DEMO: process.env.HF_DEMO,
	};
	const hfTest = requestIsHfTest(parsed.attribution, req.url);
	const write = shouldWriteHomeValueLead({
		vercelEnv: env.VERCEL_ENV,
		hfDemo: env.HF_DEMO,
		hfTest,
	});
	const session = parsed.captureSession || newHomeValueCaptureSession();
	const now = deps.now ?? Date.now();

	const allow = deps.allowLookup ?? ((ip: string) => allowHomeValueLookup(ip));
	if (!allow(homeValueClientIp(req))) {
		console.error("[home-value] lookup limited");
		if (parsed.captureOnly) {
			return json(200, {
				ok: true,
				address: parsed.address,
				captured: false,
				duplicate: false,
				lead_id: null,
				capture_session: session,
			});
		}
		return json(200, {
			...homeValueResponse({ address: parsed.address, provider: "none", estimate: null }),
			capture_session: session,
		});
	}

	const capture = await persistHomeValueCapture({
		write,
		hfTest,
		session,
		leadId: parsed.leadId,
		address: parsed.address,
		attribution: parsed.attribution,
		trigger: parsed.captureTrigger,
		requestUrl: req.url,
		deps,
		now,
		env,
	});

	if (parsed.captureOnly) {
		return json(200, {
			ok: true,
			address: parsed.address,
			captured: capture.saved || capture.duplicate,
			duplicate: capture.duplicate,
			lead_id: capture.leadId,
			capture_session: session,
		});
	}

	const resolve = deps.resolveEstimate ?? resolveHomeValueEstimate;
	const resolved = await resolve(
		parsed.address,
		{
			PROPERTYRADAR_API_KEY: env.PROPERTYRADAR_API_KEY,
			VERCEL_ENV: env.VERCEL_ENV,
		},
		fetch,
		parsed.radarId,
	);
	return json(200, {
		...homeValueResponse({ address: parsed.address, ...resolved }),
		lead_id: capture.leadId,
		capture_session: session,
		duplicate: capture.duplicate,
	});
}

async function persistHomeValueCapture(input: {
	write: boolean;
	hfTest: boolean;
	session: string;
	leadId: string | null;
	address: string;
	attribution: Parameters<typeof homeValueLeadRow>[1];
	trigger: "autocomplete" | "lookup";
	requestUrl: string;
	deps: HomeValueApiDeps;
	now: number;
	env: HomeValueEnv;
}): Promise<{ leadId: string | null; duplicate: boolean; saved: boolean }> {
	const session = parseCaptureSession(input.session);
	if (!session) return { leadId: null, duplicate: false, saved: false };

	const cached = readRecentCapture(session, input.address, input.now);
	if (cached) return { leadId: cached.leadId, duplicate: true, saved: true };

	const key = captureCacheKey(session, input.address);
	const pending = inflightCaptures.get(key);
	if (pending) return pending;

	const task = persistHomeValueCaptureOnce({ ...input, session });
	inflightCaptures.set(key, task);
	try {
		return await task;
	} finally {
		inflightCaptures.delete(key);
	}
}

async function persistHomeValueCaptureOnce(input: {
	write: boolean;
	hfTest: boolean;
	session: string;
	leadId: string | null;
	address: string;
	attribution: Parameters<typeof homeValueLeadRow>[1];
	trigger: "autocomplete" | "lookup";
	requestUrl: string;
	deps: HomeValueApiDeps;
	now: number;
	env: HomeValueEnv;
}): Promise<{ leadId: string | null; duplicate: boolean; saved: boolean }> {
	let existing: HomeValueLeadRecord | null = null;
	if (input.write && input.deps.findLead) {
		try {
			existing = await input.deps.findLead({ session: input.session, address: input.address, leadId: input.leadId });
		} catch (error) {
			console.error("[home-value] address lookup failed", error instanceof Error ? error.name : "Error");
		}
	}

	const plan = planHomeValueCapture({
		write: input.write,
		hfTest: input.hfTest,
		existing,
		savedOk: true,
	});

	if (plan.duplicate && existing?.id != null) {
		const leadId = String(existing.id);
		writeRecentCapture(input.session, input.address, leadId, input.now);
		return { leadId, duplicate: true, saved: true };
	}

	if (!plan.insert) {
		if (input.hfTest || !input.write) {
			console.error("[home-value] alert suppressed");
		}
		return { leadId: existing?.id != null ? String(existing.id) : null, duplicate: plan.duplicate, saved: false };
	}

	let leadId: string | null = null;
	let savedOk = false;
	if (input.deps.saveLead) {
		try {
			const saved = await input.deps.saveLead(
				homeValueLeadRow(input.address, input.attribution, { session: input.session, trigger: input.trigger }),
			);
			if (!saved.ok) console.error("[home-value] address not stored");
			else {
				savedOk = true;
				leadId = saved.id;
			}
		} catch (error) {
			console.error("[home-value] address not stored", error instanceof Error ? error.name : "Error");
		}
	}

	const alertPlan = planHomeValueCapture({
		write: input.write,
		hfTest: input.hfTest,
		existing: null,
		savedOk,
	});
	const messagePlan = planHomeValueAlert(
		{ address: input.address, attribution: input.attribution, requestUrl: input.requestUrl },
		{ RESEND_API_KEY: input.env.RESEND_API_KEY },
	);

	if (alertPlan.alert && messagePlan.status === "queued" && messagePlan.message && input.deps.scheduleAlert) {
		input.deps.scheduleAlert(messagePlan.message);
	} else if (alertPlan.alert && messagePlan.status === "skipped") {
		console.error("[home-value] alert not sent reason=missing_RESEND_API_KEY");
	} else if (input.hfTest || messagePlan.status === "suppressed" || !alertPlan.alert) {
		console.error("[home-value] alert suppressed");
	}

	if (savedOk) writeRecentCapture(input.session, input.address, leadId, input.now);
	return { leadId, duplicate: false, saved: savedOk };
}
