import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/hotel-parasol/${page && `${page}/`}`;
const pic = (name: string, alt: string, w = 1024, h = 683, extra = `loading="lazy"`) =>
  `<img src="/sites/hotel-parasol/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;

/** The parasol seen from above: twelve panels with a scalloped edge. */
const parasol = (cls = "") => {
  const p = (a: number, r: number) => `${(200 + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(200 + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `<svg class="parasol ${cls}" viewBox="0 0 400 400" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<path class="${i % 2 ? "pa" : "pb"}" d="M200 200L${p(i * 30, 184)}A52 52 0 0 1 ${p(i * 30 + 30, 184)}Z"/>`).join("")}<circle class="pb" cx="200" cy="200" r="11"/></svg>`;
};

const rooms = [
  { key: "7", id: "deck", name: "Deck room", price: 9800, img: "bedlight", alt: "A white bed beside a wall of sheer curtains", view: "Sea, close", text: "Ground floor. Open the curtain, take six steps, and you are on the sand. The first wave you hear in the morning is the real one.", has: ["King bed", "Private deck", "Outdoor shower", "Sleeps 2"] },
  { key: "12", id: "cabin", name: "Cedar cabin", price: 12400, img: "cedar", alt: "A cedar-lined room with a bed glowing in a nook", view: "Garden and sea", text: "Lined in cedar from floor to ceiling, so it smells like a pencil box. The bed sits in its own nook with a lamp you can reach without getting up.", has: ["Bed nook", "Writing desk", "Deep bath", "Sleeps 2"] },
  { key: "21", id: "green", name: "Green family room", price: 15900, img: "green", alt: "Two beds against a dark green wall with a window onto trees", view: "Palm garden", text: "Two wide beds, one long bench for everybody's wet towels, and a door onto the garden where the hammocks are.", has: ["Two queen beds", "Garden door", "Board games", "Sleeps 4"] },
] as const;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const day = [
  ["7", "AM", "oranges", "A heap of small oranges with leaves", "Oranges, first", "Squeezed at the hatch by the kitchen door. Take the glass to the water. We collect them from the sand later."],
  ["1", "PM", "prawn", "Grilled prawns on a white plate with a glass of wine", "The long lunch", "Prawns from the boat that came in at six, butter, lime, bread. The table is yours until you want your book back."],
  ["5", "PM", "lemonade", "A glass of lemonade with a slice of lemon", "Lemonade hour", "Salted, sweet or with something in it. Served wherever your chair has ended up."],
  ["8", "PM", "spritz", "A red drink with ice and a curl of orange", "One light, one grill", "Dinner is whatever the coals are doing. No menu, just a board and a very honest cook."],
] as const;

const places = [
  ["reef", "Little reef", "lagoon", "Green shallow water with one small boat", "Ten minutes by paddleboard. Go before nine, when the water is glass and the fish are still curious.", 560, 330],
  ["boat", "Boat to the caves", "boat", "The wooden bow of a long boat facing islands", "Leaves from our steps at 10 AM on Tuesdays and Saturdays. Back in time for the long lunch.", 720, 180],
  ["grove", "Lemon grove", "lemons", "Lemons hanging in a dark green tree", "A twenty-minute walk uphill, in shade. The farmer leaves a basket and an honesty box.", 250, 170],
  ["cove", "The quiet cove", "surf", "A wave folding onto an empty beach", "Past the second headland. No café, no umbrellas, no signal. Take water.", 130, 350],
  ["palms", "Palm road", "palms", "Palm trees against a clear blue sky", "Flat all the way to the village. Bicycles are by the gate, and the red one has the good brakes.", 420, 120],
] as const;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hp-hero"><video muted loop playsinline autoplay preload="metadata" aria-label="Waves rolling onto an empty beach, seen from above"><source src="/sites/hotel-parasol/surf.webm" type="video/webm"></video>
  <div class="shade" data-shade>${parasol()}</div>
  <h1 data-in>Nothing planned<br>until lunch</h1>
  <p class="sub" data-in>Thirty-one rooms on a crescent of sand in south Goa.</p></section>
