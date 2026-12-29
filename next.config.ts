import type { NextConfig } from "next";

const INFO_CONSULTATION =
  "/consultation?offer=intro&utm_source=facebook&utm_medium=organic&utm_campaign=launch_dec26&utm_content=P01";

const HOME_VALUE_CONSULTATION =
  "/consultation?offer=seller&utm_source=facebook&utm_medium=organic&utm_campaign=launch_dec26&utm_content=home_value";

const BUY_CONSULTATION =
  "/consultation?offer=buyer&utm_source=facebook&utm_medium=organic&utm_campaign=launch_dec26&utm_content=buyer";

const PCS_CONSULTATION =
  "/consultation?offer=pcs&utm_source=facebook&utm_medium=organic&utm_campaign=launch_dec26&utm_content=pcs";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/webp", "image/avif"],
    // 75 is the default for the rest of the site. 60 stays available for smaller assets.
    // 85 is the homepage team portraits so a desktop downscale stays sharp.
    qualities: [60, 75, 85],
  },
  // Removed invalid keys: swcMinify and experimental.turbopack
  async headers() {
    return [
      {
        source: "/report/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/r/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/market-analysis/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/:prettyPath([0-9][a-z0-9-]*-[A-Za-z0-9_-]{8})",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/reports/file/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/info",
        destination: INFO_CONSULTATION,
        // 307. Incoming params such as fbclid are merged in; these destination params win on a name clash.
        permanent: false,
      },
      {
        source: "/home-value",
        destination: HOME_VALUE_CONSULTATION,
        // 307. Incoming params such as fbclid are merged in; these destination params win on a name clash.
        permanent: false,
      },
      {
        source: "/buy",
        destination: BUY_CONSULTATION,
        // 307. Incoming params such as fbclid are merged in; these destination params win on a name clash.
        permanent: false,
      },
      {
        source: "/pcs",
        destination: PCS_CONSULTATION,
        // 307. Incoming params such as fbclid are merged in; these destination params win on a name clash.
        permanent: false,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/reviews",
        destination: "/team",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
