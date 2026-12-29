import { HF_TEST_STORAGE_KEY } from "@/lib/contactTracking";

export const META_PIXEL_ID_FALLBACK = "1188109806899171";

const PIXEL_ID_PATTERN = /^\d{8,20}$/;

/** Public pixel id. NEXT_PUBLIC_META_PIXEL_ID overrides the hardcoded fallback. */
export function resolveMetaPixelId(value?: string | null): string {
  const candidate = (value ?? process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim();
  return PIXEL_ID_PATTERN.test(candidate) ? candidate : META_PIXEL_ID_FALLBACK;
}

export function metaPixelNoscriptSrc(pixelId: string): string {
  return `https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`;
}

type MetaPixelFn = ((...args: unknown[]) => void) & { allowDuplicatePageViews?: boolean };

/**
 * Meta drops a second PageView in the same document unless this flag is set.
 * The call stays `fbq('track', 'PageView')` with no parameters and no user data.
 */
export function trackMetaPageView(fbq: MetaPixelFn): void {
  fbq.allowDuplicatePageViews = true;
  fbq("track", "PageView");
}

/**
 * First load is tracked by the base snippet. Later calls track only when the URL changed,
 * so the mount effect does not send a second PageView.
 */
export function nextMetaPageView(previousUrl: string | null, nextUrl: string): { previousUrl: string; track: boolean } {
  if (previousUrl === null || previousUrl === nextUrl) {
    return { previousUrl: nextUrl, track: false };
  }
  return { previousUrl: nextUrl, track: true };
}

/**
 * Standard fbevents.js snippet.
 * Leaves before inserting the script when ?hf_test=1 or the sessionStorage flag is set,
 * matching readTestMode(). No user-data argument is passed to init.
 * autoConfig is disabled before init so the pixel does not scrape forms or buttons.
 * disablePushState stops fbevents from sending its own PageView on App Router navigations.
 */
export function metaPixelSnippet(pixelId: string): string {
  const key = JSON.stringify(HF_TEST_STORAGE_KEY);
  return `(function(){
try {
  var hfTest = false;
  try { hfTest = new URLSearchParams(location.search).get(${key}) === "1"; } catch (e) { hfTest = false; }
  if (hfTest) {
    try { sessionStorage.setItem(${key}, "1"); } catch (e) {}
  } else {
    try { hfTest = sessionStorage.getItem(${key}) === "1"; } catch (e) { hfTest = false; }
  }
  var path = location.pathname || "";
  if (path === "/report" || path.indexOf("/report/") === 0 || path === "/r" || path.indexOf("/r/") === 0 || path === "/market-analysis" || path.indexOf("/market-analysis/") === 0 || /^\\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path)) return;
  if (hfTest || window.__hfMetaPixel) return;
  window.__hfMetaPixel = 1;
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq.disablePushState = true;
  fbq('set', 'autoConfig', false, '${pixelId}');
  fbq('init', '${pixelId}');
  fbq('track', 'PageView');
} catch (e) {}
})();`;
}
