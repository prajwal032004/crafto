import type { NextConfig } from 'next';
const cache = (v: string) => [{ key: 'Cache-Control', value: v }], base = process.env.NEXT_PUBLIC_BASE;
// `npm run template` makes a static copy for the Tevanza templates, where no server can resize pictures.
const template: NextConfig = { output: 'export', basePath: base, trailingSlash: true, turbopack: { root: __dirname }, images: { loader: 'custom', loaderFile: './lib/loader.ts', deviceSizes: [828, 1920], imageSizes: [384] } };
const config: NextConfig = {
  turbopack: { root: __dirname },
  images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75], deviceSizes: [390, 640, 828, 1080, 1440, 1920] },
  headers: async () => [
    { source: '/models/:file*', headers: cache('public, max-age=86400, stale-while-revalidate=604800') },
    { source: '/tex/:file*', headers: cache('public, max-age=86400, stale-while-revalidate=604800') },
  ],
};
export default base ? template : config;
