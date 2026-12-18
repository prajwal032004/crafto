import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/sevrin/${page && `${page}/`}`;
const img = (name: string, alt: string, w = 1600, h = 1000, extra = `loading="lazy"`) =>
  `<img src="/sites/sevrin/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" onerror="this.style.visibility='hidden'" ${extra}>`;
/** A 3D area: the still photograph until the watch is ready, and how far along it is. Phones get a still made at phone size, framed the way the phone camera frames it. */
const stage = (still: string, alt: string, label: string) =>
  `<div class="stage" data-stage role="img" aria-label="${label}"><picture><source media="(max-width: 47.49rem)" srcset="/sites/sevrin/${still}-m.webp" width="780" height="1400">${img(still, alt, 1600, 1000, `fetchpriority="high" data-still`)}</picture><p class="wait" aria-hidden="true"><span>Winding</span> <b data-load>0</b>%</p></div>`;

const metals: [string, string, string][] = [["steel", "Steel", "#c3c6c9"], ["ti", "Titanium", "#a9acaf"], ["rose", "Rose gold", "#e0a68c"], ["titan", "Black titanium", "#2e2f33"]];
const dials: [string, string, string][] = [["slate", "Slate", "#4b525b"], ["glacier", "Glacier", "#dcdcd8"], ["forest", "Forest", "#2f6049"], ["tide", "Tide", "#2c5390"], ["salmon", "Salmon", "#e7a58a"], ["ink", "Ink", "#1f2024"], ["alpine", "Alpine green", "#25633f"], ["fume", "Green fumé", "radial-gradient(circle at 50% 45%,#6fb480,#2c5a39 55%,#030805)"], ["graphite", "Graphite", "#3c3e43"]];
const straps: [string, string, string][] = [["ink", "Ink calf", "#1a191c"], ["cognac", "Cognac calf", "#7b3d1a"], ["smoke", "Smoke suede", "#615b55"], ["olive", "Olive calf", "#434a2b"], ["bracelet", "Three-link bracelet", "linear-gradient(90deg,#8d9196,#e3e5e7 45%,#8d9196)"]];
/** The collection, mirrored from public/sites/sevrin/watch.js MODELS. */
type Model = { id: string; name: string; mm: number; metal: string; dial: string; bezel: string; strap: string; price: number; c: string; line: string };
const models: Model[] = [
  { id: "meridian", name: "Meridian 39 GMT", mm: 39, metal: "Steel", dial: "Slate sunburst", bezel: "Ceramic 24-hour, two-tone", strap: "Ink calf", price: 7900, c: "#4b525b", line: "The one on the first page. A second time zone and a bezel that knows day from night." },
  { id: "alpen", name: "Alpenglas 38", mm: 38, metal: "Steel", dial: "Alpine green sunburst", bezel: "Polished", strap: "Three-link bracelet", price: 6900, c: "#25633f", line: "Green the way a pine forest is green at four in the afternoon. Turn it and the dial goes from emerald to nearly black." },
  { id: "verdure", name: "Verdure 37 Fumé", mm: 37, metal: "Rose gold", dial: "Green fumé", bezel: "Polished", strap: "Cognac calf", price: 19800, c: "radial-gradient(circle at 50% 45%,#6fb480,#2c5a39 55%,#030805)", line: "Bright in the middle and nearly black at the edge, like a bottle held up to a window. Gold, no date, no hurry." },
  { id: "abysse", name: "Abysse 42 Diver", mm: 42, metal: "Steel", dial: "Tide blue sunburst", bezel: "Blue ceramic, 60 minutes", strap: "Three-link bracelet", price: 8400, c: "#2c5390", line: "A blue ceramic bezel that only turns one way, so a mistake can only make the dive shorter." },
  { id: "salon", name: "Salon 36", mm: 36, metal: "Steel", dial: "Salmon", bezel: "Polished", strap: "Smoke suede", price: 6200, c: "#e7a58a", line: "Pink, small and thin. Made for cuffs, long dinners and people who arrive early." },
  { id: "nocturne", name: "Nocturne 40 GMT", mm: 40, metal: "Steel", dial: "Ink black", bezel: "Ceramic 24-hour, wine and black", strap: "Three-link bracelet", price: 9200, c: "#1f2024", line: "Black dial, wine and black bezel. For overnight flights, and for the people waiting at the other end." },
  { id: "arete", name: "Arête Ti 40", mm: 40, metal: "Titanium", dial: "Graphite", bezel: "Black ceramic, 60 minutes", strap: "Olive calf", price: 7400, c: "#3c3e43", line: "Titanium, so it weighs about as much as a good pen. Made for walking up things." },
  { id: "opaline", name: "Opaline 39", mm: 39, metal: "Steel", dial: "Glacier silver", bezel: "Polished", strap: "Ink calf", price: 6600, c: "#dcdcd8", line: "Silver-white, matte, and readable in a dark restaurant. The quietest watch we make." },
];
const chf = (n: number) => n.toLocaleString("en-US");
const pick = (label: string) => `<div class="models" role="group" aria-label="${label}">${models.map((m, i) => `<button type="button" data-model="${m.id}" aria-pressed="${i === 0}" style="--c:${m.c}" title="${m.name}"><i></i><span>${m.name}</span></button>`).join("")}</div>`;
const preload = `<link rel="modulepreload" href="/lib/three-kit.js"><link rel="modulepreload" href="/sites/sevrin/watch.js">`;
const chips = (name: string, list: [string, string, string][], pick: string) =>
  `<div class="chips">${list.map(([v, l, c]) => `<label style="--c:${c}"><input type="radio" name="${name}" value="${v}"${v === pick ? " checked" : ""}><i aria-hidden="true"></i><span>${l}</span></label>`).join("")}</div>`;

const chapters = [
  { id: "hero", h: `Your time,<br><span data-hms>to the second</span>.`, p: "The hands on this page are set to your own clock, to the eighth of a second. Scroll, and we will take it apart. It goes back together on its own.", extra: `${pick("Show another watch")}<p class="small"><span data-model-name>Meridian 39 GMT</span> · <a href="${at("collection")}">All eight</a></p>` },
  { id: "dial", h: "Brushed from the middle out.", p: "The dial is brass, cut with fine lines that all start at the centre, then lacquered six times. Move it and the light walks round, like a fifth hand." },
  { id: "crown", h: "Thirty-six flutes.", p: "The crown screws down against two gaskets. It is cut so you can turn it with wet fingers, which is the only time anyone ever does." },
  { id: "gmt", h: "One hand lives somewhere else.", p: "The red hand goes round once a day and reads off the bezel. Point it at a city and it keeps that city's time while you sleep.", extra: `<div class="mini" role="group" aria-label="Set the red hand">${[["Europe/London", "London"], ["Asia/Dubai", "Dubai"], ["Asia/Tokyo", "Tokyo"], ["America/New_York", "New York"]].map(([z, n], i) => `<button type="button" data-zone="${z}" aria-pressed="${i ? "false" : "true"}">${n}</button>`).join("")}</div><a class="line" href="${at("world")}">Every city</a>` },
  { id: "back", h: "The other side.", p: "Sapphire on the back as well. Inside, the S-28 beats eight times a second and the rotor swings whenever you do. Drag the watch and see." },
  { id: "apart", h: "Two hundred and four parts.", p: "Here are the ones that matter. The rest are screws, each one blued by hand over a flame and then never seen again." },
  { id: "lume", h: "Lights out.", p: "Every index and hand is filled with luminous paint from a syringe. It glows for about eight hours, which is how long you should be asleep." },
  { id: "end", h: "Make it yours.", p: "Three metals, six dials, five straps and one sentence on the back. The price changes. The time does not.", extra: `<div class="go-row"><a class="go" href="${at("configure")}">Build yours</a><a class="line" href="${at("calibre")}">See the calibre</a></div>` },
];

const specs = [
  ["Case", "39 mm", "Wide enough to read, narrow enough for a cuff."],
  ["Height", "11.4 mm", "Including the dome. We measured it twice."],
  ["Water", "100 m", "Swim with it. Do not dive with it. Divers have their own watches."],
  ["Power", "70 h", "Take it off on Friday night. It still knows on Monday."],
  ["Beat", "28,800", "Vibrations an hour. Eight ticks a second."],
  ["Jewels", "31", "Synthetic rubies. They wear out more slowly than you do."],
];

const parts = [["crystal", "Crystal"], ["bezel", "Bezel"], ["hands", "Hands"], ["dial", "Dial"], ["case", "Case"], ["rotor", "Rotor"], ["bridges", "Bridges"], ["balance", "Balance"], ["escapement", "Escapement"], ["train", "Gear train"], ["plate", "Main plate"], ["caseback", "Caseback"]];
const zones: [string, string, string][] = [
  ["", "Where you are", "Your own clock, which is where the hour and minute hands already are."],
  ["Europe/London", "London", "Greenwich, where all of this started counting."],
  ["America/New_York", "New York", "Five hours behind London and two coffees ahead."],
  ["Asia/Dubai", "Dubai", "Four hours ahead of the meridian. The weekend starts on Saturday."],
  ["Asia/Kolkata", "Mumbai", "Half an hour off the grid. The red hand stops halfway between two marks."],
  ["Asia/Kathmandu", "Kathmandu", "Five hours and forty-five minutes ahead. The red hand looks broken. It is not."],
  ["Asia/Singapore", "Singapore", "Further west than its clocks suggest."],
  ["Asia/Tokyo", "Tokyo", "Nine hours ahead and on time."],
  ["Australia/Sydney", "Sydney", "Tomorrow, most of the time."],
  ["Pacific/Honolulu", "Honolulu", "The last place to finish any given day."],
  ["America/Los_Angeles", "Los Angeles", "Three hours behind New York, which it would rather not discuss."],
  ["America/Sao_Paulo", "São Paulo", "Three hours behind London, no clocks to change."],
];

const care = [
  ["Every eight years", "Send it back and we take it apart, clean it, oil it in forty-one places and return it in five weeks. It will not have missed you."],
  ["Water", "Screw the crown down before you swim. If it fogs, stop wearing it in the shower and call us. Fog is not a style."],
  ["Magnets", "Phones and laptop lids are fine. Speakers the size of a fridge are not. If it starts running fast, we can fix that in an afternoon."],
  ["Winding", "If it stops, wind the crown thirty turns. Then wear it. The rotor does the rest."],
  ["Changing the date", "Not between nine at night and three in the morning, when the wheels are already busy changing it themselves."],
  ["Straps", "Leather lasts about two years on a wrist that works. The bars come out with a fingernail. Spares are free for life."],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Meridian 39",
    html: `${preload}
