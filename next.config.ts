import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  turbopack: { root: __dirname },
  images: { unoptimized: true },
  // Other websites can't embed the templates.
  headers: () => [
    {
      source: "/templates/:path*",
      headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }],
    },
  ],
};

export default nextConfig;
