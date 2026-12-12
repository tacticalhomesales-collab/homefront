export const ANDROID_PACKAGE_ID = "ai.thehomefront.app";
export const IOS_BUNDLE_ID = "ai.thehomefront.app";
export const PUBLIC_SITE_URL = "https://www.thehomefront.ai";

export const PRODUCT_TYPES = ["real_estate", "mortgage"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PARTNER_ROLES = ["agent", "referral_partner", "military_spouse", "veteran", "other"] as const;
export type PartnerRole = (typeof PARTNER_ROLES)[number];

export const REFERRAL_CHANNELS = [
  "web",
  "app_link",
  "universal_link",
  "install_referrer",
  "manual_code",
  "deferred_fingerprint",
] as const;
export type ReferralChannel = (typeof REFERRAL_CHANNELS)[number];

export const REFERRAL_EVENT_TYPES = ["click", "install", "open", "signup"] as const;
export type ReferralEventType = (typeof REFERRAL_EVENT_TYPES)[number];

const CODE_RE = /^[A-Z0-9][A-Z0-9-]{3,19}$/;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRefCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  if (!CODE_RE.test(code)) return null;
  return code;
}

export function generatePartnerCode(prefix = "HF"): string {
  let out = `${prefix}-`;
  for (let i = 0; i < 6; i += 1) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return out;
}

export function normalizeProductType(raw: string | null | undefined): ProductType {
  return raw === "mortgage" ? "mortgage" : "real_estate";
}

export function normalizePartnerRole(raw: string | null | undefined): PartnerRole | null {
  if (!raw) return null;
  return (PARTNER_ROLES as readonly string[]).includes(raw) ? (raw as PartnerRole) : null;
}

export function normalizeChannel(raw: string | null | undefined, fallback: ReferralChannel = "web"): ReferralChannel {
  if (raw && (REFERRAL_CHANNELS as readonly string[]).includes(raw)) return raw as ReferralChannel;
  return fallback;
}

export function normalizeEventType(raw: string | null | undefined, fallback: ReferralEventType = "click"): ReferralEventType {
  if (raw && (REFERRAL_EVENT_TYPES as readonly string[]).includes(raw)) return raw as ReferralEventType;
  return fallback;
}

export function normalizeVisitorKey(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const key = raw.trim();
  if (key.length < 8 || key.length > 80) return null;
  if (!/^[A-Za-z0-9._:-]+$/.test(key)) return null;
  return key;
}

export function sanitizeLandingPath(path: string | null | undefined): string | null {
  if (!path) return null;
  const trimmed = path.trim().slice(0, 200);
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("://")) return null;
  return trimmed;
}

export function buildPartnerShareUrl(refCode: string, productType: ProductType = "real_estate"): string {
  const url = new URL(`/p/${encodeURIComponent(refCode)}`, `${PUBLIC_SITE_URL}/`);
  if (productType !== "real_estate") url.searchParams.set("product", productType);
  return url.toString();
}

export function buildPlayStoreUrl(refCode: string, productType: ProductType = "real_estate"): string {
  const referrer = new URLSearchParams({ ref: refCode, product: productType });
  const url = new URL("https://play.google.com/store/apps/details");
  url.searchParams.set("id", ANDROID_PACKAGE_ID);
  url.searchParams.set("referrer", referrer.toString());
  return url.toString();
}

export function buildHomePlanUrl(refCode: string | null, productType: ProductType = "real_estate"): string {
  const url = new URL("/", `${PUBLIC_SITE_URL}/`);
  if (refCode) url.searchParams.set("ref", refCode);
  if (productType !== "real_estate") url.searchParams.set("product", productType);
  return url.toString();
}

export function parseInstallReferrer(referrer: string | null | undefined): {
  refCode: string | null;
  productType: ProductType;
} {
  if (!referrer) return { refCode: null, productType: "real_estate" };
  const attempts = [referrer];
  try {
    attempts.push(decodeURIComponent(referrer));
  } catch {
    // Keep the raw value when it is not encoded.
  }
  for (const value of attempts) {
    const params = new URLSearchParams(value);
    const refCode = normalizeRefCode(params.get("ref"));
    if (refCode) return { refCode, productType: normalizeProductType(params.get("product")) };
  }
  return { refCode: null, productType: "real_estate" };
}

export function refCodeFromUrl(url: string): { refCode: string | null; productType: ProductType } {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);
    if ((parts[0] === "p" || parts[0] === "r") && parts[1]) {
      return {
        refCode: normalizeRefCode(decodeURIComponent(parts[1])),
        productType: normalizeProductType(parsed.searchParams.get("product")),
      };
    }
    return {
      refCode: normalizeRefCode(parsed.searchParams.get("ref")),
      productType: normalizeProductType(parsed.searchParams.get("product")),
    };
  } catch {
    return { refCode: null, productType: "real_estate" };
  }
}

export function isOwnAvatarPath(userId: string, photoPath: string): boolean {
  return (
    photoPath === `${userId}/avatar.jpg` ||
    photoPath === `${userId}/avatar.png` ||
    photoPath === `${userId}/avatar.webp`
  );
}

export function pickDeferredMatch<T extends { created_at: string; expires_at: string; consumed_at: string | null }>(
  tokens: T[],
  now: Date
): T | null {
  const open = tokens
    .filter((token) => !token.consumed_at && new Date(token.expires_at).getTime() > now.getTime())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return open[0] ?? null;
}

export function avatarPublicUrl(supabaseUrl: string, photoPath: string | null | undefined): string | null {
  if (!photoPath) return null;
  const base = supabaseUrl.replace(/\/$/, "");
  return `${base}/storage/v1/object/public/partner-avatars/${photoPath}`;
}

export const ROLE_LABELS: Record<PartnerRole, string> = {
  agent: "Real estate agent",
  referral_partner: "Partner",
  military_spouse: "Military spouse",
  veteran: "Veteran",
  other: "Other",
};

export const LEAD_STATUS_LABELS: Record<string, string> = {
  signed_up: "Signed up",
  in_progress: "In progress",
  qualified: "Qualified",
  closed: "Closed",
  lost: "Closed lost",
};
