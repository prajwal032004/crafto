import type { Site, SitePage } from "./types";
import house from "../../public/sites/aster-residences/house.json";

const base = "/sites/aster-residences/";
const url = (path = "") => "/templates/aster-residences/" + (path ? path + "/" : "");
const nav = [["", "Residence"], ["plan", "Floor plans"], ["plot", "Plot study"], ["gallery", "Gallery"], ["details", "Details"], ["tour", "Walk through"]];
const views = [
  ["Living room", "living", "A double-height sitting area with a view up to the gallery."],
  ["Mezzanine", "mezzanine", "The piano and reading corner overlook the living space."],
  ["Exterior", "outside", "Two levels, a recessed terrace and a flat roof."],
  ["Bedroom 01", "primary", "A double bed, two bedside tables and a separate dressing space."],
  ["Bedroom 02", "twin", "Bunk beds, a single bed and a study desk beside the balcony."],
  ["Bedroom 03", "guest", "A third bedroom with a desk and direct terrace access."],
  ["Kitchen", "kitchen", "A central table sits between two runs of cabinetry."],
  ["Hall", "hall", "The circulation space links the lounge to the staircase."],
];
const link = (path: string, text: string) => `<a class="as-link" href="${url(path)}">${text}<span aria-hidden="true">↗</span></a>`;
const picture = (i: number) => `<img src="${base}${views[i][1]}.webp" alt="${views[i][0]} of the furnished model" loading="lazy">`;
const stage = (mode: string, label: string) => `<div class="as-stage" data-scene="${mode}" tabindex="0" role="region" aria-label="${label}">
  <img class="as-cover" src="${base}${mode === "tour" ? "living" : mode === "plan" ? "plan" : "exterior"}.webp" alt="${label}">
  <p class="as-loading" role="status">Preparing model</p>
</div>`;
const orbit = `<div class="as-orbit"><button data-spin="-1" aria-label="Rotate left">←</button><button data-reset>Reset</button><button data-spin="1" aria-label="Rotate right">→</button></div>`;
const gallery = (ids: number[]) => ids.map(i => `<a class="as-shot" href="${url("tour")}?view=${i}"><figure>${picture(i)}</figure><h3>${views[i][0]} <span>↗</span></h3><p>${views[i][2]}</p></a>`).join("");
const areas = (floor: number) => house.rooms.filter(r => r.floor === floor && r.name && r.name !== "Roof").map(r => {
  const area = Math.abs(r.points.reduce((s, [x,y], i, pts) => {
    const [u,v] = pts[(i+1) % pts.length];
    return s + x*v - u*y;
  }, 0)) / 2;
  return `<div><dt>${r.name.replace("#","0")}</dt><dd>${area.toFixed(1)} m²</dd></div>`;
}).join("");
const pages: SitePage[] = [
  { path: "", title: "Residence", html: `
    <section class="as-hero">${stage("hero","Three-dimensional exterior. Drag to orbit the house.")}
      <div class="as-caption"><p class="as-k">Private house &nbsp; / &nbsp; 03 bedrooms</p><h1>Aster <em>Residences</em></h1>
      ${link("tour","Enter the house")}</div>
      <div class="as-drag">Drag to orbit ${orbit}</div>
    </section>
    <section class="as-intro as-wrap"><p class="as-k">01 / Architecture</p><div><h2>Two floors around<br>a <em>single volume.</em></h2><p>The living room rises through both storeys. Upstairs, the gallery follows its open edge, connecting three bedrooms with a terrace and a piano nook.</p>${link("plan","Explore the plans")}</div></section>
    <div class="as-wrap as-grid">${gallery([0,1])}</div>
    <section class="as-end as-wrap"><h2>Will it fit <em>your site?</em></h2>${link("plot","Try the plot study")}</section>` },
  { path: "plan", title: "Floor plans", html: `
    <section class="as-work"><div class="as-view">${stage("plan","Furnished 3D cutaway floor plan")}${orbit}</div>
    <aside><p class="as-k">01 / Spatial index</p><h1>Floor <em>plans</em></h1>
    <div class="as-tabs"><button data-floor="0" aria-pressed="true">Ground</button><button data-floor="1" aria-pressed="false">Upper</button></div>
    <dl data-areas="0">${areas(0)}</dl><dl data-areas="1" hidden>${areas(1)}</dl>
    <p>Approximate areas from named floor polygons. Drag to orbit. Scroll over the plan to zoom.</p>${link("tour","Walk the rooms")}</aside></section>` },
  { path: "plot", title: "Plot study", html: `
    <section class="as-work"><div class="as-view">${stage("plot","Site footprint and boundary study")}${orbit}</div>
    <aside><p class="as-k">02 / Site planning</p><h1>Plot <em>study</em></h1>
    <p>Enter the dimensions of a rectangular site. The initial values are an editable example. The model stays at its original scale.</p>
    <form data-site>${[["width","Width (m)",22],["depth","Depth (m)",26],["margin","Boundary offset (m)",2]].map(([k,l,n]) => `<label>${l}<input type="number" name="${k}" value="${n}" min="${k==="margin"?0:5}" max="${k==="margin"?15:100}" required step="0.1"></label>`).join("")}
    <label>Building rotation<select name="angle">${[0,90,180,270].map(n => `<option value="${n}">${n}°</option>`).join("")}</select></label>
    <output aria-live="polite"></output><button type="reset">Reset dimensions</button></form>
    <p>Uses the outer envelope including roof and terrace. This study does not check planning regulations.</p></aside></section>` },
  { path: "tour", title: "Walk through", html: `
    <section class="as-tour">${stage("tour","First-person tour. Drag to look, use WASD or the arrow keys to walk and E to interact.")}
      <div class="as-top"><select aria-label="Jump to a room" data-room>${views.map(([name],i) => `<option value="${i}">${name}</option>`).join("")}</select>
        <button data-lock>Mouse look</button><button data-full aria-label="Toggle fullscreen">⛶</button></div>
      <div class="as-aim" aria-hidden="true"></div>
      <button class="as-use" hidden data-use></button>
      <div class="as-pad">${[["w","↑","Forward"],["a","←","Left"],["s","↓","Back"],["d","→","Right"]].map(([key,icon,label])=>`<button data-key="${key}" aria-label="${label}">${icon}</button>`).join("")}</div>
      <div class="as-help"><span>Drag to look · WASD to walk · E to interact · Esc to release</span><button data-reset>Reset view</button></div>
    </section>` },
  { path: "gallery", title: "Gallery", html: `<section class="as-wrap as-title"><p class="as-k">03 / Eight viewpoints</p><h1>Inside <em>Aster</em></h1><p>Each image comes from the furnished model. Select a view to start walking from that spot.</p></section><div class="as-wrap as-grid">${gallery([2,0,6,7,1,3,4,5])}</div>` },
  { path: "details", title: "Model details", html: `<section class="as-wrap as-title"><p class="as-k">04 / Project notes</p><h1>The <em>model</em></h1></section>
    <section class="as-wrap as-notes"><figure>${picture(2)}</figure><div>
      <h2>Design source</h2><p>Aster is a fictional presentation of <a href="https://www.sweethome3d.com/examples/3BedroomHouseWithMezzanine.sh3x">3 Bedroom House With Mezzanine</a> by Véronique Puybaret and Emmanuel Puybaret. The walkthrough is a rendering of their published design. It is not a scan, an as-built survey or a property listing.</p>
      <dl><div><dt>Bedrooms</dt><dd>03</dd></div><div><dt>Floor to floor</dt><dd>${house.levels[1]} m</dd></div><div><dt>Wall height</dt><dd>${house.walls[0][5].toFixed(2)} m</dd></div><div><dt>Placed objects</dt><dd>${house.items.length}</dd></div></dl>
      <h2>Adaptation</h2><p>Plans and furnishings © 2024 Space Mushrooms, Sweet Home 3D. Models by Emmanuel Puybaret, adapted under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Geometry converted for Three.js with new finishes, lighting, illustrative landscaping and interactive fittings. Sky and surface textures from <a href="https://polyhaven.com/">Poly Haven</a>.</p>
      ${link("plot","Study the footprint")}
    </div></section>` },
];

export const aster: Site = {
  pages,
  shell: ({path, html}) => `<div class="as" data-page="${path || "home"}"><header class="as-head">
    <a class="as-brand" href="${url()}"><span>✳</span> ASTER</a>
    <nav id="as-menu" aria-label="Aster Residences">${nav.map(([p,t])=>`<a href="${url(p)}">${t}</a>`).join("")}</nav>
    <button class="as-menu" aria-controls="as-menu" aria-expanded="false">Menu</button></header>
    ${html}
    <footer class="as-foot"><span>Aster Residences · Design study</span><a href="${url("details")}">Sweet Home 3D · Puybaret / CC BY 3.0 · Credits ↗</a></footer>
    </div>`,
};
