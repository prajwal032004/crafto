import type { NextConfig } from 'next';

const base = process.env.NEXT_PUBLIC_BASE;

// `npm run template` makes a static copy for the Tevanza templates. Its server route is left out, because there is no server behind it.
const template: NextConfig = { output: 'export', basePath: base, pageExtensions: ['tsx'], turbopack: { root: __dirname } };

const site: NextConfig = {
  turbopack: { root: __dirname },
  headers: async () => [
    { source: '/models/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
  ],
};

export default base ? template : site;
