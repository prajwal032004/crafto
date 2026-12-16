import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/studio-ferro/${page && `${page}/`}`;
const pic = (name: string, alt: string, w = 1024, h = 683, extra = `loading="lazy"`) =>
  `<img src="/sites/studio-ferro/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;

type Project = { no: string; name: string; place: string; year: number; kind: string; state: string; area: string; img: string; alt: string };
const projects: Project[] = [
  { no: "41", name: "Gate House", place: "Alibag", year: 2025, kind: "House", state: "Built", area: "310 m²", img: "gate", alt: "Timber slats meeting raw concrete at a sharp angle" },
  { no: "39", name: "Canopy Station", place: "Kochi", year: 2024, kind: "Public", state: "Built", area: "1,150 m²", img: "canopy", alt: "A thin curved concrete roof over a tiled entrance" },
  { no: "37", name: "Well Pavilion", place: "Ahmedabad", year: 2024, kind: "Public", state: "Built", area: "420 m²", img: "well", alt: "Looking up through a round concrete well to the sky" },
  { no: "36", name: "Ten Terraces", place: "Pune", year: 2023, kind: "Housing", state: "Built", area: "8,900 m²", img: "terrace", alt: "An apartment block of stepped white terraces" },
  { no: "34", name: "Scale Hall", place: "Chennai", year: 2023, kind: "Culture", state: "On site", area: "3,400 m²", img: "scales", alt: "A curving wall of overlapping metal scales" },
  { no: "31", name: "Court House", place: "Goa", year: 2022, kind: "House", state: "Built", area: "265 m²", img: "court", alt: "A low pale house behind tall grass" },
  { no: "28", name: "Helix Library", place: "Bhopal", year: 2021, kind: "Culture", state: "Built", area: "2,050 m²", img: "helix", alt: "A white spiral stair seen from above" },
  { no: "24", name: "Brick Cube", place: "Nashik", year: 2020, kind: "House", state: "Built", area: "180 m²", img: "cube", alt: "A plain brick cube of a house on a lawn" },
  { no: "22", name: "Ramp Nine", place: "Mumbai", year: 2019, kind: "Public", state: "Drawing", area: "6,200 m²", img: "ramp", alt: "Curved concrete parking ramps stacked above each other" },
];

/** Plan of the Gate House. Rooms are the interactive part. */
const rooms = [
  ["entry", "Entry", "A 1.1 m gap between two walls. You turn sideways with shopping bags, and that is deliberate: the house begins by slowing you down.", "M60 250h90v110H60z", "14 m²"],
  ["court", "Court", "Open to the sky. Rain falls through the middle of the house and drains to a tank under the stone.", "M150 130h190v150H150z", "46 m²"],
  ["kitchen", "Kitchen", "One nine-metre counter, cast in place with the wall. The same pour, the same afternoon.", "M340 60h300v130H340z", "52 m²"],
  ["living", "Living room", "The ceiling drops to 2.4 m at the edge, so the sea is the tallest thing in the room.", "M340 190h300v170H340z", "71 m²"],
  ["sleep", "Bedrooms", "Three rooms behind timber screens. They open completely from October to March.", "M150 280h190v180H150z", "64 m²"],
  ["bath", "Bath", "Lit from above through a slot 180 mm wide. At noon, for eleven minutes, it draws a line on the floor.", "M60 360h90v100H60z", "18 m²"],
] as const;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<h1 class="sf-sr">Studio Ferro, architects</h1>
<section class="sf-lead" data-x>
  <div class="strip" data-strip>
    <figure class="w1">${pic("canopy", projects[1].alt, 1920, 1281, "")}<figcaption><a href="${at("projects")}">39 Canopy Station, Kochi</a></figcaption></figure>
    <div class="say"><p data-cut>We make buildings from four things: concrete, timber, water and the hour of the day.</p></div>
    <figure class="w2">${pic("gate", projects[0].alt, 1920, 1280)}<figcaption><a href="${at("gate-house")}">41 Gate House, Alibag</a></figcaption></figure>
    <figure class="w3">${pic("well", projects[2].alt, 1920, 1281)}<figcaption><a href="${at("projects")}">37 Well Pavilion, Ahmedabad</a></figcaption></figure>
    <div class="say"><p data-cut>Nine people. Two or three projects a year. Every drawing is signed by whoever drew it.</p></div>
    <figure class="w1">${pic("scales", projects[4].alt, 1920, 1280)}<figcaption><a href="${at("projects")}">34 Scale Hall, Chennai</a></figcaption></figure>
    <figure class="w3">${pic("helix", projects[6].alt, 1920, 1280)}<figcaption><a href="${at("projects")}">28 Helix Library, Bhopal</a></figcaption></figure>
  </div>
