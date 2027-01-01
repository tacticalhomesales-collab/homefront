import { browserVisitId } from "@/lib/funnelEvent";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { readTestMode } from "@/lib/contactTracking";
import { logAnalyticsEvent } from "@/lib/analyticsEvents";
import {
	PARTIAL_IDLE_ALERT_MS,
	PARTIAL_SAVE_DEBOUNCE_MS,
	partialHasTypedFields,
	slugPartialFormName,
	type PartialLeadFields,
} from "@/lib/partialLead";

const createdForms = new Set<string>();
const lastSaved = new Map<string, string>();
const pendingSaves = new Map<string, { fields: PartialLeadFields; timer: { current: number | null } }>();
const leaveFlushers = new Set<() => void>();
const PARTIAL_LEAD_PATH = "/api/partial-lead";
let leaveFlushing = false;

export function partialFieldsSignature(form: string, fields: PartialLeadFields): string {
	return JSON.stringify({
		form: slugPartialFormName(form),
		name: fields.name || "",
		phone: fields.phone || "",
		email: fields.email || "",
		address: fields.address || "",
		area: fields.area || "",
		budget: fields.budget || "",
		notes: fields.notes || "",
		fields: fields.fields || {},
	});
}

export function partialSaveUnchanged(form: string, fields: PartialLeadFields): boolean {
	return lastSaved.get(slugPartialFormName(form)) === partialFieldsSignature(form, fields);
}

function rememberPartialSave(form: string, fields: PartialLeadFields) {
	lastSaved.set(slugPartialFormName(form), partialFieldsSignature(form, fields));
}

function sessionFormKey(form: string): string {
	return `${browserVisitId()}|${form}`;
}

export function buildPartialLeadBody(form: string, fields: PartialLeadFields, submitted = false, idleAlert = false) {
	rememberLandingAttribution(window.location.href);
	const attribution = attributionWithLanding(window.location.search, readLandingAttribution());
	return {
		session_id: browserVisitId(),
		form_name: slugPartialFormName(form),
		name: fields.name || null,
		phone: fields.phone || null,
		email: fields.email || null,
		address: fields.address || null,
		area: fields.area || null,
		budget: fields.budget || null,
		notes: fields.notes || null,
		fields: fields.fields || {},
		page_path: window.location.pathname,
		page_url: window.location.href,
		gclid: attribution.gclid || null,
		utm_source: attribution.utm_source || null,
		utm_medium: attribution.utm_medium || null,
		utm_campaign: attribution.utm_campaign || null,
		utm_content: attribution.utm_content || null,
		utm_term: attribution.utm_term || null,
		sms_consent: false,
		submitted,
		idle_alert: idleAlert,
		hf_test: readTestMode() ? "1" : undefined,
	};
}

function postPartial(body: unknown, leaving: boolean) {
	const payload = JSON.stringify(body);
	if (leaving && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
		try {
			const queued = navigator.sendBeacon(PARTIAL_LEAD_PATH, new Blob([payload], { type: "text/plain;charset=UTF-8" }));
			if (queued) return Promise.resolve(new Response(null, { status: 204 }));
		} catch {
			// keepalive fetch below is the backup when the beacon is dropped.
		}
	}
	return fetch(PARTIAL_LEAD_PATH, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: payload,
		keepalive: true,
	});
}

function clearPendingPartialSave(form: string) {
	const key = slugPartialFormName(form);
	const pending = pendingSaves.get(key);
	if (pending?.timer.current && typeof window !== "undefined") window.clearTimeout(pending.timer.current);
	if (pending) pending.timer.current = null;
	pendingSaves.delete(key);
}

/** Run every registered leave flush, then any debounce that never reached a form handler. */
export function flushPendingPartialLeads(): void {
	if (typeof window === "undefined" || leaveFlushing) return;
	leaveFlushing = true;
	try {
		for (const flush of [...leaveFlushers]) flush();
		for (const [form, pending] of [...pendingSaves.entries()]) {
			flushPartialLeadBeacon(form, pending.fields);
		}
	} finally {
		leaveFlushing = false;
	}
}