<section class="story" data-story>
  <div class="pin">${stage("hero", "A steel watch with a slate sunburst dial and an ink leather strap, lit from both sides against black", "The Sevrin Meridian 39, showing your time. Drag or use the arrow keys to turn it.")}<div class="tags" data-tags aria-hidden="true">${parts.filter(([id]) => !["escapement", "train", "plate"].includes(id)).map(([id, n]) => `<span data-tag="${id}"><i></i>${n}</span>`).join("")}</div><p class="drag" aria-hidden="true">Drag to turn</p></div>
  <div class="chs">${chapters.map((c, i) => `<article class="ch ch-${c.id}" data-ch="${c.id}"><div><p class="k">${String(i + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}</p>${i ? `<h2>${c.h}</h2>` : `<h1>${c.h}</h1>`}<p>${c.p}</p>${c.extra || ""}</div></article>`).join("")}</div>
</section>
<section class="specs"><header><p class="k">Meridian 39 GMT, reference 0412</p><h2>The numbers.</h2></header><dl>${specs.map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b><span>${c}</span></dd></div>`).join("")}</dl></section>
<section class="doors">
  <a href="${at("calibre")}">${img("back", "The movement seen through the sapphire caseback, with striped bridges and a gold rotor")}<span><b>Calibre S-28</b><em>Take it apart. Start the stopwatch with the crown.</em></span></a>
  <a href="${at("collection")}">${img("collection", "Eight watches, one at a time, on a black table")}<span><b>The collection</b><em>Eight watches. Two of them green.</em></span></a>
  <a href="${at("world")}">${img("world", "The dial seen straight on with the red second time zone hand pointing at the bezel")}<span><b>World time</b><em>Point the red hand at any city.</em></span></a>
  <a href="${at("atelier")}">${img("lume", "The watch in the dark with its hands and hour markers glowing green")}<span><b>The atelier</b><em>Visits, servicing, and Odile, who engraves.</em></span></a>
</section>`,
  },
  {
    path: "collection",
    title: "The collection",
    html: `${preload}
<section class="coll">
  <div class="look">${stage("collection", "A steel watch with a slate dial, turning against black", "The watch you picked from the collection. Drag or use the arrow keys to turn it.")}<div class="views"><button type="button" data-step="-1" aria-label="Previous watch">Previous</button><button type="button" data-step="1" aria-label="Next watch">Next</button></div></div>
  <div class="side">
    <p class="k">Eight watches, one workshop</p><h1>The collection.</h1>
    <p>Every one of them is set to your time. Pick one and it turns round to show you the next.</p>
    <ol class="list">${models.map((m, i) => `<li><button type="button" data-model="${m.id}" aria-pressed="${i === 0}" style="--c:${m.c}"><i></i><span class="n">${m.name}</span><span class="s">${m.mm} mm · ${m.metal} · ${m.dial}</span><b>CHF ${chf(m.price)}</b></button></li>`).join("")}</ol>
    ${models.map((m, i) => `<article class="mcard" data-card="${m.id}"${i ? " hidden" : ""}><h2>${m.name}</h2><p>${m.line}</p><dl><div><dt>Case</dt><dd>${m.mm} mm, ${m.metal.toLowerCase()}</dd></div><div><dt>Dial</dt><dd>${m.dial}</dd></div><div><dt>Bezel</dt><dd>${m.bezel}</dd></div><div><dt>Strap</dt><dd>${m.strap}</dd></div><div><dt>Price</dt><dd>CHF ${chf(m.price)}</dd></div></dl><a class="go" href="${at("configure")}?model=${m.id}">Build from this one</a></article>`).join("")}
  </div>
</section>`,
  },
  {
    path: "configure",
    title: "Build yours",
    html: `${preload}
<section class="build">
  <div class="look">${stage("config", "The watch you are building, turning slowly against black", "The watch as you have built it. Drag or use the arrow keys to turn it.")}<div class="views" role="group" aria-label="Look at it from">${[["front", "Front"], ["three", "Three quarters"], ["side", "Crown"], ["back", "Back"]].map(([v, l], i) => `<button type="button" data-view="${v}" aria-pressed="${i === 1}">${l}</button>`).join("")}</div></div>
  <form class="opts" data-build>
    <p class="k" data-model-name>Meridian 39 GMT</p><h1>Build yours.</h1>
    <fieldset><legend>Start from <output data-say="model"></output></legend>${pick("Start from")}</fieldset>
    <fieldset><legend>Case <output data-say="metal"></output></legend>${chips("metal", metals, "steel")}</fieldset>
    <fieldset><legend>Dial <output data-say="dial"></output></legend>${chips("dial", dials, "slate")}</fieldset>
    <fieldset><legend>Strap <output data-say="strap"></output></legend>${chips("strap", straps, "ink")}</fieldset>
    <label class="words">Engraved on the back<input name="words" maxlength="26" autocomplete="off" spellcheck="false" placeholder="Back by six"><small><span data-left>26</span> letters left. It turns round to show you.</small></label>
    <p class="note" data-note aria-live="polite"></p>
    <div class="sum"><dl data-sum></dl><p class="price"><span>CHF</span> <b data-price>7,900</b></p></div>
    <div class="go-row"><button class="go" type="submit">Keep this one</button><button class="line" type="button" data-reset>Start again</button></div>
    <p role="status"></p>
  </form>
</section>`,
  },
  {
    path: "calibre",
    title: "Calibre S-28",
    html: `${preload}
<section class="cal">
  <div class="look">${stage("calibre", "The movement inside the watch: a striped bridge, a gold balance wheel and a skeleton rotor", "The S-28 movement. Click a part to name it. Drag or use the arrow keys to turn it, Enter presses the crown.")}<div class="views" role="group" aria-label="Look at">${[["back", "The movement"], ["front", "The dial"]].map(([v, l], i) => `<button type="button" data-view="${v}" aria-pressed="${i === 0}">${l}</button>`).join("")}</div><p class="tip" data-tip aria-hidden="true"></p></div>
  <div class="side">
    <p class="k">Automatic, self-winding, made in Combe-Noire</p><h1>Calibre S-28.</h1>
    <p>Two hundred and four parts, thirty-one jewels, and a balance wheel that swings four times a second for seventy hours. Click any part to see what it does.</p>
    <label class="slide">Take it apart <output data-apart-out>0%</output><input type="range" min="0" max="100" value="0" data-apart></label>
    <label class="tick"><input type="checkbox" data-slow><span>Slow it down twenty times</span></label>
    <div class="parts" role="group" aria-label="Parts">${parts.map(([id, n]) => `<button type="button" data-part="${id}" aria-pressed="false">${n}</button>`).join("")}</div>
    <div class="card" data-card aria-live="polite"><h2>Pick a part.</h2><p>Or click one in the watch. It comes forward so you can see it.</p></div>
    <div class="chrono"><h2>Press the crown.</h2><p>The crown is also a pusher. Press it once and the seconds hand flies back to zero and starts timing. Again, it stops. A third time and it flies back to the real time, which never stopped.</p><div class="pusher"><button class="go" type="button" data-push aria-describedby="sv-read">Press the crown</button><p class="read" id="sv-read" data-read aria-live="off">00:00.00</p></div><p class="small" data-state>Showing the time.</p></div>
    <dl class="facts"><div><dt>Frequency</dt><dd>4 Hz</dd></div><div><dt>Power reserve</dt><dd>70 h</dd></div><div><dt>Jewels</dt><dd>31</dd></div><div><dt>Thickness</dt><dd>5.2 mm</dd></div><div><dt>Accuracy</dt><dd>−2 / +4 s a day</dd></div><div><dt>Finishing</dt><dd>By hand, slowly</dd></div></dl>
  </div>
</section>`,
  },
  {
    path: "world",
    title: "World time",
    html: `${preload}
<section class="world">
  <div class="look">${stage("world", "The dial seen straight on, the red hand pointing at the 24-hour bezel", "The dial, with the red hand set to the city you choose. Drag or use the arrow keys to turn it.")}</div>
  <div class="side">
    <p class="k">The second time zone</p><h1>Two times at once.</h1>
    <p>The hour and minute hands stay with you. The red hand goes round once a day and reads off the bezel, so it can keep a second city without a second watch. Pick one.</p>
    <div class="pair"><div><span>Here</span><b data-here>--:--</b><small data-herez></small></div><div><span data-tname>London</span><b data-there>--:--</b><small data-diff></small></div></div>
    <p class="say" data-say aria-live="polite"></p>
    <fieldset class="cities"><legend>Set the red hand to</legend>${zones.map(([z, n, s], i) => `<label><input type="radio" name="zone" value="${z}" data-line="${s}"${i === 1 ? " checked" : ""}><span class="n">${n}</span><span class="t" data-ct="${z}">--:--</span><span class="o" data-co="${z}"></span></label>`).join("")}</fieldset>
  </div>
</section>`,
  },
  {
    path: "atelier",
    title: "The atelier",
    html: `
<section class="atelier">
  <div class="intro"><p class="k">12 Rue du Balancier, Combe-Noire</p><h1>Come and see it made.</h1><p>The atelier is one long room with north light and nine benches. Visitors sit at the tenth. Nobody will try to sell you anything, partly because there is nothing to sell.</p></div>
  <form class="book" data-book>
    <fieldset><legend>What brings you</legend><div class="seg">${["A visit", "A service", "An engraving", "A new strap"].map((s, i) => `<label><input type="radio" name="why" value="${s}"${i ? "" : " checked"}><span>${s}</span></label>`).join("")}</div></fieldset>
    <fieldset><legend>Which day</legend><div class="days" data-days></div></fieldset>
    <fieldset><legend>What time</legend><div class="seg">${["09:30", "11:00", "14:00", "16:30"].map((s, i) => `<label><input type="radio" name="when" value="${s}"${i === 1 ? " checked" : ""}><span>${s}</span></label>`).join("")}</div></fieldset>
    <div class="two"><label>Name<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label></div>
    <label>Anything we should know<input name="note" placeholder="It has been running fast since the holiday"></label>
    <button class="go" type="submit">Book the bench</button>
    <p role="status"></p>
  </form>
</section>
<section class="pics">${img("lume", "The watch in the dark, its markers and hands glowing")}${img("back", "The caseback, with the movement behind sapphire")}</section>
<section class="care"><header><p class="k">Looking after it</p><h2>Care, in six lines.</h2></header><div>${care.map(([h, t]) => `<article><h3>${h}</h3><p>${t}</p></article>`).join("")}</div></section>
<section class="where">${[["The atelier", "12 Rue du Balancier, Combe-Noire", "Tuesday to Saturday, 09:00 until the light goes"], ["Service", "service@sevrin.example", "Answered in the order received, like the watches"], ["Engraving", "Odile, bench four", "Twenty-six letters. She will argue about the font."]].map(([h, a, t]) => `<div><h3>${h}</h3><p>${a}</p><p class="small">${t}</p></div>`).join("")}</section>`,
  },
];

