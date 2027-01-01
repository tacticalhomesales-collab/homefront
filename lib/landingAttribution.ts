export const LANDING_ATTR_KEY = "hf_landing_attr";
export const LANDING_ATTR_MAX_AGE = 90 * 24 * 60 * 60;

const KEYS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type LandingAttribution = Partial<Record<(typeof KEYS)[number], string>>;

type StoredLandingAttribution = LandingAttribution & { saved_at?: number };

export function landingAttributionFromSearch(search: string): LandingAttribution {
	const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	const attribution: LandingAttribution = {};
	for (const key of KEYS) {
		const value = query.get(key)?.trim();
		if (value) attribution[key] = value.slice(0, 200);
	}
	if (attribution.utm_term) attribution.utm_term = attribution.utm_term.trim();
	if (!attribution.utm_term) delete attribution.utm_term;
	return attribution;
}

export function hasLandingSignal(attribution: LandingAttribution): boolean {
	return Boolean(attribution.gclid || attribution.gbraid || attribution.wbraid || attribution.utm_source);
}

export function landingAttributionCookie(value: string, secure: boolean, now = Date.now()): string {
	const parts = [
		`${LANDING_ATTR_KEY}=${encodeURIComponent(value)}`,
		"Path=/",
		`Max-Age=${LANDING_ATTR_MAX_AGE}`,
		"SameSite=Lax",
	];
	if (secure) parts.push("Secure");
	void now;
	return parts.join("; ");
}

function parseStored(raw: string | null | undefined, now = Date.now()): StoredLandingAttribution | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		const savedAt = typeof parsed.saved_at === "number" ? parsed.saved_at : null;
		if (savedAt != null && now - savedAt > LANDING_ATTR_MAX_AGE * 1000) return null;
		const attribution: StoredLandingAttribution = {};
		for (const key of KEYS) {
			const value = parsed[key];
			if (typeof value === "string" && value.trim()) attribution[key] = value.trim().slice(0, 200);
		}
		if (savedAt != null) attribution.saved_at = savedAt;
		return attribution;
	} catch {
		return null;
	}
}

function publicAttribution(stored: StoredLandingAttribution | null): LandingAttribution | null {
	if (!stored) return null;
	const attribution: LandingAttribution = {};
	for (const key of KEYS) {
		if (stored[key]) attribution[key] = stored[key];
	}
	return Object.keys(attribution).length ? attribution : null;
}

function serializeAttribution(attribution: LandingAttribution, now = Date.now()): string {
	return JSON.stringify({ ...attribution, saved_at: now });
}

export function rememberLandingAttribution(href: string, storage: Storage | null = landingStorage()): void {
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return;
	}
	const fresh = landingAttributionFromSearch(url.search);
	if (!hasLandingSignal(fresh)) return;
	const existing = storage ? publicAttribution(parseStored(storage.getItem(LANDING_ATTR_KEY))) : readLandingAttribution();
	const next: LandingAttribution = { ...(existing || {}) };
	let changed = !existing;
	for (const key of KEYS) {
		if (!next[key] && fresh[key]) {
			next[key] = fresh[key];
			changed = true;
		}
	}
	if (!changed && existing) return;
	const payload = serializeAttribution(next);
	if (storage) {
		writeLandingAttribution(storage, payload);
		if (storage === landingStorage()) persistDurableLandingAttribution(payload);
		return;
	}
	persistDurableLandingAttribution(payload);
}

function writeLandingAttribution(storage: Storage, value: string) {
	try {
		storage.setItem(LANDING_ATTR_KEY, value);
	} catch {
		// A full session store must not block the visit log.
	}
}

function persistDurableLandingAttribution(value: string) {
	try {
		if (typeof localStorage !== "undefined") localStorage.setItem(LANDING_ATTR_KEY, value);
	} catch {
		// Private mode can block localStorage.
	}
	try {
		if (typeof document !== "undefined") {
			const secure = typeof location !== "undefined" && location.protocol === "https:";
			document.cookie = landingAttributionCookie(value, secure);
		}
	} catch {
		// Cookie writes must not block the visit.
	}
}

function readCookieAttribution(): LandingAttribution | null {
	try {
		if (typeof document === "undefined" || !document.cookie) return null;
		const parts = document.cookie.split(";");
		for (const part of parts) {
			const trimmed = part.trim();
			if (!trimmed.startsWith(`${LANDING_ATTR_KEY}=`)) continue;
			const raw = decodeURIComponent(trimmed.slice(LANDING_ATTR_KEY.length + 1));
			return publicAttribution(parseStored(raw));
		}
	} catch {
		return null;
	}
	return null;
}

export function readLandingAttribution(storage: Storage | null = landingStorage()): LandingAttribution | null {
	if (storage) {
		try {
			const fromStorage = publicAttribution(parseStored(storage.getItem(LANDING_ATTR_KEY)));
			if (fromStorage) return fromStorage;
		} catch {
			// Fall through to durable stores when the session store is empty or blocked.
		}
		if (storage !== landingStorage()) return null;
	}
	try {
		if (typeof localStorage !== "undefined") {
			const fromLocal = publicAttribution(parseStored(localStorage.getItem(LANDING_ATTR_KEY)));
			if (fromLocal) return fromLocal;
		}
	} catch {
		// Fall through to the cookie.
	}
	return readCookieAttribution();
}

/** Fill click ids the current URL lost after the first landing view. A live click id always wins. */
export function mergeLandingAttribution<T extends object>(row: T, stored: LandingAttribution | null): T {
	if (!stored) return row;
	const next = { ...row } as T & LandingAttribution;
	for (const key of KEYS) {
		const current = next[key];
		if ((current == null || current === "") && stored[key]) next[key] = stored[key];
	}
	return next;
}

function landingStorage(): Storage | null {
	try {
		return typeof sessionStorage === "undefined" ? null : sessionStorage;
	} catch {
		return null;
	}
}
