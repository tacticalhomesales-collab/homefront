import { createRateLimiter, type RateLimiter } from "@/lib/chatRateLimit";
import { fetchPropertyRadarSuggestions, type AddressSuggestion } from "@/lib/homeValue";

export const ADDRESS_SUGGEST_MIN = 4;
export const ADDRESS_SUGGEST_MAX = 200;
export const ADDRESS_SUGGEST_LIMITS = {
	ipBurst: { limit: 40, windowMs: 10 * 60 * 1000 },
	globalHour: { limit: 240, windowMs: 60 * 60 * 1000 },
} as const;

const sharedSuggestLimiter = createRateLimiter();

export function parseAddressSuggestQuery(raw: unknown): { ok: true; query: string } | { ok: false; error: "missing_query" | "too_short" | "over_length" } {
	if (typeof raw !== "string") return { ok: false, error: "missing_query" };
	const query = raw.trim().replace(/\s+/g, " ");
	if (!query) return { ok: false, error: "missing_query" };
	if (query.length < ADDRESS_SUGGEST_MIN) return { ok: false, error: "too_short" };
	if (query.length > ADDRESS_SUGGEST_MAX) return { ok: false, error: "over_length" };
	return { ok: true, query };
}

export function allowAddressSuggest(ip: string, now = Date.now(), limiter: RateLimiter = sharedSuggestLimiter): boolean {
	const key = ip.trim() || "unknown";
	if (!limiter.allow(`suggest:${key}`, ADDRESS_SUGGEST_LIMITS.ipBurst.limit, ADDRESS_SUGGEST_LIMITS.ipBurst.windowMs, now)) return false;
	if (!limiter.allow("suggest:global", ADDRESS_SUGGEST_LIMITS.globalHour.limit, ADDRESS_SUGGEST_LIMITS.globalHour.windowMs, now)) return false;
	return true;
}

export async function resolveAddressSuggestions(
	query: string,
	apiKey: string | undefined,
	fetchImpl: typeof fetch = fetch,
): Promise<AddressSuggestion[]> {
	if (!apiKey?.trim()) return [];
	return fetchPropertyRadarSuggestions(query, apiKey.trim(), fetchImpl);
}
