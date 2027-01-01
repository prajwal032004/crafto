import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  turbopack: { root: __dirname },
  images: { unoptimized: true },
  // Other websites can't embed the templates.
  headers: () => [
    // Pictures and models of the templates are kept for a day, so a second visit starts at once. The city's own files change together, so they are always checked.
    {
      source: "/sites/:site/:file((?!city)[^/]+\\.(?:webp|glb|jpg|woff2|mp4))",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    {
      source: "/sites/tevanza-residence/tour/assets/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    // Program files carry their version in their name, so they never need checking again.
    {
      source: "/sites/aurel/app/_next/static/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    {
      source: "/sites/aurel/app/:dir(models|posters)/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    {
      source: "/templates/:path*",
      headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }],
    },
  ],
};

export default nextConfig;
