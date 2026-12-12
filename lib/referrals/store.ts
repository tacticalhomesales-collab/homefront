import { supabaseAdmin } from "@/lib/supabaseServer";
import { buildContactHash, clickIdFor } from "@/lib/referrals/fingerprint";
import {
  normalizeChannel,
  normalizeEventType,
  normalizeProductType,
  normalizeRefCode,
  normalizeVisitorKey,
  parseInstallReferrer,
  pickDeferredMatch,
  sanitizeLandingPath,
  type ProductType,
  type ReferralChannel,
  type ReferralEventType,
} from "@/lib/referrals/model";

type PartnerRow = {
  id: string;
  ref_code: string;
  display_name: string;
  business_name: string | null;
  role: string;
  status: string;
};

const MATCH_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

async function findActivePartner(refCode: string): Promise<PartnerRow | null> {
  const { data, error } = await supabaseAdmin
    .from("partners")
    .select("id, ref_code, display_name, business_name, role, status")
    .eq("ref_code", refCode)
    .eq("status", "active")
    .maybeSingle();
  if (error || !data) return null;
  return data as PartnerRow;
}

async function findReferrer(refCode: string): Promise<{ ref_code: string; name: string; kind: string } | null> {
  const { data, error } = await supabaseAdmin
    .from("Referrers")
    .select("ref_code, name, kind")
    .eq("ref_code", refCode)
    .maybeSingle();
  if (error || !data) return null;
  return data;
}

async function codeExists(refCode: string): Promise<{ partner: PartnerRow | null; name: string | null }> {
  const partner = await findActivePartner(refCode);
  if (partner) return { partner, name: partner.display_name };
  const referrer = await findReferrer(refCode);
  if (referrer) return { partner: null, name: referrer.name };
  return { partner: null, name: null };
}

