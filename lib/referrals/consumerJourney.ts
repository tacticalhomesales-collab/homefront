/** Lead payload stored on the existing Leads.journey JSON. No new column. */
export function consumerLeadJourney(input: {
  kind: string;
  note?: string | null;
  shareCode?: string | null;
  agentCode?: string | null;
  partnerCode?: string | null;
}): Record<string, string | null> {
  const tagged = input.kind === "incentives" || input.kind === "hero_savings" || input.kind === "financing";
  return {
    source: "contact",
    request: input.kind,
    kind: input.kind,
    note: input.note?.trim() || null,
    share_code: input.shareCode || null,
    agent_code: input.agentCode || null,
    partner_code: input.partnerCode || null,
    intent: tagged ? input.kind : null,
  };
}
