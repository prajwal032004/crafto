/**
 * Building blocks for the concept websites. Everything returns plain HTML, rendered once at
 * build time. Looks live in app/templates/[slug]/kit.css, movement in TemplateMotion.tsx.
 *
 * Copy shorthand: *word* is the accent style, | is a line break.
 */
import { motifs, type Motif } from "./motifs";

export type Theme = {
  /** Display font, body font: keys of app/templates/[slug]/fonts.ts */
  f: [string, string];
  /** Background, text, accent, second accent */
  c: [string, string, string, string];
  /** Headline size in vw on desktop, and on phones */
  hs?: number;
  hm?: number;
  weight?: number;
  track?: number;
  lead?: number;
  upper?: boolean;
  italic?: boolean;
  radius?: number;
  look?: "line" | "soft" | "block" | "glass" | "print";
  nav?: "bar" | "center" | "pill";
  fx?: "lines" | "chars" | "words" | "blur" | "skew" | "zoom";
};

/* ---------- Colour: text always stays readable on its surface ---------- */
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
/** Moves `color` towards `toward` until it reads on `surface`. */
const legible = (color: string, surface: string, toward: string, min = 4.6) => {
  for (let t = 0; t < 1; t += 0.05) {
    const c = mix(color, toward, t);
    if (contrast(c, surface) >= min) return c;
  }
  return toward;
};
const textOn = (surface: string, a: string, b: string) => {
  const best = contrast(a, surface) >= contrast(b, surface) ? a : b;
  if (contrast(best, surface) >= 4.6) return best;
  return contrast("#0b0b0b", surface) > contrast("#ffffff", surface) ? "#0b0b0b" : "#ffffff";
};

/** One surface: its background, text, quiet text, card, and accent in a readable shade. */
const surface = (p: string, bg: string, fg: string, ac: string, card = mix(bg, fg, 0.065)) => {
  return [
    `--${p}bg:${bg}`,
    `--${p}fg:${fg}`,
    `--${p}card:${card}`,
    `--${p}mut:${legible(legible(mix(fg, bg, 0.34), card, fg, 4.8), bg, fg, 4.8)}`,
    `--${p}at:${legible(ac, card, fg)}`,
    // Headline accents are large, so they can stay closer to the true colour
    `--${p}ht:${legible(ac, bg, fg, 3.1)}`,
  ].join(";");
};

/** Rough letter width of the fonts that are far from average, to size the name in the footer. */
const widths: Record<string, number> = {
  unbounded: 0.82, climate: 0.98, krona: 0.86, michroma: 0.84, bowlby: 0.8, dela: 0.74, gasoek: 0.74,
  syne: 0.76, martian: 0.66, alfaslab: 0.68, caprasimo: 0.64, chonburi: 0.66, anybody: 0.66,
  bigshoulders: 0.42, bebas: 0.4, oswald: 0.47, instrument: 0.43, italiana: 0.48, caslon: 0.46,
};

const vars = (t: Theme) => {
  const [bg, fg, accent, ac2] = t.c;
  const on = textOn(accent, bg, fg);
  // Accents work as full backgrounds too, so shift them slightly if their text needs it.
  const away = luminance(on) > 0.3 ? "#000000" : "#ffffff";
  const ac = legible(accent, on, away, 4.9);
  return [
    surface("a-", bg, fg, ac),
    // Where the accent is the ink colour, dark sections borrow the second accent
    surface("b-", fg, bg, contrast(ac, fg) < 1.5 ? ac2 : ac),
    surface("c-", ac, on, on, mix(ac, away, 0.09)),
    `--ac:${ac};--ac2:${ac2};--on:${on};--on2:${textOn(ac2, bg, fg)};--base:${bg};--ink:${fg}`,
    `--fd:var(--f-${t.f[0]});--fb:var(--f-${t.f[1]})`,
    `--hs:${t.hs ?? 7};--hm:${t.hm ?? 12.5};--dw:${t.weight ?? 400};--dt:${t.track ?? -0.02}em`,
    `--dl:${t.lead ?? 1};--dc:${t.upper ? "uppercase" : "none"};--r:${t.radius ?? 0}px`,
    `--em:${t.italic ? "italic" : "inherit"}`,
  ].join(";");
};

/* ---------- Text ---------- */
const rich = (s: string) => s.replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\|/g, "<br>");
const btn = (s: string, kind = "") => `<a class="btn ${kind}" href="#end"><span>${s}</span></a>`;
const head = (title: string, intro = "") =>
  `<div class="hd"><h2 data-t>${rich(title)}</h2>${intro ? `<p data-r>${intro}</p>` : ""}</div>`;

/** fit: "slice" fills its space, "meet" shows everything. Prefix an anchor such as xMidYMax to choose the crop. */
export const svg = (w: number, h: number, inner: string, fit = "slice") =>
  `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit.includes(" ") ? fit : `xMidYMid ${fit}`}" aria-hidden="true">${inner}</svg>`;

