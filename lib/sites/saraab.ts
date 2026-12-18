import type { Site, SitePage } from "./types";

/** Saraab Air: a fictional Dubai airline with one aircraft type and a habit of flying the long way round. */
const at = (page = "") => `/templates/saraab/${page && `${page}/`}`;
const img = (name: string, alt: string, w: number, h: number, extra = `loading="lazy"`) =>
  `<img src="/sites/saraab/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const aed = (n: number) => `AED ${n.toLocaleString("en-GB")}`;
const set = (still: string, alt: string, wait: string, extra = "") =>
  `<div class="sa-set" data-set ${extra}>${img(still, alt, 1600, 1000, `fetchpriority="high" data-still`)}<p class="sa-wait" aria-live="polite"><span>${wait}</span> <b data-load>0</b>%</p></div>`;
const OSM = `Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a>, ODbL`;

type Dest = { id: string; city: string; code: string; lat: number; lon: number; time: string; km: number; from: number; line: string };
const dests: Dest[] = [
  { id: "lhr", city: "London", code: "LHR", lat: 51.47, lon: -0.45, time: "7 h 40", km: 5500, from: 2890, line: "Leaves at breakfast, lands at breakfast. You gain three hours and lose an umbrella." },
  { id: "cdg", city: "Paris", code: "CDG", lat: 49.01, lon: 2.55, time: "7 h 05", km: 5250, from: 2740, line: "The croissant on board is fine. The one at the other end is better. We know." },
  { id: "fco", city: "Rome", code: "FCO", lat: 41.8, lon: 12.25, time: "6 h 10", km: 4340, from: 2310, line: "Window seat on the left for the Alps, if the Alps are out." },
  { id: "ist", city: "Istanbul", code: "IST", lat: 41.26, lon: 28.74, time: "4 h 50", km: 3000, from: 1490, line: "Two continents, one airport the size of a small country." },
  { id: "ath", city: "Athens", code: "ATH", lat: 37.94, lon: 23.94, time: "5 h 00", km: 3220, from: 1620, line: "Land in time for a late lunch that will become dinner." },
  { id: "cai", city: "Cairo", code: "CAI", lat: 30.12, lon: 31.4, time: "3 h 55", km: 2420, from: 1180, line: "The pyramids are on the right on the way in, about twenty seconds' worth." },
  { id: "nbo", city: "Nairobi", code: "NBO", lat: -1.32, lon: 36.93, time: "5 h 10", km: 3540, from: 1950, line: "There is a national park at the end of the runway. The giraffes do not wave." },
  { id: "znz", city: "Zanzibar", code: "ZNZ", lat: -6.22, lon: 39.22, time: "5 h 35", km: 3970, from: 2120, line: "The water is a colour you will try to photograph and fail." },
  { id: "cpt", city: "Cape Town", code: "CPT", lat: -33.97, lon: 18.6, time: "9 h 45", km: 7640, from: 3680, line: "Long enough for two films and a proper sleep. The mountain will wait." },
  { id: "bom", city: "Mumbai", code: "BOM", lat: 19.09, lon: 72.87, time: "3 h 10", km: 1930, from: 890, line: "Shorter than the drive to the airport at the other end." },
  { id: "cmb", city: "Colombo", code: "CMB", lat: 7.18, lon: 79.88, time: "4 h 40", km: 3300, from: 1540, line: "Tea is served in the tea country's own way. We asked." },
  { id: "mle", city: "Malé", code: "MLE", lat: 4.19, lon: 73.53, time: "4 h 25", km: 2980, from: 1980, line: "The runway is on an island. So is everything else." },
  { id: "bkk", city: "Bangkok", code: "BKK", lat: 13.69, lon: 100.75, time: "6 h 20", km: 4900, from: 2240, line: "Overnight. Wake up somewhere warm and louder." },
  { id: "sin", city: "Singapore", code: "SIN", lat: 1.36, lon: 103.99, time: "7 h 25", km: 5840, from: 2690, line: "The airport has a waterfall. Ours has a fountain. It is a friendly rivalry." },
  { id: "hnd", city: "Tokyo", code: "HND", lat: 35.55, lon: 139.78, time: "9 h 50", km: 7930, from: 3950, line: "We land on time. In Tokyo, that is the least we can do." },
  { id: "syd", city: "Sydney", code: "SYD", lat: -33.95, lon: 151.18, time: "13 h 55", km: 12040, from: 5480, line: "The long one. Pyjamas in business. Patience in every class." },
  { id: "ala", city: "Almaty", code: "ALA", lat: 43.35, lon: 77.04, time: "4 h 10", km: 3040, from: 1390, line: "Snow on the peaks most of the year, and apples everywhere else." },
  { id: "tbs", city: "Tbilisi", code: "TBS", lat: 41.67, lon: 44.95, time: "3 h 25", km: 2130, from: 990, line: "Bring an appetite and a second stomach." },
  { id: "jfk", city: "New York", code: "JFK", lat: 40.64, lon: -73.78, time: "14 h 05", km: 11020, from: 5690, line: "Leave Dubai at ten, land in New York the same morning, tired and slightly smug." },
  { id: "mct", city: "Muscat", code: "MCT", lat: 23.59, lon: 58.28, time: "1 h 10", km: 340, from: 420, line: "Just long enough for one coffee and the view of the mountains." },
];

const chapters = [
  { at: 0.0, to: 0.085, k: "Over the Gulf", h: "Land in Dubai the long way round.", t: "Scroll to fly in. It takes about four minutes, or as long as you like. The seatbelt sign is off." },
  { at: 0.085, to: 0.2, k: "The Palm", h: "Seventeen fronds and a breakwater.", t: "From up here it finally looks like the drawing. The crescent keeps the waves off, and the hotel on it keeps the crescent busy." },
  { at: 0.2, to: 0.33, k: "Marina and JBR", h: "A river someone dug.", t: "Dubai Marina is three kilometres of water lined with towers that were sand in 2002. The wheel on the island takes 38 minutes to go round once." },
  { at: 0.33, to: 0.43, k: "The sail", h: "321 metres, on its own island.", t: "It stands 280 metres out to sea so its shadow never falls on the beach. The helipad once held a tennis match. Nobody lobbed." },
  { at: 0.43, to: 0.56, k: "Sheikh Zayed Road", h: "Twelve lanes and a wall of glass.", t: "The road that the city grew along. At this hour every tower on the west side catches the sun and hands it to the one opposite." },
  { at: 0.56, to: 0.68, k: "Downtown", h: "We go over it, not round it.", t: "The tall one is 828 metres. We cross at a little over a thousand, which is the only way to see the top without a ticket." },
  { at: 0.68, to: 0.82, k: "The Creek", h: "Where the city started.", t: "Wooden boats still cross for one dirham. The sun is behind you now, so look at the windows. They are about to switch on." },
  { at: 0.82, to: 1.01, k: "Runway 12 Left", h: "Gear down. Welcome home.", t: "Lights on, flaps at thirty, a three-degree slope over Deira. Local time is ten past six. Please stay seated until the page stops moving." },
];

const home = `
<section class="sa-flight" data-flight aria-label="A flight over Dubai">
  <div class="sa-stick">
    ${set("hero", "A white and teal airliner seen from above, flying over the sea at golden hour", "Boarding")}
    <div class="sa-hud" aria-hidden="true">
      <p><i>ALT</i><b data-hud="alt">4,900</b><span>ft</span></p><p><i>GS</i><b data-hud="spd">290</b><span>kt</span></p><p><i>HDG</i><b data-hud="hdg">128</b><span>°</span></p><p><i>DXB</i><b data-hud="clock">17:31</b><span>local</span></p>
    </div>
    <ol class="sa-route" aria-label="Chapters of the flight">${chapters.map((c, i) => `<li><button type="button" data-jump="${(c.at + 0.012).toFixed(3)}" aria-label="Skip to ${c.k}"><span>${String(i + 1).padStart(2, "0")}</span><em>${c.k}</em></button></li>`).join("")}<li class="sa-route-bar" aria-hidden="true"><i data-bar></i></li></ol>
    <div class="sa-chapters">${chapters.map((c, i) => `<article class="sa-ch${i ? "" : " on"}" data-ch data-at="${c.at}" data-to="${c.to}"><p class="sa-k">${String(i + 1).padStart(2, "0")} / ${c.k}</p>${i ? `<h2>${c.h}</h2>` : `<h1>${c.h}</h1>`}<p>${c.t}</p></article>`).join("")}</div>
    <p class="sa-drag" aria-hidden="true">Drag to look around</p>
    <p class="sa-osm">${OSM}</p>
  </div>
