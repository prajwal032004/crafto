import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { aster } from "./aster-residences";
import { aurel } from "./aurel";
import { barkwell } from "./barkwell-vets";
import { bytehook } from "./bytehook";
import { commitSchool } from "./commit-school";
import { coverDrive } from "./cover-drive";
import { darkfield } from "./darkfield";
import { fluxboard } from "./fluxboard";
import { halflight } from "./halflight";
import { hotelParasol } from "./hotel-parasol";
import { karvane } from "./karvane";
import { kindroom } from "./kindroom";
import { kickfold } from "./kickfold";
import { loom } from "./loom-and-lintel";
import { longSunday } from "./long-sunday";
import { maisonNoor } from "./maison-noor";
import { orbital } from "./orbital";
import { palisadeSecurity } from "./palisade-security";
import { petrichorHouse } from "./petrichor-house";
import { parley } from "./parley";
import { popsmith } from "./popsmith";
import { saffronTable } from "./saffron-table";
import { samvaad } from "./samvaad";
import { saraab } from "./saraab";
import { slowWater } from "./slow-water";
import { sevrin } from "./sevrin";
import { quire } from "./quire";
import { staticBloom } from "./static-bloom";
import { studioFerro } from "./studio-ferro";
import { tevanzaResidence } from "./tevanza-residence";
import { tillo } from "./tillo";
import { tinyOrchard } from "./tiny-orchard";
import type { Site } from "./types";

export const sites: Record<string, Site> = {
  "aster-residences": aster,
  aurel,
  "barkwell-vets": barkwell,
  bytehook,
  "commit-school": commitSchool,
  "cover-drive": coverDrive,
  "saffron-table": saffronTable,
  "studio-ferro": studioFerro,
  "hotel-parasol": hotelParasol,
  "maison-noor": maisonNoor,
  halflight,
  kickfold,
  kindroom,
  karvane,
  "loom-and-lintel": loom,
  "long-sunday": longSunday,
  sevrin,
  "slow-water": slowWater,
  "static-bloom": staticBloom,
  quire,
  samvaad,
  saraab,
  fluxboard,
  popsmith,
  parley,
  "petrichor-house": petrichorHouse,
  "tevanza-residence": tevanzaResidence,
  tillo,
  darkfield,
  orbital,
  "palisade-security": palisadeSecurity,
  "tiny-orchard": tinyOrchard,
};

/** Address of a brand's file, changing whenever its content does. */
const versioned = (slug: string, file: string) => {
  const bytes = readFileSync(join(process.cwd(), "public", "sites", slug, file));
  return `/sites/${slug}/${file}?v=${createHash("sha1").update(bytes).digest("hex").slice(0, 8)}`;
};

/** How many pages a finished website has, or 0 while a template is still a single page. */
export const pageCount = (slug: string) => sites[slug]?.pages.length ?? 0;

export function sitePage(slug: string, path: string) {
  const site = sites[slug];
  const page = site?.pages.find((p) => p.path === path);
  if (!page) return null;
  const here = `href="/templates/${slug}/${path && `${path}/`}"`;
  return {
    title: page.title,
    html: site.shell(page).replaceAll(here, `${here} aria-current="page"`),
    css: versioned(slug, "site.css"),
    js: versioned(slug, "site.js"),
  };
}
