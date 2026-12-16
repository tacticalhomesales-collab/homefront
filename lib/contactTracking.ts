import { browserVisitId, claimStep, consultationStepToken, funnelMetadata, sessionStorageOrNull, type FunnelDetails } from "@/lib/funnelEvent";
import { mergeLandingAttribution, readLandingAttribution, rememberLandingAttribution, type LandingAttribution } from "@/lib/landingAttribution";
import { validLeadCode } from "@/lib/leadCode";
import { siteEventFromLocation, type SiteEventInsert, type SiteEventMetadata, type SiteEventType } from "@/lib/siteEvent";

export const GOOGLE_ADS_ID = "AW-18483340182";

export const CONVERSION_SEND_TO = {
  sms: "AW-18483340182/DcFGCNTeusodEJbHxe1E",
  call: "AW-18483340182/d9xZCNfeusodEJbHxe1E",
  lead: "AW-18483340182/zyRmCNbUuJMdEJbHxe1E",
} as const;

export const GA4_EVENT_NAMES = {
  sms: "sms_tap",
  call: "call_tap",
  lead: "form_submit",
} as const;

export type ContactAction = keyof typeof CONVERSION_SEND_TO;

/** sessionStorage flag set by ?hf_test=1. Shared with the Meta Pixel gate. */
export const HF_TEST_STORAGE_KEY = "hf_test";

export type PlannedTagEvent = {
  name: string;
  params: Record<string, string | number>;
};

export function configuredGa4Id(value: string | undefined = process.env.NEXT_PUBLIC_GA4_ID): string | undefined {
  const id = value?.trim();
  return id || undefined;
}

/** Same keys the Ads tag refuses to send. Matches app/layout.tsx. */
export const SENSITIVE_CONTACT_QUERY = /^(name|firstName|lastName|fullName|phone|email|notes|lead_name|lead_phone|lead_email|address)$/i;

export function contactQueryIsSensitive(search: string): boolean {
  const query = search.startsWith("?") ? search.slice(1) : search;
  return Array.from(new URLSearchParams(query).keys()).some((key) => SENSITIVE_CONTACT_QUERY.test(key));
}

/** Drop name, phone, email, and the other contact keys. Other params stay. */
export function locationWithoutContactDetails(href: string): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) {
    if (SENSITIVE_CONTACT_QUERY.test(key)) url.searchParams.delete(key);
  }
  return url.toString();
}

/**
 * Real visits send the Google Ads conversion and, when GA4 is configured, a matching event.
 * ?hf_test=1 still fires an event, marked hf_test, and skips the Ads conversion label.
 */
export function planContactEvents(action: ContactAction, options: { test: boolean; ga4Id?: string; pageLocation?: string }): PlannedTagEvent[] {
  const eventName = GA4_EVENT_NAMES[action];
  if (options.test) {
    const params: Record<string, string> = {
      transport_type: "beacon",
      hf_test: "1",
    };
    if (options.ga4Id) {
      params.send_to = options.ga4Id;
      if (options.pageLocation) params.page_location = options.pageLocation;
    }
    return [{ name: eventName, params }];
  }

  const events: PlannedTagEvent[] = [
    {
      name: "conversion",
      params: {
        send_to: CONVERSION_SEND_TO[action],
        transport_type: "beacon",
        value: 1,
        currency: "USD",
      },
    },
  ];
  if (options.ga4Id) {
    const params: Record<string, string> = {
      send_to: options.ga4Id,
      transport_type: "beacon",
    };
    if (options.pageLocation) params.page_location = options.pageLocation;
    events.push({ name: eventName, params });
  }
  return events;
}

