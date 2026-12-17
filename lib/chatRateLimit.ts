export type RateLimiter = {
	allow(key: string, limit: number, windowMs: number, now: number): boolean;
};

export function createRateLimiter(): RateLimiter {
	const buckets = new Map<string, number[]>();
	return {
		allow(key, limit, windowMs, now) {
			const recent = (buckets.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
			if (recent.length >= limit) {
				buckets.set(key, recent);
				return false;
			}
			recent.push(now);
			buckets.set(key, recent);
			return true;
		},
	};
}

export const sharedChatLimiter = createRateLimiter();

export const CHAT_LIMITS = {
	start: { limit: 8, windowMs: 10 * 60 * 1000 },
	messageIp: { limit: 30, windowMs: 10 * 60 * 1000 },
	messageConversation: { limit: 20, windowMs: 5 * 60 * 1000 },
	read: { limit: 90, windowMs: 60 * 1000 },
	contact: { limit: 8, windowMs: 10 * 60 * 1000 },
	reply: { limit: 30, windowMs: 10 * 60 * 1000 },
} as const;