export const tile = (motif: Motif, i = 0) =>
  `<div class="mo m${i % 4}">${svg(200, 200, motifs[motif], "meet")}</div>`;

/** Repeats a drawing n times, for patterns and rows of things. */
export const times = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");

/* ---------- Opening screen ---------- */
export type HeroLayout =
  | "split" | "flip" | "full" | "center" | "mega" | "frame"
  | "poster" | "arch" | "orbit" | "diag" | "side" | "ledger";

type Hero = {
  k: string;
  t: string;
  p: string;
  b: [string, string?];
  art: string;
  /** Short facts shown with the opening screen */
  x?: string[];
};
export const hero = (layout: HeroLayout, h: Hero) => `
<section class="s hero h-${layout}" id="start">
  <div class="h-art">${h.art}</div>
  <div class="h-copy">
    <p class="kick" data-h>${h.k}</p>
    <h1 data-t>${rich(h.t)}</h1>
    <div class="h-foot"><p data-h>${h.p}</p><div class="btns" data-h>${btn(h.b[0])}${
      h.b[1] ? `<a class="btn quiet" href="#s1"><span>${h.b[1]}</span></a>` : ""
    }</div>${h.x ? `<ul class="facts" data-h>${h.x.map((f) => `<li>${f}</li>`).join("")}</ul>` : ""}</div>
  </div>
</section>`;

/* ---------- Sections ---------- */
type Tone = "" | "alt" | "ac";
export type Section = { label: string; html: (id: string) => string };
const section = (kind: string, label: string, tone: Tone, html: string): Section => ({
  label,
  html: (id) => `<section class="s ${kind} ${tone}"${id ? ` id="${id}"` : ""}>${html}</section>`,
});

/** A statement that fills in as you scroll */
export const words = (label: string, text: string, tone: Tone = "") =>
  section("words", label, tone, `<p data-fill>${rich(text)}</p>`);

export const cards = (
  label: string, title: string, items: [string, string, string, Motif?][], tone: Tone = "", intro = "",
) =>
  section("cards", label, tone, `${head(title, intro)}<div class="grid n${items.length}">${items
    .map(([t, d, m, motif], i) =>
      `<article class="card" data-r>${motif ? tile(motif, i) : `<b class="no">${i + 1}</b>`}<h3>${t}</h3><p>${d}</p><span class="tag">${m}</span></article>`)
    .join("")}</div>`);

export const menu = (
  label: string, title: string, items: [string, string, string][], tone: Tone = "", intro = "",
) =>
  section("menu", label, tone, `${head(title, intro)}<div class="rows">${items
    .map(([n, d, p]) => `<div class="row" data-r><h3>${n}<i></i><span>${p}</span></h3><p>${d}</p></div>`)
    .join("")}</div>`);

/** Panels that travel sideways while the page scrolls down */
export const pan = (label: string, title: string, items: [string, string, Motif][], tone: Tone = "") =>
  section("pan", label, tone, `<div class="stick">${head(title)}<div class="rail" tabindex="0" role="group" aria-label="${label}"><div class="track">${items
    .map(([t, d, m], i) =>
      `<article class="panel">${tile(m, i)}<div><b>${String(i + 1).padStart(2, "0")}</b><h3>${t}</h3><p>${d}</p></div></article>`)
    .join("")}</div></div></div>`);

