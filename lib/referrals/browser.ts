import { partnerCodeCookie, readAttribution } from "@/lib/compliance";
import { AGENT_STORAGE_KEY, agentByCode } from "@/lib/people/team";
import { buildApiUrl } from "@/lib/publicApp";
import { normalizeProductType, normalizeRefCode } from "@/lib/referrals/model";

const VISITOR_KEY = "hf_visitor_key";
const REF_KEY = "hf_partner_public_code";

let memoryVisitor = "";

export function getVisitorKey(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length >= 8 && existing.length <= 80) return existing;
    const next = window.crypto.randomUUID();
    window.localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch {
    if (!memoryVisitor) memoryVisitor = `mem-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    return memoryVisitor;
  }
}

export function readStoredRefCode(): string | null {
  try {
    return normalizeRefCode(window.localStorage.getItem(REF_KEY));
  } catch {
    return null;
  }
}

export function rememberReferralCode(raw: string | null | undefined): string | null {
  const code = normalizeRefCode(raw);
  if (!code) return null;
  if (agentByCode(code)) {
    rememberAgentCode(code);
    return null;
  }
  try {
    window.localStorage.setItem(REF_KEY, code);
    document.cookie = partnerCodeCookie(code, window.location.protocol === "https:");
  } catch {
    // Private mode can block storage. The visit still works.
  }
  return code;
}

export function rememberAgentCode(raw: string | null | undefined): string | null {
  const agent = agentByCode(raw);
  if (!agent || typeof window === "undefined") return agent?.code || null;
  try {
    window.localStorage.setItem(AGENT_STORAGE_KEY, agent.code);
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `hf_agent_code=${encodeURIComponent(agent.code)}; Path=/; Max-Age=7776000; SameSite=Lax${secure}`;
  } catch {
    // Private mode can block storage. The visit still works.
  }
  return agent.code;
}

export function rememberAttribution(params: { get(name: string): string | null }) {
  const attribution = readAttribution(params);
  if (!Object.keys(attribution).length) return;
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `hf_attr=${encodeURIComponent(JSON.stringify(attribution))}; Path=/; Max-Age=7776000; SameSite=Lax${secure}`;
  } catch {
    // Attribution still rides along in the page URL when it is present.
  }
}

export function trackReferralClick(
  raw: string,
  options?: { landingPath?: string; productType?: string | null; channel?: string }
) {
  const code = rememberReferralCode(raw);
  if (!code || typeof window === "undefined") return;
  rememberAttribution(new URLSearchParams(window.location.search));
  const body = {
    refCode: code,
    visitorKey: getVisitorKey(),
    eventType: "click",
    channel: options?.channel || "web",
    productType: normalizeProductType(options?.productType),
    landingPath: (options?.landingPath || `${window.location.pathname}${window.location.search}`).slice(0, 200),
  };
  fetch(buildApiUrl("/api/referrals/touch"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {
    // Attribution is best-effort. The existing localStorage capture still stands.
  });
}
