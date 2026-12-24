import { LEAD_ATTRIBUTION_KEYS } from "@/lib/leadAttribution";
import { homeValueAddressKey, type HomeValueCaptureTrigger } from "@/lib/homeValue";

export function parseCaptureSession(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const session = value.trim();
	return /^[A-Za-z0-9_-]{8,80}$/.test(session) ? session : null;
}

export function parseHomeValueLeadId(value: unknown): string | null {
	if (typeof value === "number" && Number.isFinite(value)) return String(Math.trunc(value));
	if (typeof value !== "string") return null;
	const id = value.trim();
	if (!id || id.length > 80) return null;
	return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

export const HOME_VALUE_CAPTURE_STORAGE_KEY = "hf_home_value_capture";

export type HomeValueLeadRecord = {
	id?: string | number | null;
	NAME?: unknown;
	lead_phone?: unknown;
	lead_email?: unknown;
	journey?: unknown;
	status?: unknown;
};

export type HomeValueCaptureState = {
	session: string;
	byAddress: Record<string, { leadId?: string; savedAt: number }>;
};

export function newCaptureSession(): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return `hv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function clientAddressKey(address: string): string {
	return address.trim().replace(/\s+/g, " ").toLowerCase();
}

export function parseCaptureState(raw: string | null | undefined): HomeValueCaptureState | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as Partial<HomeValueCaptureState>;
		const session = parseCaptureSession(parsed?.session);
		if (!session) return null;
		const byAddress: HomeValueCaptureState["byAddress"] = {};
		if (parsed.byAddress && typeof parsed.byAddress === "object") {
			for (const [key, value] of Object.entries(parsed.byAddress)) {
				if (!key || !value || typeof value !== "object") continue;
				const leadId = parseHomeValueLeadId((value as { leadId?: unknown }).leadId) || undefined;
				const savedAt = typeof (value as { savedAt?: unknown }).savedAt === "number" ? (value as { savedAt: number }).savedAt : Date.now();
				byAddress[key] = { leadId, savedAt };
			}
		}
		return { session, byAddress };
	} catch {
		return null;
	}
}

export function journeyRecord(value: unknown): Record<string, unknown> | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	return value as Record<string, unknown>;
}

export function isAddressOnlyHomeValueLead(row: HomeValueLeadRecord | null | undefined): boolean {
	if (!row) return false;
	const journey = journeyRecord(row.journey);
	if (!journey || journey.source !== "home_value") return false;
	const phone = typeof row.lead_phone === "string" ? row.lead_phone.trim() : "";
	const email = typeof row.lead_email === "string" ? row.lead_email.trim() : "";
	return !phone && !email;
}

export function storedAddressKey(journey: Record<string, unknown> | null): string {
	if (!journey) return "";
	if (typeof journey.normalized_address === "string" && journey.normalized_address.trim()) {
		return journey.normalized_address.trim().toLowerCase();
	}
	if (typeof journey.property_address === "string" && journey.property_address.trim()) {
		return homeValueAddressKey(journey.property_address);
	}
	return "";
}

export function homeValueLeadMatchesCapture(
	row: HomeValueLeadRecord | null | undefined,
	input: { session?: string | null; address: string; leadId?: string | null },
): boolean {
	if (!isAddressOnlyHomeValueLead(row) || !row) return false;
	const session = parseCaptureSession(input.session);
	if (!session) return false;
	const journey = journeyRecord(row.journey);
	if (!journey || journey.capture_session !== session) return false;
	if (storedAddressKey(journey) !== homeValueAddressKey(input.address)) return false;
	const leadId = parseHomeValueLeadId(input.leadId);
	if (leadId && row.id != null && String(row.id) !== leadId) return false;
	return true;
}

export function canEnrichHomeValueLead(
	row: HomeValueLeadRecord | null | undefined,
	input: { session?: string | null; address: string; leadId?: string | null },
): boolean {
	return homeValueLeadMatchesCapture(row, input);
}

export function planHomeValueCapture(input: {
	write: boolean;
	hfTest: boolean;
	existing: HomeValueLeadRecord | null;
	savedOk: boolean;
}): { insert: boolean; alert: boolean; duplicate: boolean } {
	if (!input.write) return { insert: false, alert: false, duplicate: Boolean(input.existing) };
	if (input.existing) return { insert: false, alert: false, duplicate: true };
	return { insert: true, alert: input.savedOk && !input.hfTest, duplicate: false };
}

export function mergeHomeValueStepTwoJourney(
	existingJourney: Record<string, unknown> | null | undefined,
	stepTwoJourney: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
	const prior = existingJourney && typeof existingJourney === "object" ? { ...existingJourney } : {};
	const next = stepTwoJourney && typeof stepTwoJourney === "object" ? { ...stepTwoJourney } : {};
	const merged: Record<string, unknown> = { ...prior, ...next };
	for (const key of LEAD_ATTRIBUTION_KEYS) {
		if (!merged[key] && prior[key]) merged[key] = prior[key];
	}
	if (!merged.page_url && prior.page_url) merged.page_url = prior.page_url;
	if (!merged.page_path && prior.page_path) merged.page_path = prior.page_path;
	if (!merged.property_address && prior.property_address) merged.property_address = prior.property_address;
	if (!merged.capture_session && prior.capture_session) merged.capture_session = prior.capture_session;
	if (!merged.normalized_address && prior.normalized_address) merged.normalized_address = prior.normalized_address;
	if (prior.hf_test && !merged.hf_test) merged.hf_test = prior.hf_test;
	if (prior.estimate && !merged.estimate) merged.estimate = prior.estimate;
	merged.home_value_step1 = true;
	if (!merged.source) merged.source = "seller_consultation";
	return merged;
}

export function captureTriggerFrom(value: unknown): HomeValueCaptureTrigger {
	return value === "autocomplete" ? "autocomplete" : "lookup";
}