</section>
<section class="sf-now"><h2>On the boards</h2>
  <ol><li><span>Scale Hall, Chennai</span><span>Facade going up. Panel 212 of 640.</span><i style="--p:33%"></i></li>
  <li><span>Ferry shelter, Panjim</span><span>Waiting for the tide survey.</span><i style="--p:15%"></i></li>
  <li><span>House for a cellist, Shillong</span><span>Structure finished. Glass in January.</span><i style="--p:70%"></i></li></ol></section>
<section class="sf-go"><a href="${at("projects")}">All projects</a><a href="${at("studio")}">The studio</a><a href="${at("contact")}">Start a building</a></section>`,
  },
  {
    path: "projects",
    title: "Projects",
    html: `
<section class="sf-index">
  <div class="top"><h1>Projects</h1><div class="sort" role="group" aria-label="Show projects by type">${["All", "House", "Housing", "Public", "Culture"].map((k, i) => `<button type="button" data-kind="${k}" aria-pressed="${!i}">${k}</button>`).join("")}</div></div>
  <table><thead><tr>${[["no", "No."], ["name", "Project"], ["place", "Place"], ["kind", "Type"], ["area", "Area"], ["state", "State"], ["year", "Year"]].map(([k, l]) => `<th scope="col" ${k === "no" ? `aria-sort="descending"` : ""}><button type="button" data-sort="${k}">${l}</button></th>`).join("")}</tr></thead>
  <tbody>${projects.map((p) => `<tr data-kind-of="${p.kind}" data-img="${p.img}"><td data-k="no">${p.no}</td><th scope="row" data-k="name">${p.no === "41" ? `<a href="${at("gate-house")}">${p.name}</a>` : p.name}<span class="peek">${pic(p.img, p.alt)}</span></th><td data-k="place">${p.place}</td><td data-k="kind">${p.kind}</td><td data-k="area">${p.area}</td><td data-k="state">${p.state}</td><td data-k="year">${p.year}</td></tr>`).join("")}</tbody></table>
  <div class="viewer" aria-hidden="true">${projects.map((p, i) => `<img src="/sites/studio-ferro/${p.img}.webp" alt="" loading="lazy" data-view="${p.img}" ${i ? "" : `class="on"`}>`).join("")}</div>
</section>`,
  },
  {
    path: "gate-house",
    title: "Gate House",
    html: `
