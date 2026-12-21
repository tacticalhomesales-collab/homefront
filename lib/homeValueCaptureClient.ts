export const HOME_VALUE_CAPTURE_STORAGE_KEY = "hf_home_value_capture";

export type HomeValueCaptureState = {
	session: string;
	byAddress: Record<string, { leadId?: string; savedAt: number }>;
};

function parseCaptureSession(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const session = value.trim();
	return /^[A-Za-z0-9_-]{8,80}$/.test(session) ? session : null;
}

function parseHomeValueLeadId(value: unknown): string | null {
	if (typeof value === "number" && Number.isFinite(value)) return String(Math.trunc(value));
	if (typeof value !== "string") return null;
	const id = value.trim();
	if (!id || id.length > 80) return null;
	return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

function newCaptureSession(): string {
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

function storageOrNull(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.sessionStorage;
	} catch {
		return null;
	}
}

export function readHomeValueCaptureState(): HomeValueCaptureState {
	const storage = storageOrNull();
	const parsed = parseCaptureState(storage?.getItem(HOME_VALUE_CAPTURE_STORAGE_KEY) ?? null);
	if (parsed) return parsed;
	return { session: newCaptureSession(), byAddress: {} };
}

export function writeHomeValueCaptureState(state: HomeValueCaptureState): void {
	const storage = storageOrNull();
	if (!storage) return;
	try {
		storage.setItem(HOME_VALUE_CAPTURE_STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Private mode can block storage; the next request still sends the in-memory session.
	}
}

export function rememberHomeValueSession(): string {
	const state = readHomeValueCaptureState();
	writeHomeValueCaptureState(state);
	return state.session;
}

export function rememberHomeValueCapture(address: string, leadId?: string | null): HomeValueCaptureState {
	const state = readHomeValueCaptureState();
	const key = clientAddressKey(address);
	if (key) {
		state.byAddress[key] = {
			leadId: parseHomeValueLeadId(leadId) || state.byAddress[key]?.leadId,
			savedAt: Date.now(),
		};
	}
	writeHomeValueCaptureState(state);
	return state;
}

export function readHomeValueLeadId(address: string): string | null {
	const state = readHomeValueCaptureState();
	const entry = state.byAddress[clientAddressKey(address)];
	return parseHomeValueLeadId(entry?.leadId) || null;
}

export function homeValueCaptureAlreadySaved(address: string): boolean {
	const state = parseCaptureState(storageOrNull()?.getItem(HOME_VALUE_CAPTURE_STORAGE_KEY) ?? null);
	if (!state) return false;
	return Boolean(state.byAddress[clientAddressKey(address)]);
}
