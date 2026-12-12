import { supabaseAdmin } from "@/lib/supabaseServer";
import { bearerToken } from "@/lib/referrals/http";
import { attachReferralLead } from "@/lib/referrals/store";
import {
  generatePartnerCode,
  isOwnAvatarPath,
  normalizePartnerRole,
  normalizeRefCode,
  type PartnerRole,
} from "@/lib/referrals/model";

export async function requireUser(req: Request) {
  const token = bearerToken(req);
  if (!token) return { ok: false as const, status: 401, error: "Sign in required." };
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return { ok: false as const, status: 401, error: "Sign in required." };
  return { ok: true as const, userId: data.user.id, email: data.user.email ?? null };
}

function cleanName(value: string): string {
  return value.trim().replace(/\s+/g, " ").slice(0, 120);
}

export async function registerPartner(input: {
  displayName: string;
  businessName?: string | null;
  role: string;
  email: string;
  phone: string;
  password: string;
  referredByCode?: string | null;
  visitorKey?: string | null;
  tcpa?: { acceptedAt: string; ip: string; pageUrl: string; version: string };
}) {
  const displayName = cleanName(input.displayName || "");
  const email = (input.email || "").trim().toLowerCase();
  const phone = (input.phone || "").replace(/\D+/g, "").slice(0, 15);
  const role = normalizePartnerRole(input.role);
  const businessName = input.businessName?.trim() ? cleanName(input.businessName).slice(0, 120) : null;
  if (displayName.length < 2) return { ok: false as const, status: 400, error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false as const, status: 400, error: "Enter a valid email." };
  if (phone.length < 10) return { ok: false as const, status: 400, error: "Enter a phone number." };
  if (!role) return { ok: false as const, status: 400, error: "Choose a role." };
  if (!input.password || input.password.length < 8) {
    return { ok: false as const, status: 400, error: "Use at least 8 characters for your password." };
  }

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    const message = createError?.message || "";
    if (/already|registered|exists/i.test(message)) {
      return { ok: false as const, status: 409, error: "An account with this email already exists." };
    }
    return { ok: false as const, status: 400, error: "Could not create the account." };
  }

  const userId = created.user.id;
  // A matching Referrers email is not proof of ownership. Always mint a new code
  // and insert a new row. Never update or reuse an existing code.
  let refCode: string | null = null;
  const referredBy = normalizeRefCode(input.referredByCode);

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generatePartnerCode();
    const { error } = await supabaseAdmin.from("partners").insert({
      id: userId,
      ref_code: candidate,
      display_name: displayName,
      business_name: businessName,
      role,
      email,
      phone,
      status: "active",
      tcpa_checked: true,
      tcpa_accepted_at: input.tcpa?.acceptedAt || new Date().toISOString(),
      tcpa_ip: input.tcpa?.ip || null,
      tcpa_page_url: input.tcpa?.pageUrl || null,
      tcpa_disclosure_version: input.tcpa?.version || null,
    });
    if (error?.code === "23505" && error.message?.includes("ref_code")) continue;
    if (error) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return { ok: false as const, status: 500, error: "Could not finish partner setup." };
    }
    const kind = role === "agent" ? "agent" : "partner";
    const referrerRow: Record<string, string | null> = {
      ref_code: candidate,
      name: displayName,
      phone,
      email,
      kind,
    };
    if (referredBy && referredBy !== candidate) referrerRow.referred_by_ref_code = referredBy;
    const { error: referrerError } = await supabaseAdmin.from("Referrers").insert(referrerRow);
    if (referrerError?.code === "23505") {
      await supabaseAdmin.from("partners").delete().eq("id", userId);
      continue;
    }
    if (referrerError) {
      await supabaseAdmin.from("partners").delete().eq("id", userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return { ok: false as const, status: 500, error: "Could not finish partner setup." };
    }
    refCode = candidate;
    break;
  }

  if (!refCode) {
    await supabaseAdmin.auth.admin.deleteUser(userId);
    return { ok: false as const, status: 500, error: "Could not finish partner setup." };
  }

  if (referredBy && referredBy !== refCode) {
    await attachReferralLead({
      refCode: referredBy,
      displayName,
      email,
      phone,
      productType: "real_estate",
      visitorKey: input.visitorKey,
    });
  }

  return { ok: true as const, refCode, email };
}

