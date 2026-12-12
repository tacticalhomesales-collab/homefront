import { readCookie, TCPA_DISCLOSURE_VERSION } from "@/lib/compliance";
import { agentByCode } from "@/lib/people/team";
import { normalizeRefCode } from "@/lib/referrals/model";

const SOURCES_REQUIRING_TCPA = new Set([
  "contact",
  "refer_single",
  "refer_consent",
  "partner_bulk",
  "app_partner",
  "partner_signup",
  "consultation",
]);

export function applyLeadAttribution(input: {
  journey: Record<string, unknown> | null;
  refCode: string | null;
  cookieHeader: string | null;
  tcpaChecked: boolean;
  pageUrl: string | null;
  ip: string;
}) {
  const journey: Record<string, unknown> = { ...(input.journey || {}) };
  const rawAttr = readCookie(input.cookieHeader, "hf_attr");
  if (rawAttr) {
    try {
      const parsed = JSON.parse(rawAttr) as Record<string, unknown>;
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "string" && journey[key] == null) journey[key] = value.slice(0, 200);
      }
    } catch {
      // Ignore a damaged attribution cookie.
    }
  }
  const code =
    normalizeRefCode(input.refCode) || normalizeRefCode(readCookie(input.cookieHeader, "hf_partner_code"));
  if (code) journey.partner_code = code;
  const explicitAgent = typeof journey.agent_code === "string" ? journey.agent_code : null;
  const agent = agentByCode(explicitAgent) || agentByCode(readCookie(input.cookieHeader, "hf_agent_code"));
  if (agent) journey.agent_code = agent.code;
  else delete journey.agent_code;
  if (input.tcpaChecked) {
    journey.tcpa = {
      checked: true,
      disclosure_version: TCPA_DISCLOSURE_VERSION,
      accepted_at: new Date().toISOString(),
      page_url: (input.pageUrl || "").slice(0, 300),
      ip: input.ip.slice(0, 80),
    };
  }
  const source = typeof journey.source === "string" ? journey.source : "";
  return {
    refCode: code,
    journey,
    tcpaRequired: SOURCES_REQUIRING_TCPA.has(source),
  };
}