export const steps = (label: string, title: string, items: [string, string][], tone: Tone = "") =>
  section("steps", label, tone, `${head(title)}<ol>${items
    .map(([t, d], i) => `<li data-r><b>${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`)
    .join("")}</ol>`);

export const table = (label: string, title: string, rows: string[][], tone: Tone = "", intro = "") => {
  const [top, ...rest] = rows;
  return section("sched", label, tone, `${head(title, intro)}<div class="wrap" tabindex="0" role="group" aria-label="${label}"><table data-r><thead><tr>${top
    .map((c) => `<th scope="col">${c}</th>`)
    .join("")}</tr></thead><tbody>${rest
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td>${rich(c)}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`)
    .join("")}</tbody></table></div>`);
};

export const plans = (
  label: string, title: string, items: [string, string, string, string[]][], tone: Tone = "", intro = "",
) =>
  section("plans", label, tone, `${head(title, intro)}<div class="grid n${items.length}">${items
    .map(([n, p, u, list], i) =>
      `<article class="plan${i === 1 ? " hot" : ""}" data-r><h3>${n}</h3><p class="price">${p}<small>${u}</small></p><ul>${list
        .map((l) => `<li>${l}</li>`)
        .join("")}</ul>${btn("Choose " + n, i === 1 ? "" : "quiet")}</article>`)
    .join("")}</div>`);

export const faq = (label: string, title: string, items: [string, string][], tone: Tone = "") =>
  section("faq", label, tone, `${head(title)}<div class="qs">${items
    .map(([q, a], i) => `<details name="faq"${i ? "" : " open"} data-r><summary>${q}</summary><p>${a}</p></details>`)
    .join("")}</div>`);

export const shop = (
  label: string, title: string, items: [string, string, Motif, string?][], tone: Tone = "", intro = "",
) =>
  section("shop", label, tone, `${head(title, intro)}<div class="grid n${items.length}">${items
    .map(([n, p, m, tag], i) =>
      `<article class="prod" data-r>${tag ? `<span class="badge">${tag}</span>` : ""}${tile(m, i)}<div><h3>${n}</h3><span>${p}</span><button type="button" data-add aria-label="Add ${n} to bag">Add</button></div></article>`)
    .join("")}</div>`);

export const index = (label: string, title: string, rows: [string, string, string][], tone: Tone = "") =>
  section("index", label, tone, `${head(title)}<ul>${rows
    .map(([a, b, c], i) => `<li data-r><i>${String(i + 1).padStart(2, "0")}</i><h3>${a}</h3><span>${b}</span><span>${c}</span></li>`)
    .join("")}</ul>`);

/** Five tiles of mixed sizes. The first carries a drawing. */
export const bento = (
  label: string, title: string, motif: Motif, items: [string, string][], tone: Tone = "",
) =>
  section("bento", label, tone, `${head(title)}<div class="cells">${items
    .map(([t, d], i) => `<article data-r>${i ? "" : tile(motif, 0)}<div><h3>${rich(t)}</h3><p>${d}</p></div></article>`)
    .join("")}</div>`);

export const duo = (
  label: string, title: string, text: string, points: string[], motif: Motif, tone: Tone = "", i = 0,
) =>
  section("duo", label, tone, `<div class="pic" data-r>${tile(motif, i)}</div><div><h2 data-t>${rich(title)}</h2><p data-r>${text}</p><ul>${points
    .map((p) => `<li data-r>${p}</li>`)
    .join("")}</ul></div>`);

export const ticker = (items: string[], tone: Tone = "ac"): Section =>
  section("ticker", "", tone, `<div data-mq>${times(2, (n) =>
    `<p${n ? ' aria-hidden="true"' : ""}>${[...items, ...items].map((t) => `<span>${t}</span>`).join("")}</p>`)}</div>`);

/** Closing section: a plain invitation, or a small booking form when there are choices. */
export const end = (
  label: string, title: string, text: string, button: string, tone: Tone = "ac", choices: [string, string[]][] = [],
): Section =>
  section(`end${choices.length ? " book" : ""}`, label, tone, `<div><h2 data-t>${rich(title)}</h2><p data-r>${text}</p></div>${
    choices.length
      ? `<form data-demo data-r>${choices
          .map(([l, options], g) =>
            `<fieldset><legend>${l}</legend>${options
              .map((o, i) => `<label><input type="radio" name="g${g}"${i ? "" : " checked"}><span>${o}</span></label>`)
              .join("")}</fieldset>`)
          .join("")}<button class="btn" type="submit"><span>${button}</span></button><p role="status"></p></form>`
      : `<div><button class="btn" type="button" data-demo><span>${button}</span></button><p role="status"></p></div>`
  }`);

/* ---------- The whole page ---------- */
export function build(name: string, theme: Theme, place: string, opening: string, sections: Section[]) {
  const mark = Math.min(17, 88 / (name.length * (widths[theme.f[0]] ?? 0.58))).toFixed(1);
  const last = sections.length - 1;
  let n = 0;
  const links: string[] = [];
  const body = sections.map((s, i) => {
    const id = i === last ? "end" : s.label ? `s${++n}` : "";
    if (id && i !== last) links.push(`<a href="#${id}">${s.label}</a>`);
    return s.html(id);
  });
  const shopping = sections.some((s) => s.html("").includes("data-add"));
  const [first, ...rest] = name.split(" ");

  return `<div class="tpl kit look-${theme.look ?? "line"} nav-${theme.nav ?? "bar"}${contrast(theme.c[2], theme.c[0]) < 2.2 ? " marker" : ""}" data-fx="${theme.fx ?? "lines"}" style="${vars(theme)};--fw:${mark}">
<nav aria-label="${name}"><a class="brand" href="#start">${first}${rest.length ? ` <em>${rest.join(" ")}</em>` : ""}</a><div class="links">${links
    .slice(0, 4)
    .join("")}</div><div class="nav-end">${shopping ? `<span class="bag" role="status">Bag (<b data-bag>0</b>)</span>` : ""}${btn(sections[last].label)}</div></nav>
${opening}${body.join("\n")}
<footer class="s"><b aria-hidden="true">${name}</b><div><span>${place}</span><span>Concept design by Tevanza. Fictional brand.</span></div></footer>
</div>`;
}
