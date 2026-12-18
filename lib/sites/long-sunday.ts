import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/long-sunday/${page && `${page}/`}`;
const img = (name: string, alt: string, w: number, h: number, extra = `loading="lazy"`) =>
  `<img src="/sites/long-sunday/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;
const btn = (page: string, text: string, kind = "") => `<a class="ls-b ${kind}" href="${at(page)}">${text}</a>`;

type Piece = { id: string; name: string; kind: "Sit" | "Put" | "Hide" | "Light"; what: string; price: number; w: number; d: number; h: number; wall: string; cloth?: string; stay?: string; line: string; text: string; made: string };
const pieces: Piece[] = [
  { id: "nap", name: "Nap", kind: "Sit", what: "Lounge chair", price: 1480, w: 101, d: 119, h: 117, wall: "butter", cloth: "rust", stay: "4 h 10 min", line: "You will not finish the chapter.", text: "It leans back eleven degrees further than is polite. Nobody on the team has ever heard the end of the radio programme they sat down to.", made: "Pressed walnut, leather, a steel star that turns" },
  { id: "matinee", name: "Matinée", kind: "Sit", what: "Sofa", price: 2350, w: 219, d: 102, h: 79, wall: "blush", cloth: "moss", stay: "2 h 35 min", line: "One film long.", text: "The curve is there so that two people at the ends can see each other. The low end is for feet, or for a dog that has been told no.", made: "Beech frame, velvet, brass feet" },
  { id: "cup", name: "Second Cup", kind: "Sit", what: "Armchair", price: 890, w: 82, d: 99, h: 102, wall: "sage", cloth: "oat", stay: "1 h 20 min", line: "Wide arms, for a reason.", text: "The arms are eight centimetres across because that is a saucer. Buy two. A chair like this looks lonely by itself.", made: "Solid ash, loose cushions" },
  { id: "crumbs", name: "Crumbs", kind: "Put", what: "Round table", price: 640, w: 130, d: 130, h: 49, wall: "clay", line: "Nobody sits at the corner.", text: "Because there is none. The top is one piece of stone, so there is no gap for the toast to hide in.", made: "Honed stone on three steel ribbons" },
  { id: "feet", name: "Feet Up", kind: "Put", what: "Low table", price: 720, w: 120, d: 60, h: 39, wall: "dusk", line: "Yes, you may.", text: "We tested it with boots. The top is the same height as a sofa seat, minus one cushion, which is where your heels want to be.", made: "Oak, slate, patience" },
  { id: "reach", name: "Within Reach", kind: "Put", what: "Side table", price: 260, w: 55, d: 45, h: 55, wall: "bone", line: "For the glass you are about to put on the floor.", text: "Two shelves, no drawer. If it had a drawer you would never see that thing again.", made: "Solid oak" },
  { id: "sight", name: "Out of Sight", kind: "Hide", what: "Sideboard", price: 1960, w: 244, d: 52, h: 68, wall: "dusk", line: "Four minutes before the guests arrive.", text: "It is deep enough for a whole board game, a router, and everything that was on the table. The doors are slatted so the router still works.", made: "Walnut, oak slats, steel legs" },
  { id: "somewhere", name: "Somewhere", kind: "Hide", what: "Drawers and shelf", price: 1240, w: 114, d: 49, h: 188, wall: "sage", line: "It is in here. Somewhere.", text: "Four drawers for what you use, two shelves for what you like. They close by themselves, slowly, like someone leaving a library.", made: "Oak on a black steel ladder" },
  { id: "half", name: "Half Read", kind: "Hide", what: "Open shelf", price: 690, w: 108, d: 37, h: 156, wall: "blush", line: "With room for the next one.", text: "Nine squares. People fill seven with books and then stop, and put a plant in the eighth. The ninth is for post.", made: "Oak, three pale drawers" },
  { id: "dusk", name: "Dusk", kind: "Light", what: "Ceiling lamp", price: 340, w: 43, d: 43, h: 95, wall: "clay", line: "Never use the big light.", text: "It gives about as much light as two candles and a window at seven o'clock. Everyone looks well in it, including the room.", made: "Blown opal glass, brushed steel" },
];
const cloths: [string, string, string][] = [["rust", "Rust", "#a3401f"], ["moss", "Moss", "#57613a"], ["oat", "Oat", "#cdbb9b"], ["navy", "Midnight", "#1b2a4a"], ["rose", "Plaster rose", "#c98d80"], ["mustard", "Mustard", "#b9831c"], ["sky", "Wash blue", "#7d9bb5"], ["ink", "Ink", "#1d1c1e"]];
const walls: [string, string, string][] = [["butter", "Butter", "#e8c877"], ["blush", "Blush", "#dfaa98"], ["sage", "Sage", "#94a283"], ["dusk", "Dusk", "#39506a"], ["bone", "Bone", "#e6ddcd"], ["clay", "Clay", "#b86446"], ["plum", "Plum", "#5b3240"]];
const dots = (name: string, list: [string, string, string][], pick = list[0][0]) => `<div class="dots">${list.map(([v, l, c]) => `<label style="--c:${c}" title="${l}"><input type="radio" name="${name}" value="${v}" aria-label="${l}"${v === pick ? " checked" : ""}></label>`).join("")}</div>`;
const tile = (p: Piece) => `<a class="tile" href="${at("piece")}?p=${p.id}" data-kind="${p.kind}" data-w="${p.w}">${img(`p-${p.id}`, `${p.name}, ${p.what.toLowerCase()}`, 900, 900)}<span><b>${p.name}</b><i>${p.what}</i><em>${gbp(p.price)}</em></span></a>`;
const set = (still: string, alt: string) => `<div class="set" data-set>${img(still, alt, 1600, 1000, `fetchpriority="high" data-still`)}<p class="wait"><span>Opening the curtains</span> <b data-load>0</b>%</p></div>`;

