export const MARKET_AREAS = [
  "Fallbrook",
  "Bonsall",
  "Oceanside",
  "Vista",
  "San Marcos",
  "Escondido",
  "Temecula",
  "Murrieta",
] as const;

export type MarketArea = (typeof MARKET_AREAS)[number];

export type MarketUpdate = {
  id: string;
  area: MarketArea;
  publishedOn: string;
  source: string;
  summary: string;
  sample: boolean;
};

export const SAMPLE_UPDATE_SUMMARY =
  "Sample placeholder. This is not market data. A dated summary from a named source will replace this after an update is posted.";

export const SAMPLE_MARKET_UPDATES: MarketUpdate[] = MARKET_AREAS.map((area) => ({
  id: `sample-${area.toLowerCase().replace(/\s+/g, "-")}`,
  area,
  publishedOn: "2026-12-12",
  source: "Sample source. Not a live data feed.",
  summary: SAMPLE_UPDATE_SUMMARY,
  sample: true,
}));

const posted: MarketUpdate[] = [];

export function listMarketUpdates(area?: string | null): MarketUpdate[] {
  const all = [...posted, ...SAMPLE_MARKET_UPDATES];
  if (!area) return all;
  const wanted = area.trim().toLowerCase();
  return all.filter((update) => update.area.toLowerCase() === wanted);
}

export function acceptMarketUpdate(
  input: { area?: string; publishedOn?: string; source?: string; summary?: string },
  token: string | null,
  expectedToken: string | null
): { ok: true; status: 202; persisted: false; update: MarketUpdate } | { ok: false; status: number; error: string } {
  if (!expectedToken) return { ok: false, status: 503, error: "Updates are not enabled." };
  if (!token || token !== expectedToken) return { ok: false, status: 401, error: "Unauthorized." };
  const area = MARKET_AREAS.find((item) => item.toLowerCase() === (input.area || "").trim().toLowerCase());
  const publishedOn = (input.publishedOn || "").trim();
  const source = (input.source || "").trim().slice(0, 200);
  const summary = (input.summary || "").trim().slice(0, 2000);
  if (!area) return { ok: false, status: 400, error: "Choose a known area." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedOn)) return { ok: false, status: 400, error: "Use a YYYY-MM-DD date." };
  if (source.length < 3 || summary.length < 3) return { ok: false, status: 400, error: "Include a source and a summary." };
  const update: MarketUpdate = {
    id: `posted-${posted.length + 1}`,
    area,
    publishedOn,
    source,
    summary,
    sample: false,
  };
  posted.push(update);
  return { ok: true, status: 202, persisted: false, update };
}
