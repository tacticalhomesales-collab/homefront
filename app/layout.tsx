import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import "./globals.css";
import PWARegister from "./pwa-register";
import SiteEventTracker from "@/components/SiteEventTracker";
import GetTheAppBar from "@/components/GetTheAppBar";
import StickyContactBar from "@/components/site/StickyContactBar";
import { resolveIosAppStoreId } from "@/lib/appBar";
import { metaPixelNoscriptSrc, metaPixelSnippet, resolveMetaPixelId } from "@/lib/metaPixel";
import MetaPixelPageViews from "@/components/MetaPixelPageViews";

const iosAppStoreId = resolveIosAppStoreId(process.env.NEXT_PUBLIC_IOS_APP_STORE_ID);
const metaPixelId = resolveMetaPixelId();

export const metadata: Metadata = {
  metadataBase: new URL("https://www.thehomefront.ai"),
  title: "HomeFront | Veteran-Led Real Estate in North County San Diego",
  description: "Veteran-led HomeFront real estate team serving Fallbrook, Oceanside, Bonsall, Vista and North County San Diego. VA homebuying guidance, local buyer representation and home-selling strategy.",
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
    title: "HomeFront | North County San Diego Real Estate",
    description: "Veteran-led real estate team in Fallbrook, Oceanside and North County. Buying, selling and VA homebuying guidance.",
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
    title: "HomeFront | Veteran-Led North County Real Estate",
    description: "Buy or sell in Fallbrook, Oceanside and North County San Diego with HomeFront. VA homebuying guidance and local expertise.",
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
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18483340182"
          strategy="afterInteractive"
        />
        <Script id="google-ads-base-tag" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// Do not send legacy URLs containing customer contact details to analytics.
if (!Array.from(new URLSearchParams(window.location.search).keys()).some(key => /^(name|firstName|lastName|fullName|phone|email|notes|lead_name|lead_phone|lead_email|address)$/i.test(key))) {
  gtag('config', 'AW-18483340182');
}`}
        </Script>
        <Script id="meta-pixel" strategy="afterInteractive">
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
            __html: `try{var p=new URLSearchParams(location.search);var keys=["gclid","utm_source","utm_medium","utm_campaign","utm_content","utm_term"];var snap={};keys.forEach(function(key){var value=p.get(key);if(value)snap[key]=value.slice(0,200)});var lid=(p.get("lid")||"").trim();if(/^HF-[A-Za-z0-9]{1,12}$/.test(lid))snap.lid=lid;var existing={};try{existing=JSON.parse(sessionStorage.getItem("hf_landing_attr")||"{}")||{}}catch(err){existing={}}if(!existing||typeof existing!=="object")existing={};var changed=false;Object.keys(snap).forEach(function(key){if(!existing[key]&&snap[key]){existing[key]=snap[key];changed=true}});if(changed)sessionStorage.setItem("hf_landing_attr",JSON.stringify(existing));}catch(e){}`,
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
          <SiteEventTracker />
          <MetaPixelPageViews />
        </Suspense>
        <Suspense fallback={<div className="min-h-[100dvh] bg-[#0b0f14]" />}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}
