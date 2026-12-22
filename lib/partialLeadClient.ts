import { browserVisitId } from "@/lib/funnelEvent";
import { attributionWithLanding } from "@/lib/leadAttribution";
import { readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { readTestMode } from "@/lib/contactTracking";
import { logAnalyticsEvent } from "@/lib/analyticsEvents";
import {
	PARTIAL_SAVE_DEBOUNCE_MS,
	partialHasTypedFields,
	type PartialFormName,
	type PartialLeadFields,
} from "@/lib/partialLead";
import { buildApiUrl } from "@/lib/publicApp";

const createdForms = new Set<string>();

function sessionFormKey(form: PartialFormName): string {
	return `${browserVisitId()}|${form}`;
}

export function buildPartialLeadBody(form: PartialFormName, fields: PartialLeadFields, submitted = false) {
	rememberLandingAttribution(window.location.href);
	const attribution = attributionWithLanding(window.location.search, readLandingAttribution());
	return {
		session_id: browserVisitId(),
		form_name: form,
		name: fields.name || null,
		phone: fields.phone || null,
		email: fields.email || null,
		address: fields.address || null,
		area: fields.area || null,
		budget: fields.budget || null,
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
		hf_test: readTestMode() ? "1" : undefined,
	};
}

export async function savePartialLead(form: PartialFormName, fields: PartialLeadFields, submitted = false): Promise<void> {
	if (typeof window === "undefined") return;
	if (!submitted && !partialHasTypedFields(fields)) return;
	try {
		const response = await fetch(buildApiUrl("/api/partial-lead"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(buildPartialLeadBody(form, fields, submitted)),
			keepalive: true,
		});
		const payload = (await response.json().catch(() => null)) as { ok?: boolean; created?: boolean } | null;
		if (!response.ok || payload?.ok !== true) return;
		const key = sessionFormKey(form);
		if (!createdForms.has(key)) {
			createdForms.add(key);
			logAnalyticsEvent("partial_saved", { form });
		}
	} catch {
		// A draft save must not interrupt typing or submit.
	}
}

export function schedulePartialLeadSave(
	form: PartialFormName,
	fields: PartialLeadFields,
	timer: { current: number | null },
): void {
	if (typeof window === "undefined") return;
	if (timer.current) window.clearTimeout(timer.current);
	timer.current = window.setTimeout(() => {
		timer.current = null;
		void savePartialLead(form, fields);
	}, PARTIAL_SAVE_DEBOUNCE_MS);
}

export function flushPartialLeadSave(form: PartialFormName, fields: PartialLeadFields, timer: { current: number | null }): void {
	if (typeof window === "undefined") return;
	if (timer.current) window.clearTimeout(timer.current);
	timer.current = null;
	void savePartialLead(form, fields);
}

export async function markPartialLeadSubmitted(form: PartialFormName, fields: PartialLeadFields, leadId?: string | null): Promise<void> {
	if (typeof window === "undefined") return;
	try {
		await fetch(buildApiUrl("/api/partial-lead"), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ ...buildPartialLeadBody(form, fields, true), lead_id: leadId || null }),
			keepalive: true,
		});
	} catch {
		// Submit already succeeded; marking the draft is best-effort.
	}
}
