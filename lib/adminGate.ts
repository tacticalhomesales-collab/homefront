export const ADMIN_COOKIE = "hf_admin";

export function adminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim();
  return secret || null;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function adminCookieValue(secret: string): Promise<string> {
  return sha256Hex(secret);
}

export async function adminCookieMatches(secret: string, cookieValue: string | undefined): Promise<boolean> {
  if (!cookieValue || cookieValue.length !== 64) return false;
  const expected = await sha256Hex(await adminCookieValue(secret));
  const actual = await sha256Hex(cookieValue);
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) mismatch |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  return mismatch === 0;
}
