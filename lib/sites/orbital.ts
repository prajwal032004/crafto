import type { Site, SitePage } from "./types";

const page = (path: string, title: string): SitePage => ({
  path,
  title,
  html: `
<section class="ob" aria-label="ORBITAL website">
  <h1>ORBITAL, ${title}</h1>
  <iframe data-app src="/sites/orbital/app/${path && `${path}/`}" title="ORBITAL, interactive 3D website" allow="fullscreen; autoplay"></iframe>
</section>`,
});

/** ORBITAL: spacecraft to turn, rockets to launch and a flight to the Moon. Its own Next.js app lives in /orbital; `npm run template` there refreshes the copy shown here. */
export const orbital: Site = {
  shell: ({ html }) => html,
  pages: [
    page("", "Home"),
    page("exploration", "Exploration"),
    page("spacecraft", "Spacecraft"),
    page("missions", "Missions"),
    page("launch", "Launch simulator"),
    page("chandrayaan-3", "Chandrayaan-3"),
    page("made", "Where they are made"),
    page("isro", "ISRO"),
    page("nasa", "NASA"),
    page("spacex", "SpaceX"),
    page("esa", "ESA"),
    page("about", "About"),
  ],
};