</section>
<section class="sa-after">
  <div class="sa-lead"><p class="sa-k">Saraab Air, est. never</p><h2>Saraab means mirage. The airline is about as real.</h2><p>One aircraft type, twenty cities, and a rule that every flight into Dubai comes in over the sea at golden hour, whatever the timetable says.</p></div>
  <div class="sa-trio">
    <a href="${at("fleet")}" class="sa-card">${img("fleet", "The airliner from directly above, its cabin cut open to show the seats", 1600, 1000)}<span><i>B2</i><b>The aircraft</b><em>Walk round it. Then look inside from the top.</em></span></a>
    <a href="${at("routes")}" class="sa-card">${img("routes", "A dark globe with gold routes spreading out from Dubai", 1600, 1000)}<span><i>C3</i><b>Where we fly</b><em>Twenty cities, all of them about one nap away.</em></span></a>
    <a href="${at("stopover")}" class="sa-card">${img("stopover", "Downtown Dubai at golden hour, from a helicopter's height", 1600, 1000)}<span><i>D4</i><b>Stopover</b><em>Forty-eight hours in the city you just flew over.</em></span></a>
  </div>
</section>
<section class="sa-facts" aria-label="In numbers">
  ${[["7", "aircraft, all the same type, so the crews never have to look for the light switch"], ["304", "seats, of which six have doors"], ["5,400 m", "the longest runway at DXB, which we do not need all of"], ["18:10", "when we try to land, every day, because of the light"]].map(([n, t]) => `<div><b>${n}</b><p>${t}</p></div>`).join("")}
