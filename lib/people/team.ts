import { buildPartnerShareUrl, normalizeRefCode } from "@/lib/referrals/model";

/** Home quick actions and Kienan's own line. */
export const TEAM_LINE_DIGITS = "4424368161";

/** Shared passcode for the Profile "I'm on the team" entry. Not a client password. */
export const TEAM_MODE_PASSCODE = "HF-TEAM";

export const AGENT_SHARE_MESSAGE = "Here's our free home search app from HomeFront Realty Group";
export const FRIEND_SHARE_MESSAGE = "A local agent can help with your home plan.";
/** Used when a visitor has no personal code and is not in team mode. */
export const TEAM_SHARE_CODE = "HF-KIENAN";

export const AGENT_STORAGE_KEY = "hf_agent_code";
export const TEAM_SELF_KEY = "hf_team_self";

export type TeamAgentConfig = {
  id: string;
  name: string;
  title: string;
  code: string;
  /** Digits for this agent's card. Null uses the team line. */
  phone: string | null;
};

export const TEAM_AGENTS: readonly TeamAgentConfig[] = [
  { id: "kienan", name: "Kienan Wubs", title: "Team Lead", code: "HF-KIENAN", phone: TEAM_LINE_DIGITS },
  { id: "leo", name: "Leo Corda", title: "Real Estate Agent", code: "HF-LEO", phone: "7605768447" },
  { id: "levi", name: "Levi Cueto", title: "Real Estate Agent", code: "HF-LEVI", phone: "9515141058" },
  { id: "michael", name: "Michael Mariande", title: "Real Estate Agent", code: "HF-MICHAEL", phone: "7135012342" },
];

export function agentById(id: string | null | undefined): TeamAgentConfig | null {
  if (!id) return null;
  return TEAM_AGENTS.find((agent) => agent.id === id) || null;
}

export function agentByCode(raw: string | null | undefined): TeamAgentConfig | null {
  const code = normalizeRefCode(raw);
  if (!code) return null;
  return TEAM_AGENTS.find((agent) => agent.code === code) || null;
}

export function teamPasscodeMatches(raw: string): boolean {
  return raw.trim().toUpperCase() === TEAM_MODE_PASSCODE;
}

export function formatTeamPhone(digits: string): string {
  const cleaned = digits.replace(/\D/g, "");
  if (cleaned.length !== 10) return digits;
  return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
}

export function contactFor(agent: TeamAgentConfig | null | undefined): {
  display: string;
  tel: string;
  smsPhone: string;
} {
  const digits = agent?.phone || TEAM_LINE_DIGITS;
  return {
    display: formatTeamPhone(digits),
    tel: `tel:+1${digits}`,
    smsPhone: `+1${digits}`,
  };
}

export function agentShareUrl(agent: TeamAgentConfig): string {
  return buildPartnerShareUrl(agent.code);
}

export function resolveShareLink(input: { teamSelfId?: string | null; shareCode?: string | null }): { url: string; message: string } {
  const agent = agentById(input.teamSelfId);
  if (agent) return { url: agentShareUrl(agent), message: AGENT_SHARE_MESSAGE };
  const own = normalizeRefCode(input.shareCode);
  if (own) return { url: buildPartnerShareUrl(own), message: FRIEND_SHARE_MESSAGE };
  return { url: buildPartnerShareUrl(TEAM_SHARE_CODE), message: FRIEND_SHARE_MESSAGE };
}

export function orderWithFeatured<T extends { id: string }>(members: readonly T[], featuredId: string | null | undefined): T[] {
  if (!featuredId) return [...members];
  const index = members.findIndex((member) => member.id === featuredId);
  if (index <= 0) return [...members];
  const next = [...members];
  const [picked] = next.splice(index, 1);
  next.unshift(picked);
  return next;
}
