import { createHash } from "crypto";

export function referralFingerprint(input: {
  ip: string | null | undefined;
  userAgent: string | null | undefined;
  salt: string | null | undefined;
}): string | null {
  const salt = input.salt?.trim();
  const ip = (input.ip || "").split(",")[0]?.trim();
  if (!salt || !ip) return null;
  const userAgent = (input.userAgent || "").slice(0, 180);
  return createHash("sha256").update(`${salt}|${ip}|${userAgent}`).digest("hex");
}

export function buildContactHash(phone: string | null | undefined, email: string | null | undefined): string | null {
  const normalizedEmail = (email || "").trim().toLowerCase();
  const normalizedPhone = (phone || "").replace(/\D+/g, "");
  const basis = normalizedEmail || normalizedPhone;
  if (!basis) return null;
  return createHash("sha256").update(basis).digest("hex");
}

export function clickIdFor(visitorKey: string, refCode: string): string {
  return createHash("sha256").update(`${visitorKey}|${refCode}`).digest("hex");
}
