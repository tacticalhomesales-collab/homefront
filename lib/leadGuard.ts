const hits = new Map<string, number[]>();

export function allowLeadAttempt(key: string, limit = 8, windowMs = 15 * 60 * 1000, now = Date.now()): boolean {
  const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function honeypotTripped(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
