export const LANDING_ATTR_KEY = "hf_landing_attr";

const KEYS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type LandingAttribution = Partial<Record<(typeof KEYS)[number], string>>;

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

export function rememberLandingAttribution(href: string, storage: Storage | null = landingStorage()): void {
	if (!storage) return;
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return;
	}
	const fresh = landingAttributionFromSearch(url.search);
	if (!hasLandingSignal(fresh)) return;
	const existing = readLandingAttribution(storage);
	if (!existing) {
		writeLandingAttribution(storage, JSON.stringify(fresh));
		return;
	}
	const next = { ...existing };
	let changed = false;
	for (const key of KEYS) {
		if (!next[key] && fresh[key]) {
			next[key] = fresh[key];
			changed = true;
		}
	}
	if (changed) writeLandingAttribution(storage, JSON.stringify(next));
}

function writeLandingAttribution(storage: Storage, value: string) {
	try {
		storage.setItem(LANDING_ATTR_KEY, value);
	} catch {
		// A full session store must not block the visit log.
	}
}

export function readLandingAttribution(storage: Storage | null = landingStorage()): LandingAttribution | null {
	if (!storage) return null;
	try {
		const raw = storage.getItem(LANDING_ATTR_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		const attribution: LandingAttribution = {};
		for (const key of KEYS) {
			const value = parsed[key];
			if (typeof value === "string" && value.trim()) attribution[key] = value.trim().slice(0, 200);
		}
		return attribution;
	} catch {
		return null;
	}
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