export function bindPartialPageExit(flush: () => void): () => void {
	leaveFlushers.add(flush);
	const onHide = () => {
		if (document.visibilityState === "hidden") flush();
	};
	window.addEventListener("pagehide", flush);
	window.addEventListener("freeze", flush);
	document.addEventListener("visibilitychange", onHide);
	return () => {
		leaveFlushers.delete(flush);
		window.removeEventListener("pagehide", flush);
		window.removeEventListener("freeze", flush);
		document.removeEventListener("visibilitychange", onHide);
	};
}

export async function savePartialLead(form: string, fields: PartialLeadFields, submitted = false): Promise<void> {
	if (typeof window === "undefined") return;
	if (!submitted && !partialHasTypedFields(fields)) return;
	if (!submitted && partialSaveUnchanged(form, fields)) return;
	rememberPartialSave(form, fields);
	try {
		const response = await postPartial(buildPartialLeadBody(form, fields, submitted), false);
		if (!response) return;
		const payload = (await response.json().catch(() => null)) as { ok?: boolean; created?: boolean } | null;
		if (!response.ok || payload?.ok !== true) return;
		const key = sessionFormKey(slugPartialFormName(form));
		if (!createdForms.has(key)) {
			createdForms.add(key);
			logAnalyticsEvent("partial_saved", { form: slugPartialFormName(form) });
		}
	} catch {
		// A draft save must not interrupt typing or submit.
	}
}

export function schedulePartialLeadSave(
	form: string,
	fields: PartialLeadFields,
	timer: { current: number | null },
): void {
	if (typeof window === "undefined") return;
	if (timer.current) window.clearTimeout(timer.current);
	pendingSaves.set(slugPartialFormName(form), { fields, timer });
	timer.current = window.setTimeout(() => {
		timer.current = null;
		pendingSaves.delete(slugPartialFormName(form));
		void savePartialLead(form, fields);
	}, PARTIAL_SAVE_DEBOUNCE_MS);
}

export function flushPartialLeadSave(form: string, fields: PartialLeadFields, timer: { current: number | null }): void {
	if (typeof window === "undefined") return;
	if (timer.current) window.clearTimeout(timer.current);
	timer.current = null;
	pendingSaves.delete(slugPartialFormName(form));
	void savePartialLead(form, fields);
}

export function flushPartialLeadBeacon(form: string, fields: PartialLeadFields): void {
	if (typeof window === "undefined") return;
	clearPendingPartialSave(form);
	if (!partialHasTypedFields(fields) || partialSaveUnchanged(form, fields)) return;
	rememberPartialSave(form, fields);
	void postPartial(buildPartialLeadBody(form, fields, false, false), true);
}

export function sendPartialIdleAlert(form: string, fields: PartialLeadFields, leaving = false): void {
	if (typeof window === "undefined") return;
	if (!partialHasTypedFields(fields)) return;
	void postPartial(buildPartialLeadBody(form, fields, false, true), leaving);
}

export function schedulePartialIdleAlert(
	form: string,
	fields: PartialLeadFields,
	timer: { current: number | null },
): void {
	if (typeof window === "undefined") return;
	if (timer.current) window.clearTimeout(timer.current);
	timer.current = window.setTimeout(() => {
		timer.current = null;
		sendPartialIdleAlert(form, fields, false);
	}, PARTIAL_IDLE_ALERT_MS);
}

export async function markPartialLeadSubmitted(form: string, fields: PartialLeadFields, leadId?: string | null): Promise<void> {
	if (typeof window === "undefined") return;
	try {
		await fetch(PARTIAL_LEAD_PATH, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ ...buildPartialLeadBody(form, fields, true), lead_id: leadId || null }),
			keepalive: true,
		});
	} catch {
		// Submit already succeeded; marking the draft is best-effort.
	}
}
