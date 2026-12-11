export const SMS_PHONE = "+14424368161";

export const SMS_DRAFTS = {
  seller: "Hi, I'd like to know what my home is worth.",
  buyer: "Hi, I'd like a list of homes for sale in my area.",
  general: "Hi, I have a real estate question.",
} as const;

export type SmsOffer = keyof typeof SMS_DRAFTS;

/** Android reads ?body=. iOS reads &body= and drops ?body= on many versions. */
export type SmsPlatform = "android" | "ios";

const PERSONAL_OR_BRAND = /\b(homefront|kienan|wubs)\b/i;

/** encodeURIComponent leaves !'()* raw. Encode those too so an apostrophe cannot break the draft. */
function encodeSmsBody(body: string): string {
  return encodeURIComponent(body).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

export function smsOfferFromParams(offer: string | null | undefined, intent?: string | null): SmsOffer {
  if (offer === "buyer" || offer === "seller") return offer;
  if (intent === "buyer" || intent === "seller") return intent;
  return "general";
}

export function detectSmsPlatform(userAgent: string | undefined = typeof navigator === "undefined" ? undefined : navigator.userAgent): SmsPlatform {
  return /Android/i.test(userAgent || "") ? "android" : "ios";
}

/**
 * Build an sms: link whose draft survives both platforms.
 * iOS (and the no-JS fallback) uses ?&body=, which Android also accepts.
 * Android's native form is ?body=, applied when we know the device.
 * Spaces are %20, not plus signs, because iOS shows a literal plus in the draft.
 */
export function smsHref(body: string, platform: SmsPlatform = "ios", phone = SMS_PHONE): string {
  if (PERSONAL_OR_BRAND.test(body)) {
    throw new Error("SMS draft must not include a person's name or HomeFront");
  }
  const encoded = encodeSmsBody(body);
  const joiner = platform === "android" ? "?body=" : "?&body=";
  return `sms:${phone}${joiner}${encoded}`;
}
