import {
	LEAD_IDENTITY_STORAGE_KEY,
	ONE_TAP_DISMISS_STORAGE_KEY,
	parseCapturedLeadIdentity,
	type CapturedLeadIdentity,
} from "@/lib/googleOneTap";

function storageOrNull(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}

export function readCapturedLeadIdentity(): CapturedLeadIdentity | null {
	const storage = storageOrNull();
	if (!storage) return null;
	try {
		return parseCapturedLeadIdentity(storage.getItem(LEAD_IDENTITY_STORAGE_KEY));
	} catch {
		return null;
	}
}

export function rememberCapturedLead(input: {
	name?: string | null;
	email?: string | null;
	source: CapturedLeadIdentity["source"];
}): void {
	const storage = storageOrNull();
	if (!storage) return;
	const identity: CapturedLeadIdentity = {
		name: typeof input.name === "string" ? input.name.trim() : "",
		email: typeof input.email === "string" ? input.email.trim() : "",
		source: input.source,
		capturedAt: Date.now(),
	};
	try {
		storage.setItem(LEAD_IDENTITY_STORAGE_KEY, JSON.stringify(identity));
	} catch {
		// Private mode can block storage; skipping a later prompt is best-effort.
	}
}

export function rememberLeadFormSubmit(input?: { name?: string | null; email?: string | null }): void {
	rememberCapturedLead({
		name: input?.name,
		email: input?.email,
		source: "form",
	});
}

export function readOneTapDismissedAt(): number | null {
	const storage = storageOrNull();
	if (!storage) return null;
	try {
		const raw = storage.getItem(ONE_TAP_DISMISS_STORAGE_KEY);
		const value = raw ? Number(raw) : NaN;
		return Number.isFinite(value) && value > 0 ? value : null;
	} catch {
		return null;
	}
}

export function rememberOneTapDismissed(now = Date.now()): void {
	const storage = storageOrNull();
	if (!storage) return;
	try {
		storage.setItem(ONE_TAP_DISMISS_STORAGE_KEY, String(now));
	} catch {
		// Dismissal still hides the prompt for this page view.
	}
}