<article class="sf-case">
  <header><h1>Gate House</h1><dl><div><dt>No.</dt><dd>41</dd></div><div><dt>Place</dt><dd>Alibag, Maharashtra</dd></div><div><dt>Area</dt><dd>310 m²</dd></div><div><dt>Built</dt><dd>2023 to 2025</dd></div></dl></header>
  <figure class="full" data-wipe>${pic("gate", projects[0].alt, 1920, 1280, "")}</figure>
  <p class="big">A wall of burnt timber leans on a wall of concrete. The house is what happens in the gap.</p>
  <section class="plan" aria-label="Plan of the Gate House">
    <svg viewBox="40 40 620 440" role="group" aria-label="Floor plan. Choose a room.">
      <g class="grid" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<path d="M${60 + i * 52} 44v432"/>`).join("")}</g>
      ${rooms.map(([id, name, , d, area], i) => `<g class="room ${i ? "" : "on"}" data-room="${id}" tabindex="0" role="button" aria-pressed="${!i}" aria-label="${name}, ${area}"><path d="${d}"/></g>`).join("")}
      <g class="walls" aria-hidden="true"><path data-line d="M60 250V460H340V360H640V60H340V130H150V250H60"/><path data-line d="M150 250V460M340 130V250M340 290V360M150 280H300M340 190H520M60 360H110"/><path data-line class="lean" d="M40 480L350 44"/></g>
    </svg>
    <div class="note" aria-live="polite">${rooms.map(([id, name, text, , area], i) => `<div data-note="${id}" ${i ? "hidden" : ""}><h2>${name}</h2><p>${text}</p><p class="m">${area}</p></div>`).join("")}</div>
  </section>
  <div class="pair"><figure data-wipe>${pic("cast", "Board-marked concrete cast in slanting strips", 960, 640)}<figcaption>Board-marked concrete. The boards became the kitchen shelves.</figcaption></figure><figure data-wipe>${pic("stairs", "A broad concrete stair beside a panelled wall", 1920, 1280)}<figcaption>Eleven steps down to the tank.</figcaption></figure></div>
  <section class="spec"><h2>What it is made of</h2><dl><div><dt>Walls</dt><dd>Lime concrete, 300 mm, unpainted</dd></div><div><dt>Screens</dt><dd>Charred teak from a demolished mill</dd></div><div><dt>Floor</dt><dd>Local basalt, laid dry</dd></div><div><dt>Cooling</dt><dd>Cross-draught, one ceiling fan per room</dd></div><div><dt>Water</dt><dd>38,000 litre rain tank</dd></div></dl></section>
  <a class="next" href="${at("projects")}">Back to all projects</a>
</article>`,
  },
  {
    path: "studio",
    title: "Studio",
    html: `
<section class="sf-studio"><h1>We would rather draw it again than explain it</h1>
  <figure data-wipe>${pic("prow", "The corner of a concrete tower rising like the bow of a ship", 1024, 683, "")}<figcaption>We photograph every corner before we believe it.</figcaption></figure>
  <div class="cols"><p>Studio Ferro began in 2011 in a former iron shed in Pune, which explains the name and the draught. We are nine architects, one carpenter and a kettle.</p><p>We take on two or three buildings a year so that the people who draw them can also stand on site in the rain. We do not enter competitions, and we do not design anything we have not walked around at six in the morning.</p></div></section>
<section class="sf-way"><h2>How a building goes</h2><ol>
  <li><b>Walk</b><span>2 weeks</span><p>We visit the site at dawn, noon and night, and write down what it already does well.</p></li>
  <li><b>Draw</b><span>3 to 5 months</span><p>Pencil first. You get one scheme that we believe in, not three to choose from.</p></li>
  <li><b>Model</b><span>6 weeks</span><p>Card at 1:50, then one corner at full size in the yard. You can lean on it.</p></li>
  <li><b>Build</b><span>14 to 30 months</span><p>One of us is on site every week until the keys are yours.</p></li>
  <li><b>Return</b><span>Every year</span><p>We come back for a cup of tea and a list of what is sticking, leaking or loved.</p></li></ol></section>
<section class="sf-hall"><figure data-wipe>${pic("steps", "Horizontal white fins climbing against a black sky", 1024, 683)}</figure></section>`,
  },
  {
    path: "contact",
    title: "Contact",
    html: `
<section class="sf-contact"><h1>Tell us about the ground</h1>
  <form data-brief>
    <p class="line">We have <select name="site" aria-label="Site"><option>a plot</option><option>an old building</option><option>an idea and no land</option></select> in <input name="place" aria-label="Place" placeholder="town or city" required size="14">, about <select name="size" aria-label="Size"><option>200 m²</option><option>500 m²</option><option>2,000 m²</option><option>more than that</option></select>. We would like it to become <select name="what" aria-label="Purpose"><option>a home</option><option>homes for several families</option><option>a public place</option><option>something we cannot name yet</option></select>, and we hope to start <select name="when" aria-label="Start"><option>this year</option><option>next year</option><option>when it is ready</option></select>. Write to <input name="mail" type="email" aria-label="Email" placeholder="your email" required size="18">.</p>
    <button type="submit">Send this brief</button><p role="status"></p></form>
  <address><p>The Iron Shed<br>Lane 7, Koregaon Park<br>Pune 411001</p><p>Open to visitors on the first Friday of the month, 4 to 7 PM. Come and see the models.</p></address></section>`,
  },
];

const nav = [["", "Home"], ["projects", "Projects"], ["gate-house", "Gate House"], ["studio", "Studio"], ["contact", "Contact"]];

export const studioFerro: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="sf" data-page="${path || "home"}">
  <header class="sf-side"><a class="id" href="${at()}" aria-label="Studio Ferro, home"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 4h52v14H20v10h28v13H20v15H4z"/></svg></a>
    <nav aria-label="Studio Ferro">${nav.map(([p, l], i) => `<a href="${at(p)}"><span>${i}</span>${l}</a>`).join("")}</nav></header>
  <div class="sf-sheet">${html}
  <footer class="sf-foot"><p>Studio Ferro</p><p>Lane 7, Koregaon Park, Pune</p><p>Concept design by Tevanza. Fictional practice. Buildings shown are public-domain photographs, not its work.</p></footer></div>
</div>`,
};