export async function updatePartnerProfile(
  userId: string,
  input: { displayName?: string; businessName?: string | null; role?: string; phone?: string; photoPath?: string | null }
) {
  const patch: Record<string, string | null> = {};
  if (typeof input.displayName === "string") {
    const displayName = cleanName(input.displayName);
    if (displayName.length < 2) return { ok: false as const, status: 400, error: "Enter your name." };
    patch.display_name = displayName;
  }
  if (input.businessName !== undefined) {
    patch.business_name = input.businessName?.trim() ? cleanName(input.businessName).slice(0, 120) : null;
  }
  if (typeof input.role === "string") {
    const role = normalizePartnerRole(input.role);
    if (!role) return { ok: false as const, status: 400, error: "Choose a role." };
    patch.role = role;
  }
  if (typeof input.phone === "string") {
    const phone = input.phone.replace(/\D+/g, "").slice(0, 15);
    if (phone.length < 10) return { ok: false as const, status: 400, error: "Enter a phone number." };
    patch.phone = phone;
  }
  if (typeof input.photoPath === "string") {
    if (!isOwnAvatarPath(userId, input.photoPath)) {
      return { ok: false as const, status: 400, error: "Photo path is not valid." };
    }
    patch.photo_path = input.photoPath;
  }
  if (!Object.keys(patch).length) return { ok: false as const, status: 400, error: "Nothing to update." };

  const { data, error } = await supabaseAdmin
    .from("partners")
    .update(patch)
    .eq("id", userId)
    .select("id, ref_code, display_name, business_name, role, email, phone, photo_path, status")
    .maybeSingle();
  if (error || !data) return { ok: false as const, status: 500, error: "Could not update your profile." };

  const referrerPatch: Record<string, string | null> = {};
  if (patch.display_name) referrerPatch.name = patch.display_name;
  if (patch.phone) referrerPatch.phone = patch.phone;
  if (patch.role) referrerPatch.kind = (patch.role as PartnerRole) === "agent" ? "agent" : "partner";
  if (Object.keys(referrerPatch).length && data.ref_code) {
    await supabaseAdmin.from("Referrers").update(referrerPatch).eq("ref_code", data.ref_code);
  }
  return { ok: true as const, partner: data };
}

export async function deletePartnerAccount(userId: string) {
  const { data: partner } = await supabaseAdmin.from("partners").select("ref_code").eq("id", userId).maybeSingle();
  const { data: files } = await supabaseAdmin.storage.from("partner-avatars").list(userId);
  if (files?.length) {
    await supabaseAdmin.storage.from("partner-avatars").remove(files.map((file) => `${userId}/${file.name}`));
  }
  if (partner?.ref_code) {
    await supabaseAdmin.from("Referrers").delete().eq("ref_code", partner.ref_code);
  }
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) return { ok: false as const, status: 500, error: "Could not delete the account." };
  return { ok: true as const };
}

export async function savePushToken(userId: string, platform: string, token: string) {
  if (platform !== "android" && platform !== "ios" && platform !== "web") {
    return { ok: false as const, status: 400, error: "Unknown platform." };
  }
  const trimmed = token.trim();
  if (trimmed.length < 8 || trimmed.length > 4096) {
    return { ok: false as const, status: 400, error: "Notification token is not valid." };
  }
  const { error } = await supabaseAdmin.from("device_push_tokens").upsert(
    { partner_id: userId, platform, token: trimmed },
    { onConflict: "platform,token" }
  );
  if (error) return { ok: false as const, status: 500, error: "Could not save the notification token." };
  return { ok: true as const };
}