function getGtag(): (...args: unknown[]) => void {
  const w = window as Window & {
    dataLayer?: IArguments[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag !== "function") {
    const dataLayer = w.dataLayer;
    // gtag.js expects the arguments object, not a rest array.
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
  }
  return w.gtag;
}

export function readTestMode(): boolean {
  if (typeof window === "undefined") return false;
  let fromUrl = false;
  try {
    fromUrl = new URLSearchParams(window.location.search).get(HF_TEST_STORAGE_KEY) === "1";
  } catch {
    fromUrl = false;
  }
  if (fromUrl) {
    try {
      sessionStorage.setItem(HF_TEST_STORAGE_KEY, "1");
    } catch {
      // Private mode can block storage; the URL flag still applies on this page.
    }
    return true;
  }
  try {
    return sessionStorage.getItem(HF_TEST_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

let ga4Ready = false;

/** Turn on GA4 with the gtag.js already loaded for Ads. No second script. */
export function ensureGa4(ga4Id = configuredGa4Id()) {
  if (!ga4Id || typeof window === "undefined" || ga4Ready) return;
  ga4Ready = true;
  if (contactQueryIsSensitive(window.location.search)) {
    getGtag()("config", ga4Id, { page_location: locationWithoutContactDetails(window.location.href) });
    return;
  }
  getGtag()("config", ga4Id);
}

export function prepareContactTracking() {
  readTestMode();
  ensureGa4();
}

export function trackContactAction(action: ContactAction) {
  if (typeof window === "undefined") return;
  try {
    const ga4Id = configuredGa4Id();
    prepareContactTracking();
    const pageLocation = contactQueryIsSensitive(window.location.search)
      ? locationWithoutContactDetails(window.location.href)
      : undefined;
    const tag = getGtag();
    for (const event of planContactEvents(action, { test: readTestMode(), ga4Id, pageLocation })) {
      tag("event", event.name, event.params);
    }
  } catch {
    // A call, text, or saved lead must not depend on analytics.
  }
  if (action === "sms") logSiteEvent("text_tap");
  if (action === "call") logSiteEvent("call_tap");
}

/** Attach the session's first-touch campaign, including when this URL no longer has it. */
export function applyStoredLanding(row: SiteEventInsert, stored: LandingAttribution | null, href: string): SiteEventInsert {
  const merged = mergeLandingAttribution(row, stored);
  const lid = validLeadCode(stored?.lid) || validLeadCode(lidFromHref(href));
  if (!lid) return merged;
  const metadata: SiteEventMetadata = { ...merged.metadata, lid };
  return { ...merged, metadata };
}

function lidFromHref(href: string): string | null {
  try {
    return validLeadCode(new URL(href).searchParams.get("lid"));
  } catch {
    return null;
  }
}

export function planSiteEvent(eventType: SiteEventType, href: string, referrer: string | null, stored: LandingAttribution | null = readLandingAttribution()): SiteEventInsert | null {
  const draftHref = href.replace(/([?&])hf_test=1(&|$)/, (_match, sep, tail) => (tail ? sep : ""));
  const row = siteEventFromLocation(eventType, draftHref, referrer);
  if (!row) return null;
  return applyStoredLanding(row, stored, draftHref);
}

/** Page views and taps. sendBeacon so a tap that leaves the page still logs. hf_test=1 still records the visit and skips the Ads label. */
export function logSiteEvent(eventType: SiteEventType, details?: FunnelDetails) {
  if (typeof window === "undefined") return;
  try {
    rememberLandingAttribution(window.location.href);
    const row = planSiteEvent(eventType, window.location.href, document.referrer || null);
    const metadata: SiteEventMetadata = {
      ...funnelMetadata({
        eventType,
        search: window.location.search,
        sessionId: browserVisitId(),
        width: window.innerWidth,
        userAgent: navigator.userAgent,
        details,
      }),
    };
    if (row?.metadata.lid) metadata.lid = row.metadata.lid;
    const enriched = row ? { ...row, metadata } : null;
    (window as Window & { __hfLastSiteEvent?: SiteEventInsert | null }).__hfLastSiteEvent = enriched;
    if (!enriched) return;
    const token = consultationStepToken(window.location.pathname, window.location.search, eventType, details);
    if (token && !claimStep(sessionStorageOrNull(), token)) return;
    const body = JSON.stringify(enriched);
    const url = "/api/event";
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // A tap or page view must not depend on the visit log.
  }
}