export async function recordReferralEvent(input: {
  refCode: string;
  eventType: ReferralEventType;
  productType: ProductType;
  channel: ReferralChannel;
  visitorKey: string | null;
  landingPath?: string | null;
  fingerprint?: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const known = await codeExists(input.refCode);
  if (!known.partner && !known.name) return { ok: false, error: "Unknown partner code" };

  const { error } = await supabaseAdmin.from("referral_attributions").insert({
    partner_id: known.partner?.id ?? null,
    ref_code: input.refCode,
    event_type: input.eventType,
    product_type: input.productType,
    channel: input.channel,
    visitor_key: input.visitorKey,
    landing_path: input.landingPath ?? null,
    metadata: {},
  });
  if (error && error.code !== "23505") return { ok: false, error: error.message };

  if (input.eventType === "click" && input.fingerprint && input.visitorKey) {
    const expires = new Date(Date.now() + MATCH_WINDOW_MS).toISOString();
    await supabaseAdmin.from("referral_match_tokens").upsert(
      {
        ref_code: input.refCode,
        product_type: input.productType,
        fingerprint: input.fingerprint,
        click_id: clickIdFor(input.visitorKey, input.refCode),
        consumed_at: null,
        expires_at: expires,
      },
      { onConflict: "click_id" }
    );
  }

  return { ok: true };
}

export async function touchReferral(input: {
  refCode: string | null;
  visitorKey: string | null;
  productType: string | null;
  channel: string | null;
  landingPath: string | null;
  fingerprint: string | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const refCode = normalizeRefCode(input.refCode);
  const visitorKey = normalizeVisitorKey(input.visitorKey);
  if (!refCode) return { ok: false, error: "Invalid partner code" };
  if (!visitorKey) return { ok: false, error: "Missing visitor" };
  return recordReferralEvent({
    refCode,
    visitorKey,
    eventType: "click",
    productType: normalizeProductType(input.productType),
    channel: normalizeChannel(input.channel, "web"),
    landingPath: sanitizeLandingPath(input.landingPath),
    fingerprint: input.fingerprint,
  });
}

export async function claimReferral(input: {
  refCode: string | null;
  installReferrer: string | null;
  visitorKey: string | null;
  productType: string | null;
  channel: string | null;
  eventType: string | null;
  fingerprint: string | null;
  platform: string | null;
}): Promise<
  | { ok: true; refCode: string | null; productType: ProductType; partnerName: string | null }
  | { ok: false; error: string }
> {
  const parsed = parseInstallReferrer(input.installReferrer);
  const explicit = normalizeRefCode(input.refCode) || parsed.refCode;
  const visitorKey = normalizeVisitorKey(input.visitorKey);
  let refCode = explicit;
  let productType = input.productType ? normalizeProductType(input.productType) : parsed.productType;
  let channel = normalizeChannel(
    input.channel,
    explicit ? (input.installReferrer ? "install_referrer" : "manual_code") : "deferred_fingerprint"
  );
  let consumedId: number | null = null;

  if (!refCode && input.fingerprint) {
    const nowIso = new Date().toISOString();
    const { data } = await supabaseAdmin
      .from("referral_match_tokens")
      .select("id, ref_code, product_type, created_at, expires_at, consumed_at")
      .eq("fingerprint", input.fingerprint)
      .is("consumed_at", null)
      .gt("expires_at", nowIso)
      .order("created_at", { ascending: false })
      .limit(5);
    const match = pickDeferredMatch(data || [], new Date());
    if (match) {
      refCode = normalizeRefCode(match.ref_code);
      productType = normalizeProductType(match.product_type);
      channel = "deferred_fingerprint";
      consumedId = match.id;
    }
  }

  if (!refCode) {
    return { ok: true, refCode: null, productType: "real_estate", partnerName: null };
  }

  const known = await codeExists(refCode);
  if (!known.partner && !known.name) return { ok: false, error: "Unknown partner code" };

  const eventType = normalizeEventType(input.eventType, input.platform ? "install" : "open");
  const recorded = await recordReferralEvent({
    refCode,
    visitorKey,
    eventType: eventType === "click" || eventType === "signup" ? "install" : eventType,
    productType,
    channel,
    landingPath: null,
    fingerprint: null,
  });
  if (!recorded.ok) return recorded;

  if (consumedId) {
    await supabaseAdmin
      .from("referral_match_tokens")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", consumedId);
  }

  return { ok: true, refCode, productType, partnerName: known.name };
}

export async function resolveReferralCode(raw: string | null): Promise<
  | {
      ok: true;
      valid: boolean;
      refCode?: string;
      displayName?: string | null;
      businessName?: string | null;
      role?: string | null;
    }
  | { ok: false; error: string }
> {
  const refCode = normalizeRefCode(raw);
  if (!refCode) return { ok: true, valid: false };
  const partner = await findActivePartner(refCode);
  if (partner) {
    return {
      ok: true,
      valid: true,
      refCode,
      displayName: partner.display_name,
      businessName: partner.business_name,
      role: partner.role,
    };
  }
  const referrer = await findReferrer(refCode);
  if (!referrer) return { ok: true, valid: false };
  return { ok: true, valid: true, refCode, displayName: referrer.name, businessName: null, role: referrer.kind };
}

export async function attachReferralLead(input: {
  refCode: string | null;
  leadId?: string | null;
  displayName: string;
  phone?: string | null;
  email?: string | null;
  productType?: ProductType;
  visitorKey?: string | null;
}): Promise<{ ok: true; linked: boolean } | { ok: false; error: string }> {
  try {
    const refCode = normalizeRefCode(input.refCode);
    if (!refCode) return { ok: true, linked: false };
    const known = await codeExists(refCode);
    if (!known.partner && !known.name) return { ok: true, linked: false };

    const productType = input.productType || "real_estate";
    const partnerId = known.partner?.id ?? null;
    const contactHash = buildContactHash(input.phone, input.email);
    const displayName = input.displayName.trim().slice(0, 120) || "New signup";

    let existingId: number | null = null;
    if (partnerId && contactHash) {
      const { data: existing } = await supabaseAdmin
        .from("referral_leads")
        .select("id")
        .eq("partner_id", partnerId)
        .eq("contact_hash", contactHash)
        .eq("product_type", productType)
        .maybeSingle();
      existingId = existing?.id ?? null;
    }

    if (existingId && input.leadId) {
      await supabaseAdmin.from("referral_leads").update({ lead_id: input.leadId }).eq("id", existingId);
      return { ok: true, linked: true };
    }
    if (existingId) return { ok: true, linked: true };

    const { data: created, error } = await supabaseAdmin
      .from("referral_leads")
      .insert({
        partner_id: partnerId,
        ref_code: refCode,
        product_type: productType,
        lead_id: input.leadId || null,
        display_name: displayName,
        status: "signed_up",
        contact_hash: contactHash,
      })
      .select("id")
      .maybeSingle();
    if (error || !created) return { ok: false, error: error?.message || "Could not save the partner code" };

    await supabaseAdmin.from("referral_opportunities").insert({
      referral_lead_id: created.id,
      product_type: productType,
      status: "new",
    });
    await supabaseAdmin.from("referral_attributions").insert({
      partner_id: partnerId,
      ref_code: refCode,
      event_type: "signup",
      product_type: productType,
      channel: "web",
      visitor_key: normalizeVisitorKey(input.visitorKey),
      metadata: {},
    });
    return { ok: true, linked: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the partner code";
    return { ok: false, error: message };
  }
}

export async function partnerDashboard(userId: string) {
  const { data: partner, error } = await supabaseAdmin
    .from("partners")
    .select("id, ref_code, display_name, business_name, role, email, phone, photo_path, status")
    .eq("id", userId)
    .maybeSingle();
  if (error) return { ok: false as const, status: 500, error: "Could not load your profile." };
  if (!partner) return { ok: false as const, status: 404, error: "Partner profile not found." };

  const [clicks, installs, opens, signups, leads] = await Promise.all([
    supabaseAdmin
      .from("referral_attributions")
      .select("id", { count: "exact", head: true })
      .eq("partner_id", userId)
      .eq("event_type", "click"),
    supabaseAdmin
      .from("referral_attributions")
      .select("id", { count: "exact", head: true })
      .eq("partner_id", userId)
      .eq("event_type", "install"),
    supabaseAdmin
      .from("referral_attributions")
      .select("id", { count: "exact", head: true })
      .eq("partner_id", userId)
      .eq("event_type", "open"),
    supabaseAdmin
      .from("referral_leads")
      .select("id", { count: "exact", head: true })
      .eq("partner_id", userId),
    supabaseAdmin
      .from("referral_leads")
      .select("id, display_name, status, product_type, created_at")
      .eq("partner_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return {
    ok: true as const,
    partner,
    stats: {
      clicks: clicks.count || 0,
      installs: installs.count || 0,
      opens: opens.count || 0,
      signups: signups.count || 0,
    },
    leads: leads.data || [],
  };
}
