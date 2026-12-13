export const TCPA_DISCLOSURE_VERSION = "2026-12-12";

export const TCPA_DISCLOSURE =
  "I agree HomeFront Realty Group / Kienan Wubs may contact me by call or text, including automated means, at the number provided. Consent isn't a condition of any purchase. Msg/data rates may apply. Reply STOP to opt out.";

export const BROKER_DISCLOSURE =
  "Kienan Wubs · DRE #02044387 · Brokered by Stemmerman Realty Group · Equal Housing Opportunity";

export const CONNECT_LINE = "We'll connect you with a trusted agent where you're headed.";

export const CALIFORNIA_LINE =
  "Kienan Wubs is licensed in California and does not represent clients outside California.";

export const MORTGAGE_LATER_LINE = "Coming in 2027: mortgage services.";

/** Public and store builds. Not a loan application. */
export const FINANCING_EARLY_LIST =
  "Mortgage services, coming in 2027. Get on the early list and we'll reach out when we launch.";

/** Demo builds only, while mortgage services are still off. */
export const FINANCING_TALK_LINE = "Talk to Kienan about financing";

export const VA_LINE = "VA loans may allow no down payment for eligible buyers.";

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];

export function readAttribution(params: { get(name: string): string | null }): Partial<Record<AttributionKey, string>> {
  const out: Partial<Record<AttributionKey, string>> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (!value) continue;
    const trimmed = value.trim().slice(0, 200);
    if (trimmed) out[key] = trimmed;
  }
  return out;
}

export function partnerCodeCookie(code: string, secure: boolean): string {
  const parts = [
    `hf_partner_code=${encodeURIComponent(code)}`,
    "Path=/",
    "Max-Age=7776000",
    "SameSite=Lax",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey !== name) continue;
    try {
      return decodeURIComponent(rest.join("="));
    } catch {
      return rest.join("=");
    }
  }
  return null;
}
