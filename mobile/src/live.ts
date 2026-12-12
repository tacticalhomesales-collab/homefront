import { type PartnerRole } from "../../lib/referrals/model";

const TOKEN_KEY = "hf_access_token";

export type LiveView = {
  partner: {
    id: string;
    displayName: string;
    businessName: string | null;
    role: PartnerRole;
    email: string;
    phone: string;
    refCode: string;
    referredBy: string | null;
    photoDataUrl: string | null;
  };
  referrer: { displayName: string } | null;
  stats: { clicks: number; installs: number; signups: number };
  leads: { id: string; displayName: string; status: string; createdAt: string }[];
};

function apiBase() {
  return (import.meta.env.VITE_API_BASE_URL || "https://www.thehomefront.ai").replace(/\/$/, "");
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export function storedAccessToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearAccessToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing else holds the token.
  }
}

export async function loadLiveAccount(token: string): Promise<{ ok: true; view: LiveView } | { ok: false; error: string }> {
  const response = await fetch(`${apiBase()}/api/partners/dashboard`, { headers: authHeaders(token) });
  const body = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
    partner?: {
      id: string;
      display_name: string;
      business_name: string | null;
      role: string;
      email: string | null;
      phone: string | null;
      ref_code: string;
    };
    stats?: LiveView["stats"];
    leads?: { id: number | string; display_name: string; status: string; created_at: string }[];
  } | null;
  if (!response.ok || !body?.ok || !body.partner || !body.stats) {
    return { ok: false, error: body?.error || "Sign in required." };
  }
  const role = (["agent", "referral_partner", "military_spouse", "veteran", "other"] as const).includes(
    body.partner.role as PartnerRole
  )
    ? (body.partner.role as PartnerRole)
    : "other";
  return {
    ok: true,
    view: {
      partner: {
        id: body.partner.id,
        displayName: body.partner.display_name,
        businessName: body.partner.business_name,
        role,
        email: body.partner.email || "",
        phone: body.partner.phone || "",
        refCode: body.partner.ref_code,
        referredBy: null,
        photoDataUrl: null,
      },
      referrer: null,
      stats: body.stats,
      leads: (body.leads || []).map((lead) => ({
        id: String(lead.id),
        displayName: lead.display_name,
        status: lead.status,
        createdAt: lead.created_at,
      })),
    },
  };
}

export async function registerLivePartner(input: {
  displayName: string;
  businessName: string;
  role: PartnerRole;
  email: string;
  phone: string;
  password: string;
  referredByCode: string | null;
}): Promise<{ ok: true; view: LiveView } | { ok: false; error: string }> {
  const response = await fetch(`${apiBase()}/api/partners/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      displayName: input.displayName,
      businessName: input.businessName,
      role: input.role,
      email: input.email,
      phone: input.phone,
      password: input.password,
      referredByCode: input.referredByCode,
      tcpa_checked: true,
      page_url: window.location.href,
      company_website: "",
    }),
  });
  const created = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; email?: string } | null;
  if (!response.ok || !created?.ok) return { ok: false, error: created?.error || "Could not create the account." };

  const configResponse = await fetch(`${apiBase()}/api/mobile/config`);
  const config = (await configResponse.json().catch(() => null)) as {
    ok?: boolean;
    supabaseUrl?: string;
    anonKey?: string;
  } | null;
  if (!configResponse.ok || !config?.ok || !config.supabaseUrl || !config.anonKey) {
    return { ok: false, error: "The account was created, but sign-in is not configured on the site yet." };
  }
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(config.supabaseUrl, config.anonKey, { auth: { persistSession: true } });
  const signedIn = await supabase.auth.signInWithPassword({ email: input.email, password: input.password });
  const token = signedIn.data.session?.access_token;
  if (signedIn.error || !token) return { ok: false, error: "The account was created, but sign-in failed." };
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    return { ok: false, error: "Sign-in could not be saved on this device." };
  }
  return loadLiveAccount(token);
}

export async function deleteLiveAccount(token: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const response = await fetch(`${apiBase()}/api/partners/account`, {
    method: "DELETE",
    headers: authHeaders(token),
    body: JSON.stringify({ confirm: "DELETE" }),
  });
  const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!response.ok || !body?.ok) return { ok: false, error: body?.error || "Could not delete the account." };
  clearAccessToken();
  return { ok: true };
}

export async function submitLiveLead(input: {
  name: string;
  phone: string;
  partnerCode: string | null;
  kind: string;
  note?: string;
  email?: string | null;
  shareCode?: string | null;
  agentCode?: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const response = await fetch(`${apiBase()}/api/lead`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lead_name: input.name,
      lead_phone: input.phone.replace(/\D+/g, ""),
      lead_email: input.email?.trim().toLowerCase() || null,
      ref_code: input.partnerCode,
      tcpa_checked: true,
      page_url: window.location.href,
      company_website: "",
      journey: {
        source: "contact",
        request: input.kind,
        note: input.note || null,
        share_code: input.shareCode || null,
        agent_code: input.agentCode || null,
        intent: input.kind === "incentives" || input.kind === "hero_savings" ? input.kind : null,
      },
    }),
  });
  const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!response.ok || body?.ok !== true) return { ok: false, error: body?.error || "Could not send the request." };
  return { ok: true };
}

export async function lookupLiveCode(code: string): Promise<{ displayName: string; businessName: string | null; refCode: string } | null> {
  const response = await fetch(`${apiBase()}/api/referrals/resolve?code=${encodeURIComponent(code)}`);
  const body = (await response.json().catch(() => null)) as {
    valid?: boolean;
    refCode?: string;
    displayName?: string | null;
    businessName?: string | null;
  } | null;
  if (!body?.valid || !body.refCode || !body.displayName) return null;
  return { displayName: body.displayName, businessName: body.businessName || null, refCode: body.refCode };
}