</section>`;

const seatRows = (cls: "first" | "business" | "economy") => {
  const shape = { first: { rows: 2, seats: "A__E__K" }, business: { rows: 7, seats: "A_DG_K" }, economy: { rows: 27, seats: "ABC_DEFG_HJK" } }[cls];
  const start = { first: 1, business: 3, economy: 11 }[cls];
  let out = "";
  for (let r = 0; r < shape.rows; r++) {
    const row = start + r;
    out += `<div class="sa-row"><b>${row}</b>${[...shape.seats].map((s) => (s === "_" ? `<i></i>` : `<label><input type="radio" name="seat" value="${row}${s}" data-cls="${cls}"><span>${s}</span></label>`)).join("")}</div>`;
  }
  return out;
};

const fleet = `
<section class="sa-fleet">
  <div class="sa-fleet-stage">
    ${set("fleet", "The Saraab Air twin on the apron at sunset", "Towing out")}
    <div class="sa-views" role="group" aria-label="View">
      <button type="button" data-view="walk" aria-pressed="true">Walk round</button><button type="button" data-view="top" aria-pressed="false">From above</button><button type="button" data-view="cabin" aria-pressed="false">Lift the roof</button>
    </div>
    <p class="sa-drag" aria-hidden="true">Drag to turn it</p>
  </div>
  <div class="sa-fleet-copy">
    <p class="sa-k">B2 / The aircraft</p>
    <h1>One type. Seven of them.</h1>
    <p>A long-range twin, 70 metres nose to tail and 65 across the wingtips. We fly only this, so the crews know where everything is and the spare parts fit everything we own.</p>
    <dl class="sa-spec">${[["Length", "70.0 m"], ["Span", "64.8 m"], ["Range", "13,900 km"], ["Cruise", "Mach 0.85"], ["Engines", "2, teal, very large"], ["Seats", "304"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
  </div>
</section>
<section class="sa-cabin" aria-labelledby="cabin-h">
  <div class="sa-cabin-copy"><p class="sa-k">The cabin</p><h2 id="cabin-h">Pick a seat. Any seat.</h2><p>It is not a real booking, so go on, take the good one. The 3D aircraft above shows where you are sitting when the roof is off.</p>
    <div class="sa-classes" role="group" aria-label="Cabin">${[["first", "Suite", "6 seats with doors, a bed 2.1 m long, a window each side if you lean"], ["business", "Business", "28 seats, all on the aisle, all lie flat"], ["economy", "Economy", "270 seats, 81 cm of pitch, which is about four more than the neighbours"]].map(([v, l, t], i) => `<label><input type="radio" name="cls" value="${v}"${i === 1 ? " checked" : ""}><span><b>${l}</b><em>${t}</em></span></label>`).join("")}</div>
    <p class="sa-pick" role="status" data-pick>No seat picked yet.</p>
  </div>
  <div class="sa-plan" data-plan>${(["first", "business", "economy"] as const).map((c) => `<fieldset class="sa-deck" data-deck="${c}"><legend>${{ first: "Suites", business: "Business", economy: "Economy" }[c]}</legend>${seatRows(c)}</fieldset>`).join("")}</div>
</section>
<section class="sa-livery">
  <div><p class="sa-k">The paint</p><h2>White, sand and a teal tail.</h2><p>The belly is the colour of the desert, so from the ground it looks like a dune went for a walk. The tail carries a low sun over three lines of heat haze, which is what saraab looks like.</p></div>
  <ul>${[["#f3f1ec", "Hull white", "Reflects the sun. Hides nothing."], ["#d8bf98", "Dune", "The belly, the engine lips, the edge of the tail."], ["#0d4a4f", "Deep teal", "Tail, winglets, engines. Ages well."]].map(([c, n, t]) => `<li style="--c:${c}"><b>${n}</b><span>${t}</span></li>`).join("")}</ul>
</section>`;

const routes = `
<section class="sa-routes">
  <div class="sa-globe">${set("routes", "A dark globe with gold routes from Dubai to twenty cities", "Spinning the globe")}<p class="sa-drag" aria-hidden="true">Drag to spin</p></div>
  <div class="sa-routes-copy">
    <p class="sa-k">C3 / Where we fly</p>
    <h1>Twenty cities, one hub.</h1>
    <p>Dubai sits about eight hours from two thirds of the people on earth. We go to twenty of their cities, and back, and back again.</p>
    <form class="sa-filter" data-filter><label><span>Longest I will sit still</span><input type="range" name="h" min="1" max="15" step="1" value="15"><output data-hours>15 h</output></label></form>
    <ul class="sa-dests" data-dests>${dests.map((d) => `<li><button type="button" data-dest="${d.id}" data-h="${parseInt(d.time)}"><b>${d.city}</b><i>${d.code}</i><span>${d.time}</span></button></li>`).join("")}</ul>
    <div class="sa-dest" data-detail aria-live="polite"></div>
  </div>
</section>`;

const stops = [
  { id: "khalifa", h: "The tall one", t: "Go up at sunrise, when the queue is short and the shadow lies across the whole city like a sundial.", d: "Two hours" },
  { id: "fountain", h: "The fountain lake", t: "Shows every half hour after dark. Stand on the bridge on the far side, where you get the spray and fewer elbows.", d: "Twenty minutes, twice" },
  { id: "future", h: "Museum of the Future", t: "The writing on the outside is a poem. The building is a ring with nothing holding up the middle, which is the point.", d: "Three hours" },
  { id: "frame", h: "The frame", t: "Old Dubai to the north, new Dubai to the south, glass floor in between. Look down once, then look out.", d: "One hour" },
  { id: "abra", h: "Abra crossing", t: "One dirham, five minutes, a wooden boat and the best view of the Creek. Hold on to your hat and nothing else.", d: "As long as you like" },
  { id: "souk", h: "Gold Souk", t: "Prices are by weight, which makes the maths easy and the decisions hard.", d: "One hour" },
  { id: "arab", h: "The sail hotel", t: "You can visit for tea if you book. Or walk to the beach next door and get the better photograph for free.", d: "An afternoon" },
  { id: "kite", h: "Kite Beach", t: "Flat sand, a running track, and the sail on the horizon. Go after four, when the sand is cool enough to cross barefoot.", d: "Until sunset" },
  { id: "marina", h: "Dubai Marina", t: "Walk the full loop at dusk. It is seven kilometres and lit like a film set.", d: "Two hours" },
  { id: "atlantis", h: "The crescent", t: "Take the monorail along the trunk of the Palm. It is the cheapest way to see the shape without a seaplane.", d: "Half a day" },
  { id: "alserkal", h: "Alserkal Avenue", t: "Warehouses full of galleries, in an industrial district. Good coffee, better air conditioning.", d: "Three hours" },
  { id: "ras", h: "Ras Al Khor", t: "Flamingos, five minutes from the tallest building on earth. Hides are free. Binoculars are not.", d: "One hour, early" },
];

const stopover = `
<section class="sa-stop">
  <div class="sa-stop-stage">${set("stopover", "Downtown Dubai seen from above at golden hour", "Unfolding the map")}
    <div class="sa-time" role="group" aria-label="Time of day"><button type="button" data-tod="0" aria-pressed="true">Golden hour</button><button type="button" data-tod="1" aria-pressed="false">After dark</button></div>
    <p class="sa-drag" aria-hidden="true">Drag to turn, scroll the list to fly</p><p class="sa-osm">${OSM}</p>
  </div>
  <div class="sa-stop-list">
    <p class="sa-k">D4 / Stopover</p>
    <h1>Forty-eight hours in the city you just flew over.</h1>
    <p>Stay up to four nights between flights at no extra fare. Pick a place and the map flies you there.</p>
    <ol>${stops.map((s, i) => `<li><button type="button" data-place="${s.id}"${i ? "" : ` aria-pressed="true"`}><span class="sa-n">${String(i + 1).padStart(2, "0")}</span><b>${s.h}</b><em>${s.t}</em><i>${s.d}</i></button></li>`).join("")}</ol>
  </div>
</section>`;

const book = `
<section class="sa-book">
  <div class="sa-book-copy"><p class="sa-k">E5 / Book</p><h1>Where to?</h1><p>The form works. The airline does not exist. You will get a fare, a boarding pass and a polite explanation, and nobody will be charged anything.</p>
    <ul class="sa-cabins" aria-label="Cabins">
      <li><i>Economy</i><b>81 cm</b><span>between rows, 2 bags, a window if you ask early</span></li>
      <li><i>Business</i><b>2 m bed</b><span>flat, on the aisle, a door that does not close</span></li>
      <li><i>First</i><b>Suite</b><span>a door that does close, and a shower at 12,000 m</span></li>
    </ul>
    <p class="sa-small">Fares in UAE dirham, per person, before the taxes we also made up.</p></div>
  <div class="sa-tabs" role="tablist" aria-label="Booking"><button type="button" role="tab" id="t-new" aria-controls="p-new" aria-selected="true" data-tab="new">New trip</button><button type="button" role="tab" id="t-mine" aria-controls="p-mine" aria-selected="false" tabindex="-1" data-tab="mine">Manage a booking</button></div>
  <form class="sa-form" id="p-new" role="tabpanel" aria-labelledby="t-new" data-book novalidate>
    <div class="sa-ft" role="group" aria-label="Trip type"><label><input type="radio" name="trip" value="return" checked><span>Return</span></label><label><input type="radio" name="trip" value="one"><span>One way</span></label><label><input type="radio" name="trip" value="stop"><span>With a Dubai stopover</span></label></div>
    <div class="sa-grid">
      <label class="sa-f"><span>From</span><select name="from"><option value="dxb" selected>Dubai, DXB</option>${dests.map((d) => `<option value="${d.id}">${d.city}, ${d.code}</option>`).join("")}</select></label>
      <button type="button" class="sa-swap" data-swap aria-label="Swap from and to">⇄</button>
      <label class="sa-f"><span>To</span><select name="to">${dests.map((d, i) => `<option value="${d.id}"${i === 0 ? " selected" : ""}>${d.city}, ${d.code}</option>`).join("")}<option value="dxb">Dubai, DXB</option></select></label>
      <label class="sa-f"><span>Out</span><input type="date" name="out" required></label>
      <label class="sa-f" data-back><span>Back</span><input type="date" name="back"></label>
      <label class="sa-f"><span>People</span><select name="pax">${[1, 2, 3, 4, 5, 6].map((n) => `<option${n === 2 ? " selected" : ""}>${n}</option>`).join("")}</select></label>
      <label class="sa-f"><span>Cabin</span><select name="cabin"><option value="economy">Economy</option><option value="business" selected>Business</option><option value="first">Suite</option></select></label>
    </div>
    <button class="sa-go" type="submit">Find the flight</button>
    <p class="sa-status" role="status" data-status></p>
  </form>
  <form class="sa-form" id="p-mine" role="tabpanel" aria-labelledby="t-mine" data-mine hidden novalidate>
    <div class="sa-grid sa-two"><label class="sa-f"><span>Booking reference</span><input name="ref" placeholder="SRB7Q2" maxlength="6" autocomplete="off"></label><label class="sa-f"><span>Family name</span><input name="name" autocomplete="family-name"></label></div>
    <button class="sa-go" type="submit">Find my trip</button>
    <p class="sa-status" role="status" data-mine-status></p>
  </form>
  <div class="sa-pass" data-pass hidden aria-live="polite"></div>
</section>
<section class="sa-fares" aria-label="Fares from Dubai"><h2>From Dubai, return, per person.</h2><ul>${dests.slice().sort((a, b) => a.from - b.from).slice(0, 10).map((d) => `<li><b>${d.city}</b><span>${d.time}</span><em>from ${aed(d.from)}</em></li>`).join("")}</ul><p>Fares are made up. So is the airline. The cities are real and worth the trip.</p></section>`;

const pages: SitePage[] = [
  { path: "", title: "Fly in", html: home },
  { path: "fleet", title: "The aircraft", html: fleet },
  { path: "routes", title: "Where we fly", html: routes },
  { path: "stopover", title: "Stopover", html: stopover },
  { path: "book", title: "Book", html: book },
];

const gates = [["", "A1", "Fly in"], ["fleet", "B2", "The aircraft"], ["routes", "C3", "Where we fly"], ["stopover", "D4", "Stopover"], ["book", "E5", "Book"]] as const;
const mark = `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 20a18 18 0 0 1 36 0z" fill="currentColor"/><path d="M4 24.5c4-2 8 2 12 0s8 2 12 0 8 2 12 0 M10 29c3-1.5 6 1.5 9 0s6 1.5 9 0 6 1.5 9 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;

/** Starts fetching each page's 3D modules and data with the HTML, so the scene does not wait for site.js to ask. Keep V in step with site.js. */
const V = "?v=9", HERE = "/sites/saraab/";
const preload = (path: string) => {
  const city = ["city.js", "icons.js"], data = `<link rel="preload" as="fetch" crossorigin="anonymous" href="${HERE}city.bin"><link rel="preload" as="image" crossorigin="anonymous" href="${HERE}shore.webp"><link rel="preload" as="image" crossorigin="anonymous" href="${HERE}land.webp">`;
  const page: Record<string, [string, string[], string]> = {
    "": ["flight.js", [...city, "plane.js"], data],
    fleet: ["hangar.js", ["plane.js"], ""],
    routes: ["globe.js", [], ""],
    stopover: ["explore.js", city, data],
  };
  const it = page[path];
  if (!it) return "";
  return [`/lib/three-kit.js`, HERE + it[0] + V, ...it[1].map((f) => HERE + f)].map((h) => `<link rel="modulepreload" href="${h}">`).join("") + it[2];
};

export const saraab: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="sa" data-page="${path || "home"}">
  ${preload(path)}
  <script type="application/json" data-dests>${JSON.stringify(dests.map(({ id, city, code, lat, lon, time, km, from, line }) => ({ id, city, code, lat, lon, time, km, from, line })))}</script>
  <script type="application/json" data-stops>${JSON.stringify(stops.map(({ id, h }) => ({ id, h })))}</script>
  <header class="sa-top">
    <a class="sa-logo" href="${at()}" aria-label="Saraab Air, home">${mark}<span>Saraab<i>Air</i></span></a>
    <nav class="sa-nav" aria-label="Saraab Air">${gates.map(([p, g, l]) => `<a href="${at(p)}"><i>${g}</i><span>${l}</span></a>`).join("")}</nav>
  </header>
  <main class="sa-main">${html}</main>
  <footer class="sa-foot">
    <div class="sa-board" aria-label="Departures"><p class="sa-k">Departures, today</p><table><thead><tr><th scope="col">Time</th><th scope="col">To</th><th scope="col">Flight</th><th scope="col">Gate</th><th scope="col">Status</th></tr></thead><tbody>${[["21:40", "London", "SR 001", "A1", "Boarding"], ["22:15", "Tokyo", "SR 017", "B2", "On time"], ["23:05", "Zanzibar", "SR 044", "C3", "On time"], ["23:50", "New York", "SR 101", "D4", "Delayed, for the sunset"], ["00:30", "Malé", "SR 062", "E5", "Not real"]].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="sa-foot-end"><a class="sa-logo" href="${at()}" aria-label="Saraab Air, home">${mark}<span>Saraab<i>Air</i></span></a><nav aria-label="Footer">${gates.map(([p, , l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      <p class="sa-fine">Concept design by Tevanza. Saraab Air is a fictional airline: there are no flights and nothing here is for sale. Landmarks are modelled by hand and named only by what they are. ${OSM}. City built from that data; aircraft, sky and sea are made in code.</p></div>
  </footer>
</div>`,
};