const rooms = [
  { h: "Sit down.", p: "nap", t: "This is Nap. People get up from it after four hours and ten minutes, on average, and usually for food." },
  { h: "Feet up.", p: "matinee", t: "Matinée is one film long. The low end is for feet, or for a dog that has been told no." },
  { h: "Have another.", p: "cup", t: "The arms of Second Cup are eight centimetres wide, because that is a saucer." },
  { h: "Hide the rest.", p: "sight", t: "Out of Sight takes everything that was on the table. It takes four minutes, which is what you have." },
  { h: "Stay there.", p: "half", t: "Half Read has nine squares. Seven fill up with books, and nobody can explain the other two." },
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
${["/lib/three-kit.js", "/sites/long-sunday/room.js", "/sites/long-sunday/dress.js"].map((u) => `<link rel="modulepreload" href="${u}">`).join("")}${["lounge", "round", "lamp", "plant", "sofa", "tree-oak", "tree-aspen"].map((m) => `<link rel="preload" as="fetch" crossorigin="anonymous" href="/sites/long-sunday/${m}.glb">`).join("")}<section class="house" data-house><div class="pin">${set("home", "A cream house with a clay-tile roof in a garden, its five rooms behind tall windows")}<button class="sw" type="button" data-lamps aria-pressed="false"><i></i><span>Draw the curtains</span></button></div><div class="rooms"><article data-room="0" class="intro"><h1>Stay in.</h1><div><p>Ten pieces of furniture, and a house to keep them in. Scroll, and we will take the front off, one room at a time.</p></div></article>${rooms.map((r, i) => `<article data-room="${i + 1}"><h2>${r.h}</h2><div><p>${r.t}</p><a href="${at("piece")}?p=${r.p}">See ${pieces.find((p) => p.id === r.p)!.name}</a></div></article>`).join("")}</div></section>
<section class="stayed"><div><h2>We measure furniture in hours.</h2><p>Everybody tells you how wide a chair is. We lend ours to people for a month, with a small sensor under the seat, and ask how long they stayed in it.</p></div><ul>${[["A dining chair", 0.6, "35 min"], ["Second Cup", 1.33, "1 h 20"], ["Matinée", 2.58, "2 h 35"], ["Nap", 4.17, "4 h 10"], ["Nap, when it rains", 5.5, "5 h 30"]].map(([n, h, t]) => `<li style="--h:${h}"><span>${n}</span><i></i><b>${t}</b></li>`).join("")}</ul></section>
<section class="some"><header><h2>Ten pieces. That is all of them.</h2>${btn("pieces", "See the ten")}</header><div class="tiles">${["nap", "crumbs", "somewhere", "dusk"].map((id) => tile(pieces.find((p) => p.id === id)!)).join("")}</div></section>
<section class="try"><div><h2>Try it in your room first.</h2><p>Set the size of your room, pick a wall colour and drag the furniture about. It is drawn to the centimetre, so if it fits here, it fits there.</p>${btn("planner", "Open an empty room", "d")}</div>${img("planner", "A small green room seen from above with a sofa, a chair, a lamp and a plant in it", 1600, 1000)}</section>
<section class="back"><h2>If you keep getting up, send it back.</h2><p>You have a hundred Sundays. We collect it, we clean it, and it goes to somebody at a lower price with its history written underneath.</p></section>`,
  },
  {
    path: "pieces",
    title: "The ten pieces",
    html: `
<section class="all"><header><h1>The ten.</h1><form data-sift><div class="seg" role="group" aria-label="What is it for?">${["All", "Sit", "Put", "Hide", "Light"].map((k, i) => `<label><input type="radio" name="k" value="${i ? k : ""}"${i ? "" : " checked"}><span>${k === "Put" ? "Put things on" : k === "Hide" ? "Put things in" : k === "Sit" ? "Sit on" : k === "Light" ? "See by" : k}</span></label>`).join("")}</div><label class="gap">The gap I have is <output data-gap>250 cm</output><input type="range" name="w" min="40" max="250" value="250" step="5"></label></form></header><div class="tiles t3" data-tiles>${pieces.map(tile).join("")}</div><p class="none" data-none hidden>Nothing that small. A book on the floor is also a table.</p></section>`,
  },
  {
    path: "piece",
    title: "One piece",
    html: `
<section class="one"><div class="view">${set("p-nap", "The piece you picked, on a coloured backdrop")}<div class="marks" data-marks aria-hidden="true"><span></span><span></span><span></span></div><div class="tools"><button type="button" data-rule aria-pressed="false">Measure it</button><button type="button" data-pull aria-pressed="false" hidden>Open it</button><button type="button" data-lamps aria-pressed="false">Evening</button></div></div>
${pieces.map((p, i) => `<article data-piece="${p.id}" data-wall="${p.wall}" data-cloth="${p.cloth || ""}" data-size="${p.w},${p.d},${p.h}"${i ? " hidden" : ""}><p class="k">${p.what}</p><h1>${p.name}</h1><p class="l">${p.line}</p><p>${p.text}</p>${p.cloth ? `<fieldset><legend>Cloth <output></output></legend>${dots(`cloth-${p.id}`, cloths, p.cloth)}</fieldset>` : ""}<fieldset><legend>Against a wall in <output></output></legend>${dots(`wall-${p.id}`, walls, p.wall)}</fieldset><dl>${p.stay ? `<div><dt>People stay for</dt><dd>${p.stay}</dd></div>` : ""}<div><dt>Made of</dt><dd>${p.made}</dd></div><div><dt>Width, depth, height</dt><dd>${p.w} × ${p.d} × ${p.h} cm</dd></div></dl><div class="buy"><b>${gbp(p.price)}</b><button class="ls-b d" type="button" data-room-add="${p.id}">Put it in my room</button></div><p role="status"></p></article>`).join("")}</section>
<section class="with"><h2>Goes with</h2><div class="tiles" data-with>${pieces.map(tile).join("")}</div></section>`,
  },
  {
    path: "planner",
    title: "Your room",
    html: `
<section class="plan"><div class="view">${set("planner", "An empty room to fill")}<div class="held" data-held hidden><b></b><button type="button" data-turn>Turn</button><button type="button" data-drop>Take out</button><div data-recloth>${dots("recloth", cloths)}</div></div><p class="tip" data-tip>Drag the furniture. Drag the empty space to look around.</p></div>
<form data-plan><h1>Your room.</h1><div class="two"><label>Wide <output data-o="w">4.6 m</output><input type="range" name="w" min="2.6" max="6.4" step="0.1" value="4.6"></label><label>Deep <output data-o="d">3.8 m</output><input type="range" name="d" min="2.4" max="5.4" step="0.1" value="3.8"></label></div><fieldset><legend>Walls</legend>${dots("wall", walls, "sage")}</fieldset><label class="tickl"><input type="checkbox" name="eve"><span>Evening, lamps on</span></label>
<fieldset><legend>Put in</legend><div class="adds">${pieces.map((p) => `<button type="button" data-add="${p.id}">${img(`p-${p.id}`, "", 900, 900)}<span>${p.name}</span></button>`).join("")}<button type="button" data-add="plant">${img("p-plant", "", 900, 900)}<span>A plant</span></button></div></fieldset>
<div class="sum"><ul data-list></ul><p class="tot"><span>Altogether</span><b data-total>£0</b></p><p data-free></p><button class="ls-b" type="button" data-empty>Start again</button></div></form></section>`,
  },
  {
    path: "care",
    title: "Spills and repairs",
    html: `
<section class="spill"><h1>What did you spill?</h1><form data-spill><div class="big" role="group" aria-label="What was it?">${["Red wine", "Coffee", "Candle wax", "Ink", "Dog"].map((s, i) => `<label><input type="radio" name="s" value="${i}"${i ? "" : " checked"}><span>${s}</span></label>`).join("")}</div><div class="seg" role="group" aria-label="On what?">${["Velvet", "Leather", "Oak", "Stone"].map((s, i) => `<label><input type="radio" name="o" value="${i}"${i ? "" : " checked"}><span>${s}</span></label>`).join("")}</div></form><div class="ans" data-ans aria-live="polite"></div></section>
<section class="mend"><h2>Everything comes apart.</h2><div>${[["Covers", "Zips, hidden in the seam underneath. A new set costs about a fifth of the piece and arrives in nine days."], ["Legs", "One key fits all of them. It is taped under the seat, where you will find it in eleven years."], ["Wood", "Sand it, oil it, done. We will post you the oil, and the courage."], ["The star under Nap", "The bearing is from a bicycle. Any bicycle shop has one."]].map(([h, t]) => `<article><h3>${h}</h3><p>${t}</p></article>`).join("")}</div>${img("home-eve", "The blue room at night with the lamp on over a long sideboard", 1600, 1000)}</section>`,
  },
  {
    path: "visit",
    title: "Come and sit",
    html: `
<section class="visit"><div><h1>Come and sit.</h1><p>The shop is a house. Nobody will ask if you need help, because you will be asleep.</p><form data-visit><fieldset><legend>Which Sunday?</legend><div class="suns" data-suns></div></fieldset><fieldset><legend>For how long?</legend><div class="seg">${["An hour", "The afternoon", "Until you close"].map((l, i) => `<label><input type="radio" name="l" value="${l}"${i === 1 ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset><div class="two"><label>Name<input name="name" required autocomplete="name"></label><label>Email<input type="email" required autocomplete="email"></label></div><label>What do you take in your tea?<input name="tea" placeholder="Milk, no sugar"></label><button class="ls-b d" type="submit">Keep me a chair</button><p role="status"></p></form></div>${img("home-sage", "Two oat-coloured armchairs facing each other in a green room", 1600, 1000)}</section>
<section class="where">${[["The house", "9 Orchard Row, Frome", "Sundays only, ten until the light goes"], ["The workshop", "Behind the house", "Ring the bell. They cannot hear you over the saw."], ["The post", "hello@longsunday.example", "Answered on Mondays, slowly"]].map(([h, a, t]) => `<div><h2>${h}</h2><p>${a}</p><p>${t}</p></div>`).join("")}</section>`,
  },
];

/** The menu is the floor plan of the house. */
const plan = [["", "Home", 0], ["pieces", "The ten", 1], ["planner", "Your room", 2], ["care", "Spills", 3], ["visit", "Come and sit", 4]] as const;

export const longSunday: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="ls" data-page="${path || "home"}">
  <script type="application/json" data-pieces>${JSON.stringify(pieces.map(({ id, name, price, w, d, cloth }) => ({ id, name, price, w, d, cloth })))}</script>
  <a class="ls-logo" href="${at()}" aria-label="Long Sunday, home">Long<br>Sunday</a>
  <nav class="ls-nav" aria-label="Long Sunday">${plan.map(([p, l]) => `<a href="${at(p)}"><span>${l}</span></a>`).join("")}</nav>
  ${html}
  <footer class="ls-foot"><p class="bye">See you Sunday.</p><div><p>9 Orchard Row, Frome<br>Open on Sundays, until the light goes</p><p class="fine">Concept design by Tevanza. Long Sunday is a fictional shop and nothing here is for sale. 3D furniture, plant, vases and books by Poly Haven, CC0. Velvet sofa by Eric Chadwick, Wayfair, for the Khronos Group, CC BY 4.0, with its cloth recoloured.</p></div></footer>
</div>`,
};
