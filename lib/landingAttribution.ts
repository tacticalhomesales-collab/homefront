import { validLeadCode } from "@/lib/leadCode";

export const LANDING_ATTR_KEY = "hf_landing_attr";

const KEYS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type LandingAttribution = Partial<Record<(typeof KEYS)[number], string>> & { lid?: string };

const STORED_KEYS = [...KEYS, "lid"] as const;

export function landingAttributionFromSearch(search: string): LandingAttribution {
	const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	const attribution: LandingAttribution = {};
	for (const key of KEYS) {
		const value = query.get(key)?.trim();
		if (value) attribution[key] = value.slice(0, 200);
	}
	const lid = validLeadCode(query.get("lid"));
	if (lid) attribution.lid = lid;
	return attribution;
}

/** First campaign values win. Later pages can fill a key that is still empty, including lid. */
export function rememberLandingAttribution(href: string, storage: Storage | null = landingStorage()): void {
	if (!storage) return;
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return;
	}
	const fresh = landingAttributionFromSearch(url.search);
	if (!hasLandingValue(fresh)) return;
	const existing = readLandingAttribution(storage);
	if (!existing) {
		writeLandingAttribution(storage, JSON.stringify(fresh));
		return;
	}
	const next: LandingAttribution = { ...existing };
	let changed = false;
	for (const key of STORED_KEYS) {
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
		const lid = validLeadCode(parsed.lid);
		if (lid) attribution.lid = lid;
		return hasLandingValue(attribution) ? attribution : null;
	} catch {
		return null;
	}
}

/** Fill click ids the current URL lost after the first landing view. A live value always wins. */
export function mergeLandingAttribution<T extends object>(row: T, stored: LandingAttribution | null): T {
	if (!stored) return row;
	const next = { ...row } as T & LandingAttribution;
	for (const key of KEYS) {
		const current = next[key];
		if ((current == null || current === "") && stored[key]) next[key] = stored[key];
	}
	return next;
}

function hasLandingValue(value: LandingAttribution): boolean {
	return STORED_KEYS.some((key) => Boolean(value[key]));
}

function landingStorage(): Storage | null {
	try {
		return typeof sessionStorage === "undefined" ? null : sessionStorage;
	} catch {
		return null;
	}
}
