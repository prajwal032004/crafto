import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true, // writes /work/index.html, which every static host serves
  turbopack: { root: __dirname },
  images: { unoptimized: true },
};

export default nextConfig;
