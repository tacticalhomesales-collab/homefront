import {
	PARTIAL_SWEEP_IDLE_MS,
	PARTIAL_SWEEP_MAX_AGE_MS,
	partialHasMeaningfulContent,
	type PartialLeadRow,
} from "@/lib/partialLead";
import { planPartialAlert, type PartialAlertState } from "@/lib/partialLeadAlert";
import { normalizeSweepAddress, partialRowIsTestSave } from "@/lib/sellerEstimateRecord";
import { isSilentKnollTestAddress, isTestTraffic } from "@/lib/testTraffic";

export const PARTIAL_SWEEP_ADDRESS_WINDOW_MS = 30 * 60 * 1000;

export type PartialSweepRow = PartialLeadRow & {
	submitted: boolean;
	alert_count: number;
	alert_fingerprint: string | null;
};

export type PartialSweepPlan =
	| { send: false; reason: string }
	| { send: true; sessionId: string; formName: string; fingerprint: string; title: string; text: string; update: boolean };

function contactScore(row: PartialSweepRow): number {
	return (row.email ? 4 : 0) + (row.phone ? 4 : 0) + (row.name ? 2 : 0) + (row.address ? 1 : 0);
}

export function pickPartialSweepRow(rows: PartialSweepRow[]): PartialSweepRow | null {
	const open = rows.filter(
		(row) =>
			!row.submitted &&
			partialHasMeaningfulContent(row) &&
			!partialRowIsTestSave(row.fields) &&
			!isSilentKnollTestAddress(row.address) &&
			!isTestTraffic({ address: row.address, storedTest: partialRowIsTestSave(row.fields) }),
	);
	if (!open.length) return null;
	return [...open].sort((a, b) => contactScore(b) - contactScore(a) || b.updated_at.localeCompare(a.updated_at))[0] || null;
}

export function sessionPartialAlertState(rows: PartialSweepRow[]): PartialAlertState {
	const alerted = rows
		.filter((row) => row.alert_count > 0)
		.sort((a, b) => b.alert_count - a.alert_count)[0];
	return {
		submitted: rows.some((row) => row.submitted),
		alert_count: alerted?.alert_count || 0,
		alert_fingerprint: alerted?.alert_fingerprint || null,
	};
}

export function partialSweepTooOld(updatedAt: string, nowMs: number, maxAgeMs = PARTIAL_SWEEP_MAX_AGE_MS): boolean {
	const updatedMs = Date.parse(updatedAt);
	return !Number.isFinite(updatedMs) || nowMs - updatedMs > maxAgeMs;
}

export function planPartialSweep(input: {
	rows: PartialSweepRow[];
	nowMs?: number;
	minIdleMs?: number;
}): PartialSweepPlan {
	if (!input.rows.length) return { send: false, reason: "missing" };
	if (input.rows.some((row) => row.submitted)) return { send: false, reason: "submitted" };
	if (input.rows.length && input.rows.every((row) => partialRowIsTestSave(row.fields))) return { send: false, reason: "hf_test" };
	const nowMs = input.nowMs ?? Date.now();
	const freshRows = input.rows.filter((row) => !partialSweepTooOld(row.updated_at, nowMs));
	if (!freshRows.length) return { send: false, reason: "too_old" };
	const row = pickPartialSweepRow(freshRows);
	if (!row) return { send: false, reason: freshRows.some((item) => partialRowIsTestSave(item.fields)) ? "hf_test" : "no_contact" };
	const minIdleMs = input.minIdleMs ?? PARTIAL_SWEEP_IDLE_MS;
	const updatedMs = Date.parse(row.updated_at);
	if (minIdleMs > 0 && (!Number.isFinite(updatedMs) || nowMs - updatedMs < minIdleMs)) {
		return { send: false, reason: "too_recent" };
	}
	const plan = planPartialAlert({
		row,
		existing: sessionPartialAlertState(input.rows),
		hfTest: false,
		idleAlert: true,
	});
	if (!plan.send) return plan;
	return {
		send: true,
		sessionId: row.session_id,
		formName: row.form_name,
		fingerprint: plan.fingerprint,
		title: plan.title,
		text: plan.text,
		update: plan.update,
	};
}

export type PartialSweepDeps = {
	listIdle?: (beforeIso: string) => Promise<PartialSweepRow[]>;
	listSession?: (sessionId: string) => Promise<PartialSweepRow[]>;
	listRecentAlerts?: (sinceIso: string) => Promise<{ address: string | null; form_name: string }[]>;
	claimAlert?: (sessionId: string, formName: string, fingerprint: string, alertCount: number) => Promise<boolean>;
	notify?: (text: string, title: string) => Promise<void>;
	nowMs?: number;
};

async function deliverSweepPlan(plan: Extract<PartialSweepPlan, { send: true }>, deps: PartialSweepDeps): Promise<boolean> {
	if (deps.claimAlert) {
		const claimed = await deps.claimAlert(plan.sessionId, plan.formName, plan.fingerprint, plan.update ? 2 : 1);
		if (!claimed) return false;
	}
	if (deps.notify) await deps.notify(plan.text, plan.title);
	console.log(`[partial-alert] sent form=${plan.formName} update=${plan.update ? "1" : "0"} source=sweep`);
	return true;
}

export async function alertPartialSession(
	sessionId: string,
	deps: PartialSweepDeps,
	minIdleMs = 0,
): Promise<{ sent: boolean; reason?: string }> {
	if (!deps.listSession) return { sent: false, reason: "unconfigured" };
	const rows = await deps.listSession(sessionId);
	const plan = planPartialSweep({ rows, nowMs: deps.nowMs, minIdleMs });
	if (!plan.send) return { sent: false, reason: plan.reason };
	const sent = await deliverSweepPlan(plan, deps);
	return sent ? { sent: true } : { sent: false, reason: "already_alerted" };
}

export async function sweepIdlePartialAlerts(deps: PartialSweepDeps): Promise<{ checked: number; sent: number }> {
	if (!deps.listIdle) return { checked: 0, sent: 0 };
	const nowMs = deps.nowMs ?? Date.now();
	const beforeIso = new Date(nowMs - PARTIAL_SWEEP_IDLE_MS).toISOString();
	const rows = await deps.listIdle(beforeIso);
	const sessions = new Map<string, PartialSweepRow[]>();
	for (const row of rows) {
		const list = sessions.get(row.session_id) || [];
		list.push(row);
		sessions.set(row.session_id, list);
	}
	const seen = new Set<string>();
	if (deps.listRecentAlerts) {
		const sinceIso = new Date(nowMs - PARTIAL_SWEEP_ADDRESS_WINDOW_MS).toISOString();
		const recent = await deps.listRecentAlerts(sinceIso);
		for (const item of recent) {
			const key = sweepAddressKey(item.address, item.form_name);
			if (key) seen.add(key);
		}
	}
	let sent = 0;
	for (const sessionRows of sessions.values()) {
		const plan = planPartialSweep({ rows: sessionRows, nowMs, minIdleMs: PARTIAL_SWEEP_IDLE_MS });
		if (!plan.send) continue;
		const picked = sessionRows.find((row) => row.session_id === plan.sessionId && row.form_name === plan.formName);
		const key = sweepAddressKey(picked?.address, plan.formName);
		if (key && seen.has(key)) continue;
		if (await deliverSweepPlan(plan, deps)) {
			sent += 1;
			if (key) seen.add(key);
		}
	}
	return { checked: sessions.size, sent };
}

function sweepAddressKey(address: string | null | undefined, formName: string): string {
	const normalized = normalizeSweepAddress(address);
	if (!normalized) return "";
	return `${formName}|${normalized}`;
}
