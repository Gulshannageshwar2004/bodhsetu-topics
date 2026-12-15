import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/topics",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;