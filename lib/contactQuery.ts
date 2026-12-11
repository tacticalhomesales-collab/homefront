export const contactQueryKeys = [
  "intent",
  "utm_content",
  "offer",
  "mission",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "gad_source",
  "gad_campaignid",
  "ref",
] as const;

export type ContactQueryKey = (typeof contactQueryKeys)[number];
export type ContactQuery = Partial<Record<ContactQueryKey, string>>;

export function contactQueryFromRecord(record: Record<string, string | string[] | undefined>): ContactQuery {
  const query: ContactQuery = {};
  for (const key of contactQueryKeys) {
    const value = record[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (first) query[key] = first;
  }
  return query;
}

export function contactQueryFromGetter(get: (name: string) => string | null): ContactQuery {
  const record: Record<string, string | undefined> = {};
  for (const key of contactQueryKeys) {
    const value = get(key);
    if (value) record[key] = value;
  }
  return record;
}
