import type { Site } from "./types";

/** AUREL: a motor yacht to scroll through and then sail. Its own Next.js app lives in /aurel; `npm run template` there refreshes the copy shown here. */
export const aurel: Site = {
  shell: ({ html }) => html,
  pages: [
    {
      path: "",
      title: "Home",
      html: `
<section class="au" aria-label="AUREL website">
  <h1>AUREL, a 78 metre motor yacht</h1>
  <iframe data-app src="/sites/aurel/app/index.html" title="AUREL, interactive 3D website" allow="fullscreen; autoplay"></iframe>
</section>`,
    },
  ],
};