<section class="hello"><p data-count>Find your shade.<br>Lose your watch.<br>Keep the lemonade.</p><div class="peg">${pic("deck", "A striped blue and pink deckchair", 1024, 683)}</div></section>
<section class="pool"><div class="txt"><h2>The pool is pink.<br>The sea is right there.</h2><p>It was painted the wrong colour in 1971. By the time the right paint came, the guests had fallen in love with it.</p><a class="hp-btn" href="${at("rooms")}">Choose a key</a></div>${pic("ladder", "A pink pool with a chrome ladder and pale tiles", 1920, 1173)}</section>
<section class="cards" aria-label="Postcards from the hotel">
  <a class="card" href="${at("eat")}" style="--t:-5deg">${pic("pineapple", "A pineapple and a watermelon against blue", 1600, 1067)}<span>Lunch takes three hours here. Nobody minds.</span></a>
  <a class="card" href="${at("around")}" style="--t:3deg">${pic("chairs", "Two chairs under a yellow umbrella on the beach", 1024, 685)}<span>Found our spot. Not telling you where.</span></a>
  <a class="card" href="${at("rooms")}" style="--t:-2deg">${pic("edge", "A still pool looking out over the sea", 960, 635)}<span>The view from bed. I have not moved.</span></a>
</section>
<section class="year"><h2>When to come</h2><div class="months" role="img" aria-label="Best months are November to March. The hotel closes in July.">${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => `<div style="--h:${[96, 100, 88, 70, 55, 25, 8, 22, 40, 68, 90, 98][i]}%"><i></i><span>${m}</span></div>`).join("")}</div><p>The sun is tallest from November to March. We close in July, when the rain deserves the beach to itself.</p></section>`,
  },
  {
    path: "rooms",
    title: "Rooms",
    html: `
<section class="keys"><h1 data-in>Pick a key</h1>
  <div class="hooks" role="tablist" aria-label="Rooms" data-in>${rooms.map((r, i) => `<button type="button" role="tab" id="key-${r.id}" aria-controls="room-${r.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-key="${r.id}"><svg viewBox="0 0 60 120" aria-hidden="true"><circle cx="30" cy="12" r="8"/><path d="M30 20v12M8 32h44l6 14v62a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V46z"/></svg><b>${r.key}</b><span>${r.name}</span></button>`).join("")}</div>
  ${rooms.map((r, i) => `<div class="room" role="tabpanel" id="room-${r.id}" aria-labelledby="key-${r.id}" ${i ? "hidden" : ""}>${pic(r.img, r.alt, 960, 640, i ? `loading="lazy"` : "")}<div><h2>${r.name}</h2><p>${r.text}</p><ul>${r.has.map((x) => `<li>${x}</li>`).join("")}</ul><p class="cost"><b>${inr(r.price)}</b> a night, breakfast included</p><a class="hp-btn" href="${at("book")}?room=${r.id}">Book key ${r.key}</a></div></div>`).join("")}
</section>
<section class="every"><h2>In every room</h2><ul><li>Beach towels you can actually dry with</li><li>Slippers, hats and a spare book</li><li>A fan first, air conditioning second</li><li>No television. Ask, and we will wheel one over.</li></ul>${pic("weave", "Sunlight through a woven straw umbrella", 800, 533)}</section>`,
  },
  {
    path: "eat",
    title: "Eat and drink",
    html: `
<section class="sunday" data-sky><h1 data-in>A day, mostly eating</h1>
  ${day.map(([h, ap, im, alt, t, d]) => `<article data-hour="${h}${ap}"><p class="hr"><b>${h}</b>${ap}</p>${pic(im, alt, 960, 640)}<div><h2>${t}</h2><p>${d}</p></div></article>`).join("")}
