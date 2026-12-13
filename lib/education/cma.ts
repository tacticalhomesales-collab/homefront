/** Leave empty until a sourced price is approved. Do not put a dollar amount here. */
export const CMA_VALUE_TEXT = "";

export const CMA_PITCH =
  "In-depth MLS competitive market analysis, the kind some services charge for, free from HomeFront.";

export const HOME_VALUE_TITLE = "Free home value report";

export const HOME_VALUE_PITCH = CMA_PITCH;

export const HOME_VALUE_GETS = [
  "Recent nearby sales like yours",
  "Active competition",
  "Where your home fits in today's market",
  "A local agent to walk you through it",
] as const;

/** Page image URLs for a redacted sample report. Empty until the owner uploads them. */
export const CMA_SAMPLE_PAGES: string[] = [];

/** PDF URL for the same sample. Empty until the owner uploads it. */
export const CMA_SAMPLE_PDF = "";

export function cmaPitch(valueText = CMA_VALUE_TEXT): string {
  const extra = valueText.trim();
  return extra ? `${CMA_PITCH} ${extra}` : CMA_PITCH;
}
