import type { NextConfig } from "next";

const INFO_CONSULTATION =
  "/consultation?offer=intro&utm_source=facebook&utm_medium=organic&utm_campaign=launch_dec26&utm_content=P01";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Removed invalid keys: swcMinify and experimental.turbopack
  async redirects() {
    return [
      {
        source: "/info",
        destination: INFO_CONSULTATION,
        // 307. Incoming params such as fbclid are merged in; these destination params win on a name clash.
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
