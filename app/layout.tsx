import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import "./globals.css";
import PWARegister from "./pwa-register";
import SiteEventTracker from "@/components/SiteEventTracker";
import PartialSaveTracker from "@/components/PartialSaveTracker";
import ChatMount from "@/components/ChatMount";
import ChatPillStatic from "@/components/ChatPillStatic";
import GetTheAppBar from "@/components/GetTheAppBar";
import StickyContactBar from "@/components/site/StickyContactBar";
import GoogleOneTap from "@/components/site/GoogleOneTap";
import { resolveIosAppStoreId } from "@/lib/appBar";
import { metaPixelNoscriptSrc, metaPixelSnippet, resolveMetaPixelId } from "@/lib/metaPixel";
import { IHF_KESTREL_CONFIG_SCRIPT, IHF_KESTREL_SCRIPT_SRC } from "@/lib/ihfKestrel";
import MetaPixelPageViews from "@/components/MetaPixelPageViews";

const iosAppStoreId = resolveIosAppStoreId(process.env.NEXT_PUBLIC_IOS_APP_STORE_ID);
const metaPixelId = resolveMetaPixelId();

export const metadata: Metadata = {
  metadataBase: new URL("https://www.thehomefront.ai"),
  title: "HomeFront | Veteran-Led Real Estate in North County San Diego",
  description: "Veteran-led HomeFront real estate team serving Fallbrook, Oceanside, Bonsall, Vista, North County San Diego, and nationwide. VA homebuying guidance, local buyer representation and home-selling strategy.",
  applicationName: "HomeFront",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "HomeFront",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "HomeFront Realty Group",
    description: "Veteran-led real estate team in Fallbrook, Oceanside, North County San Diego, and nationwide. Buying, selling and VA homebuying guidance.",
    url: "https://www.thehomefront.ai",
    siteName: "HomeFront",
    images: [
      {
        url: "/photos/hero-d3.jpg",
        width: 1152,
        height: 864,
        alt: "Palm-lined street at sunset leading to the ocean",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HomeFront Realty Group",
    description: "Buy or sell in Fallbrook, Oceanside, North County San Diego, and nationwide with HomeFront. VA homebuying guidance and local expertise.",
    images: ["/photos/hero-d3.jpg"],
  },
  other: {
    "facebook-domain-verification": "w3xnaphoni6ir54xvnbsitlxomw5le",
    ...(iosAppStoreId ? { "apple-itunes-app": `app-id=${iosAppStoreId}` } : {}),
  },
};

const homeFrontOrganization = {
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness"],
  name: "HomeFront Realty Group",
  url: "https://www.thehomefront.ai",
  image: "https://www.thehomefront.ai/photos/hero-d3.jpg",
  description: "Veteran-led real estate team assisting buyers and sellers throughout North County San Diego, including buyers exploring VA financing. Brokered by Stemmerman Realty Group.",
  telephone: "+1-442-436-8161",
  parentOrganization: {
    "@type": "Organization",
    name: "Stemmerman Realty Group",
  },
  areaServed: [
    "Fallbrook, California",
    "Oceanside, California",
    "Temecula, California",
    "Bonsall, California",
    "Vista, California",
    "San Marcos, California",
    "Camp Pendleton, California",
    "Murrieta, California",
    "Escondido, California",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0b0f14",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <Script src={IHF_KESTREL_SCRIPT_SRC} strategy="beforeInteractive" />
        <Script id="ihf-kestrel-config" strategy="beforeInteractive">
          {IHF_KESTREL_CONFIG_SCRIPT}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18483340182"
          strategy="lazyOnload"
        />
        <Script id="google-ads-base-tag" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// ?hf_test=1 skips Ads config, conversion pings, and remarketing. A real visit still configures the tag.
var hfTest = false;
try { hfTest = new URLSearchParams(location.search).get('hf_test') === '1'; } catch (e) { hfTest = false; }
if (hfTest) { try { sessionStorage.setItem('hf_test', '1'); } catch (e) {} }
else { try { hfTest = sessionStorage.getItem('hf_test') === '1'; } catch (e) { hfTest = false; } }
var sensitive = Array.from(new URLSearchParams(window.location.search).keys()).some(key => /^(name|firstName|lastName|fullName|phone|email|notes|lead_name|lead_phone|lead_email|address)$/i.test(key));
var reportPage = location.pathname === '/report' || location.pathname.indexOf('/report/') === 0 || location.pathname === '/r' || location.pathname.indexOf('/r/') === 0 || location.pathname === '/market-analysis' || location.pathname.indexOf('/market-analysis/') === 0 || /^\\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(location.pathname);
if (!hfTest && !sensitive && !reportPage) {
  gtag('config', 'AW-18483340182');
}`}
        </Script>
        <Script id="meta-pixel" strategy="lazyOnload">
          {metaPixelSnippet(metaPixelId)}
        </Script>
      </head>
      <body className="h-full overflow-x-hidden">
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<img height="1" width="1" style="display:none" src="${metaPixelNoscriptSrc(metaPixelId)}" alt="" />`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=new URLSearchParams(location.search);var keys=["gclid","gbraid","wbraid","utm_source","utm_medium","utm_campaign","utm_content","utm_term"];var snap={};keys.forEach(function(key){var value=p.get(key);if(value)snap[key]=value.slice(0,200)});if(snap.gclid||snap.gbraid||snap.wbraid||snap.utm_source){snap.saved_at=Date.now();var raw=JSON.stringify(snap);if(!sessionStorage.getItem("hf_landing_attr"))sessionStorage.setItem("hf_landing_attr",raw);try{if(!localStorage.getItem("hf_landing_attr"))localStorage.setItem("hf_landing_attr",raw);}catch(e){}try{if(document.cookie.indexOf("hf_landing_attr=")<0){document.cookie="hf_landing_attr="+encodeURIComponent(raw)+"; Path=/; Max-Age=7776000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");}}catch(e){}}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFrontOrganization) }}
        />
        <Suspense fallback={null}>
          <GetTheAppBar />
        </Suspense>
        <StickyContactBar />
        <PWARegister />
        <Suspense fallback={null}>
          <ChatPillStatic />
        </Suspense>
        <Suspense fallback={null}>
          <ChatMount />
          <SiteEventTracker />
          <PartialSaveTracker />
          <MetaPixelPageViews />
          <GoogleOneTap />
        </Suspense>
        <Suspense fallback={<div className="min-h-[100dvh] bg-[#0b0f14]" />}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
