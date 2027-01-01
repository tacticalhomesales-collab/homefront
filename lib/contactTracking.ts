import { browserVisitId, claimStep, consultationStepToken, funnelMetadata, sessionStorageOrNull, type FunnelDetails } from "@/lib/funnelEvent";
import { mergeLandingAttribution, readLandingAttribution, rememberLandingAttribution } from "@/lib/landingAttribution";
import { shouldTrackPublicPage } from "@/lib/pageEngagement";
import { siteEventFromLocation, utmTermValue, withClickIdMetadata, type SiteEventInsert, type SiteEventType } from "@/lib/siteEvent";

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

export const GA4_GENERATE_LEAD = "generate_lead";

export type ConversionClickIds = {
  gclid?: string | null;
  gbraid?: string | null;
  wbraid?: string | null;
};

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
function clickIdParams(clickIds?: ConversionClickIds): Record<string, string> {
  const params: Record<string, string> = {};
  const gclid = clickIds?.gclid?.trim();
  const gbraid = clickIds?.gbraid?.trim();
  const wbraid = clickIds?.wbraid?.trim();
  if (gclid) params.gclid = gclid.slice(0, 200);
  if (gbraid) params.gbraid = gbraid.slice(0, 200);
  if (wbraid) params.wbraid = wbraid.slice(0, 200);
  return params;
}

export function planContactEvents(
  action: ContactAction,
  options: { test: boolean; ga4Id?: string; pageLocation?: string; clickIds?: ConversionClickIds },
): PlannedTagEvent[] {
  const eventName = GA4_EVENT_NAMES[action];
  const clicks = clickIdParams(options.clickIds);
  if (options.test) {
    const params: Record<string, string> = {
      transport_type: "beacon",
      hf_test: "1",
      ...clicks,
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
        ...clicks,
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

/** GA4 / dataLayer event. hf_test=1 still fires, marked so Ads conversions stay off. */
export function trackGa4Event(name: string, extra?: Record<string, string | number>) {
  if (typeof window === "undefined" || !name) return;
  try {
    const ga4Id = configuredGa4Id();
    prepareContactTracking();
    const pageLocation = contactQueryIsSensitive(window.location.search)
      ? locationWithoutContactDetails(window.location.href)
      : undefined;
    const params: Record<string, string | number> = {
      transport_type: "beacon",
      ...(readTestMode() ? { hf_test: "1" } : {}),
      ...(ga4Id ? { send_to: ga4Id } : {}),
      ...(pageLocation ? { page_location: pageLocation } : {}),
      ...extra,
    };
    getGtag()("event", name, params);
  } catch {
    // Sample viewing must not depend on analytics.
  }
}

function liveClickIds(): ConversionClickIds {
  const stored = readLandingAttribution();
  const live = attributionFromSearchSafe();
  return {
    gclid: live.gclid || stored?.gclid || null,
    gbraid: live.gbraid || stored?.gbraid || null,
    wbraid: live.wbraid || stored?.wbraid || null,
  };
}

function attributionFromSearchSafe(): ConversionClickIds {
  try {
    const query = new URLSearchParams(window.location.search);
    return {
      gclid: query.get("gclid"),
      gbraid: query.get("gbraid"),
      wbraid: query.get("wbraid"),
    };
  } catch {
    return {};
  }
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
    const clickIds = action === "lead" ? liveClickIds() : undefined;
    for (const event of planContactEvents(action, { test: readTestMode(), ga4Id, pageLocation, clickIds })) {
      tag("event", event.name, event.params);
    }
  } catch {
    // A call, text, or saved lead must not depend on analytics.
  }
  if (action === "sms") logSiteEvent("text_tap");
  if (action === "call") logSiteEvent("call_tap");
}

/** Home-value contact submit. Address lookup must not call this. */
export function trackHomeValueLeadConversion() {
  trackContactAction("lead");
  trackGa4Event(GA4_GENERATE_LEAD);
}

export type SiteEventPayload = SiteEventInsert & {
  gbraid?: string | null;
  wbraid?: string | null;
};

export function planSiteEvent(eventType: SiteEventType, href: string, referrer: string | null): SiteEventPayload | null {
  const draftHref = href.replace(/([?&])hf_test=1(&|$)/, (_match, sep, tail) => (tail ? sep : ""));
  const row = siteEventFromLocation(eventType, draftHref, referrer);
  if (!row) return null;
  const stored = readLandingAttribution();
  const merged = mergeLandingAttribution(row, stored) as SiteEventPayload;
  const gclid = merged.gclid || stored?.gclid || null;
  const gbraid = clickIdOrNull(merged.gbraid) || stored?.gbraid || row.metadata.gbraid || null;
  const wbraid = clickIdOrNull(merged.wbraid) || stored?.wbraid || row.metadata.wbraid || null;
  return {
    ...merged,
    gclid,
    gbraid,
    wbraid,
    utm_term: utmTermValue(merged.utm_term) || utmTermValue(stored?.utm_term),
    metadata: withClickIdMetadata(row.metadata, { eventType, gclid, gbraid, wbraid }),
  };
}

function clickIdOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, 200) : null;
}

export type SiteEventPage = {
  href?: string;
};

/** Page views and taps. sendBeacon so a tap that leaves the page still logs. hf_test=1 skips the write and the Ads label. */
export function logSiteEvent(eventType: SiteEventType, details?: FunnelDetails, page?: SiteEventPage) {
  if (typeof window === "undefined") return;
  try {
    const href = page?.href || window.location.href;
    let pathname = window.location.pathname;
    let search = window.location.search;
    try {
      const url = new URL(href);
      pathname = url.pathname;
      search = url.search;
    } catch {
      // Keep the live location when the override is not a valid URL.
    }
    if (!shouldTrackPublicPage(pathname)) return;
    rememberLandingAttribution(window.location.href);
    const row = planSiteEvent(eventType, href, document.referrer || null);
    const stored = readLandingAttribution();
    const metadata = withClickIdMetadata(
      funnelMetadata({
        eventType,
        search,
        sessionId: browserVisitId(),
        width: window.innerWidth,
        userAgent: navigator.userAgent,
        details,
      }) as SiteEventInsert["metadata"],
      {
        eventType,
        gclid: row?.gclid || stored?.gclid || null,
        gbraid: row?.gbraid || stored?.gbraid || row?.metadata.gbraid || null,
        wbraid: row?.wbraid || stored?.wbraid || row?.metadata.wbraid || null,
      },
    );
    const enriched = row ? { ...row, metadata } : null;
    (window as Window & { __hfLastSiteEvent?: SiteEventInsert | null }).__hfLastSiteEvent = enriched;
    if (readTestMode() || !enriched) return;
    const token = consultationStepToken(pathname, search, eventType, details);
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