</section>
<section class="board"><h2>Tonight's board</h2><div><dl>${[["Kingfish, green chilli butter", 680], ["Squid, burnt lime", 540], ["Corn and coconut", 280], ["Whole aubergine, smoked curd", 360], ["Pork ribs, kokum glaze", 620], ["Bebinca, warm", 260]].map(([a, b]) => `<div><dt>${a}</dt><dd>₹${b}</dd></div>`).join("")}</dl><p>Chalked up at six, wiped when it is gone. Tell us about allergies and the cook will come out and talk to you.</p></div></section>`,
  },
  {
    path: "around",
    title: "Around here",
    html: `
<section class="map-page"><h1 data-in>Around here</h1>
  <div class="map"><svg viewBox="0 0 900 480" role="group" aria-label="Illustrated map. Choose a place.">
    <path class="sea" d="M0 0h900v480H0z"/><path class="land" d="M0 0h640c-30 40-10 70-50 96s-70 10-110 60-120 40-170 92-90 30-130 76S60 360 0 372z"/><path class="beach" d="M640 0c-30 40-10 70-50 96s-70 10-110 60-120 40-170 92-90 30-130 76S60 360 0 372v26c70-12 140-12 196-58s90-38 138-88 112-40 164-92 72-34 116-66 34-60 60-98z"/>
    <path class="road" data-road d="M20 120C140 60 200 190 320 120S480 60 560 20"/>
    <g class="waves">${Array.from({ length: 16 }, (_, i) => `<path d="M${420 + ((i * 137) % 440)} ${210 + ((i * 71) % 240)}q10-9 20 0t20 0"/>`).join("")}</g>
    <g transform="translate(345 205) scale(.2)">${Array.from({ length: 12 }, (_, i) => `<path class="${i % 2 ? "pa" : "pb"}" d="M200 200L${200 + 184 * Math.cos((i * Math.PI) / 6)} ${200 + 184 * Math.sin((i * Math.PI) / 6)}A52 52 0 0 1 ${200 + 184 * Math.cos(((i + 1) * Math.PI) / 6)} ${200 + 184 * Math.sin(((i + 1) * Math.PI) / 6)}Z"/>`).join("")}</g><text x="430" y="252">You, in the shade</text>
    ${places.map(([id, n, , , , x, y], i) => `<g class="pin ${i ? "" : "on"}" data-pin="${id}" tabindex="0" role="button" aria-label="${n}" aria-pressed="${!i}" transform="translate(${x} ${y})"><circle r="26"/><path d="M0 11c-8-9-12-14-12-20a12 12 0 0 1 24 0c0 6-4 11-12 20z"/></g>`).join("")}
  </svg>
  <div class="tell" aria-live="polite">${places.map(([id, n, im, alt, d], i) => `<div data-tell="${id}" ${i ? "hidden" : ""}>${pic(im, alt, 1024, 683)}<h2>${n}</h2><p>${d}</p></div>`).join("")}</div></div></section>
<section class="come"><h2>Getting to us</h2><ol><li><b>By air</b> Dabolim airport, then 50 minutes by road. We send a car for ₹1,800.</li><li><b>By train</b> Canacona station is 12 minutes away. Wave at the orange van.</li><li><b>By bus</b> Get off at the banyan tree. Everyone knows the banyan tree.</li></ol></section>`,
  },
  {
    path: "book",
    title: "Book",
    html: `
<section class="booking"><h1 data-in>Come and do nothing</h1>
<form data-stay data-in>
  <div class="cal"><div class="cal-h"><button type="button" data-month="-1" aria-label="Previous month">←</button><h2 data-title aria-live="polite"></h2><button type="button" data-month="1" aria-label="Next month">→</button></div><div class="wk" aria-hidden="true">${["M", "T", "W", "T", "F", "S", "S"].map((d) => `<span>${d}</span>`).join("")}</div><div class="days" data-days></div><p class="hint" data-hint>Choose the day you arrive.</p></div>
  <div class="side"><fieldset><legend>Key</legend>${rooms.map((r, i) => `<label><input type="radio" name="room" value="${r.price}" data-id="${r.id}" data-name="${r.name}" ${i ? "" : "checked"}><span>${r.name}<b>${inr(r.price)}</b></span></label>`).join("")}</fieldset>
  <label class="chk"><input type="checkbox" name="car" value="1800"><span>Collect us from the airport, ₹1,800</span></label>
  <p class="sum" aria-live="polite"><span data-nights>No dates yet</span><b data-sum>₹0</b></p>
  <label class="mail">Your email<input type="email" name="mail" required autocomplete="email"></label><button class="hp-btn" type="submit">Ask for these dates</button><p role="status"></p></div>
</form></section>`,
  },
];

const nav = [["rooms", "Rooms"], ["eat", "Eat"], ["around", "Around"], ["book", "Book"]];

export const hotelParasol: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="hp" data-page="${path || "home"}">
  <header class="hp-nav"><a class="name" href="${at()}">${parasol("sm")}<span>Hotel Parasol</span></a><nav aria-label="Hotel Parasol">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></header>
  ${html}
  <footer class="hp-foot"><div class="awning" aria-hidden="true"></div><p class="bye">Shake the sand off.<br>See you next year.</p><div><p>Crescent Beach Road, Agonda<br>South Goa 403702</p><p>Check in from 2 PM<br>Check out whenever you wake, before 12</p></div><p class="fine">Concept design by Tevanza. Fictional hotel. Photography is public domain. Sea footage by Nature video, HD - 4K, <a href="https://creativecommons.org/licenses/by/3.0" rel="noopener" target="_blank">CC BY 3.0</a>.</p></footer>
</div>`,
};