/** The menu reads like a dial: each page sits at an hour. */
const menu = [["", "Meridian", "XII"], ["collection", "Collection", "II"], ["configure", "Build yours", "III"], ["calibre", "Calibre", "VI"], ["world", "World time", "IX"], ["atelier", "Atelier", "XI"]] as const;

export const sevrin: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="sv" data-page="${path || "home"}">
  <header class="sv-nav">
    <a class="sv-logo" href="${at()}" aria-label="Sevrin, home">SEVRIN</a>
    <nav id="sv-menu" aria-label="Sevrin">${menu.map(([p, l, h]) => `<a href="${at(p)}"><i>${h}</i><span>${l}</span></a>`).join("")}</nav>
    <p class="sv-now"><span data-now>--:--:--</span><small data-zone>Your time</small></p>
    <button class="sv-burger" type="button" aria-expanded="false" aria-controls="sv-menu" data-menu><i></i><span>Menu</span></button>
    <i class="sv-sweep" aria-hidden="true"><b data-sweep></b></i>
  </header>
  <div class="sv-main">${html}</div>
  <footer class="sv-foot">
    <p class="bye">SEVRIN</p>
    <div class="cols"><p>12 Rue du Balancier<br>Combe-Noire</p><p>Tuesday to Saturday<br>09:00 until the light goes</p><nav aria-label="Footer">${menu.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></div>
    <p class="fine">Concept design by Tevanza. Sevrin is a fictional watchmaker, Combe-Noire is a fictional town, and nothing here is for sale. The watch is drawn in code with three.js, with no third-party models, photographs or textures. Type: Italiana, Bodoni Moda, Geist and JetBrains Mono, under the SIL Open Font License.</p>
  </footer>
</div>`,
};
