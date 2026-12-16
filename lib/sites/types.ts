/**
 * A multi-page concept website. Every brand owns its markup (lib/sites/<slug>.ts), its look
 * (public/sites/<slug>/site.css), its behaviour (site.js) and its photographs. Brands share no
 * visual code, so changing one can never make another look like it.
 */
export type SitePage = { path: string; title: string; html: string };
export type Site = {
  pages: SitePage[];
  /** Wraps every page in the brand's own navigation and footer. */
  shell: (page: SitePage) => string;
};
