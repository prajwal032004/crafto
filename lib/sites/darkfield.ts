import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/darkfield/${page && `${page}/`}`;
const arrow = `<span class="sq" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12L12 4M5 4h7v7"/></svg></span>`;
const eye = (t: string) => `<p class="eye">${t}</p>`;

/** Line drawings of three constellations, in their true shapes. */
const orion = `<svg class="mol" viewBox="0 0 320 420" role="img" aria-label="Line drawing of Orion"><path data-link d="M86 70L236 84M86 70L136 214M236 84L176 196M136 214L156 205L176 196M136 214L108 362M176 196L250 346M108 362L250 346M86 70L152 28L236 84"/><circle cx="86" cy="70" r="15" class="pk"/><circle cx="236" cy="84" r="9"/><circle cx="152" cy="28" r="5"/><circle cx="136" cy="214" r="8"/><circle cx="156" cy="205" r="8"/><circle cx="176" cy="196" r="7"/><circle cx="108" cy="362" r="8"/><circle cx="250" cy="346" r="16"/><circle cx="158" cy="262" r="4"/><circle cx="160" cy="280" r="5" class="pk"/></svg>`;

const domes: [string, string, number, string, string][] = [
  ["Vega", "For two", 14500, "The roof is one sheet of curved glass above the bed. There is no lamp, only a red torch.", "M20 110a80 80 0 0 1 160 0zM100 30v80M20 110h160M44 62q56 26 112 0"],
  ["Altair", "For two, and a child", 16800, "A second, smaller window at pillow height, because somebody always wakes at four.", "M20 110a80 80 0 0 1 160 0zM20 110h160M60 110a40 60 0 0 1 80 0M100 30v20"],
  ["Deneb", "For four", 24500, "Two rooms and a deck with its own six-inch telescope. You will be shown how to use it.", "M8 110a60 60 0 0 1 120 0zM92 110a50 50 0 0 1 100 0M8 110h184M68 50v60"],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero"><canvas data-sphere aria-hidden="true"></canvas><div class="mid">${eye("Stargazing camp, 90 minutes from any streetlight")}<h1 data-in>Turn off the lights</h1><p class="lead">Nine glass domes, four telescopes and a guide who still gets excited about Saturn.</p><a class="cta" href="${at("nights")}">Find a dark night</a></div><p class="hint">Every dot is a real star. Drag to turn the sky.</p></section>
<section class="band" data-adapt><canvas data-dark aria-hidden="true"></canvas><div class="w"><div>${eye("Give it twenty minutes")}<h2>Your eyes are slower than you think</h2><p class="lead" data-adaptt aria-live="polite">You have just walked out of a lit room. The sky looks empty.</p><label class="rng"><span>Minutes in the dark</span><input type="range" min="0" max="20" value="0" data-mins></label></div><p class="stat"><b data-mag>21</b><span>stars you can see</span></p></div></section>
<section class="w exp"><div class="stack">${([["sky", "Tonight's sky", "The real sky above the camp, worked out on your screen. Pick an hour and find your way around."], ["nights", "Dark nights", "We open only when the moon is thin or late. The calendar does the sums for you."], ["stay", "The domes", "Warm bed, cold roof. Breakfast is at eleven, because you will have been up."]] as const).map(([p, h, d]) => `<a class="fcard" href="${at(p)}"><div><h3>${h}</h3><p>${d}</p></div>${arrow}</a>`).join("")}</div><div class="molw">${orion}<p><b>Betelgeuse</b> is the pink one at the shoulder. The glow under the belt is a nursery of new stars.</p></div></section>
<section class="w night3"><h2>One night here</h2><ol>${[["7 PM", "Supper, early", "Eat while you can still see your plate. At eight, every light goes out."], ["9 PM", "First look", "Names for the bright ones, and a short walk with a red torch."], ["11 PM", "The big telescope", "Saturn, if Saturn is up. Grown adults have been known to squeak."], ["3 AM", "The bell", "One soft ring if something is worth getting up for. You may ignore it."], ["11 AM", "Breakfast", "Everyone tells everyone what they saw. Accounts differ."]].map(([t, h, d]) => `<li><span>${t}</span><h3>${h}</h3><p>${d}</p></li>`).join("")}</ol></section>`,
  },
  {
    path: "sky",
    title: "Tonight's sky",
    html: `
<section class="skyp"><canvas data-sky tabindex="0" role="img" aria-label="Map of the sky above the camp. The details are listed beside it."></canvas><div class="panel">${eye("Looking straight up")}<h1 data-in>Above the camp</h1><p class="when" data-when></p><label class="rng"><span>Hour</span><input type="range" min="18" max="30" step="0.25" value="21" data-hr></label><label class="rng"><span>Day of the year</span><input type="range" min="0" max="364" value="0" data-doy></label><div class="tog"><button type="button" class="gb" data-lines aria-pressed="true">Figures</button><button type="button" class="gb" data-names aria-pressed="true">Names</button><button type="button" class="gb" data-tonight>Tonight, 9 PM</button></div><div class="found" aria-live="polite"><p data-found>Point at a figure to learn its name.</p></div><p class="eye">High in the sky now</p><ul data-high></ul></div></section>
<section class="w legend"><p>The map is calculated for 15.1° N, 78.4° E from a public catalogue of 2,061 stars. North is at the top and east is on the left, because you are looking up.</p><p>Planets and the moon are not drawn. Ask the guide, who has opinions about Jupiter.</p></section>`,
  },
  {
    path: "nights",
    title: "Dark nights",
    html: `
<section class="w head">${eye("We close for the full moon")}<h1 data-in>Pick a dark one</h1><p class="lead">The moon is the only streetlight we cannot switch off. These are the next nights when it stays out of the way.</p></section>
<section class="w cal"><div class="mhead"><button type="button" class="gb" data-prev aria-label="Earlier month">Earlier</button><h2 data-month aria-live="polite"></h2><button type="button" class="gb" data-nextm aria-label="Later month">Later</button></div><div class="dow" aria-hidden="true">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span>${d}</span>`).join("")}</div><div class="days" data-days></div><p class="key"><span class="k1"></span>Open<span class="k2"></span>Closed, too bright</p></section>
<section class="w rec"><form class="deep" data-book><div><h2 data-chosen>Choose a night above</h2><p data-moon>We will tell you when the moon rises and sets.</p></div><label>Dome<select name="dome">${domes.map(([n, w]) => `<option value="${n}">${n}, ${w.toLowerCase()}</option>`).join("")}</select></label><label>Nights<select name="n"><option>1</option><option>2</option><option>3</option></select></label><label>Name<input name="name" required autocomplete="name"></label><label>Email<input type="email" name="email" required autocomplete="email"></label><div class="pay"><p class="stat"><b data-total>₹14,500</b><span>supper, sky and breakfast</span></p><button class="cta" type="submit">Hold this night</button></div><p role="status"></p></form></section>`,
  },
  {
    path: "stay",
    title: "The domes",
    html: `
<section class="w head">${eye("Nine domes, three sizes")}<h1 data-in>A warm bed under a cold sky</h1></section>
<section class="w domes">${domes.map(([n, w, p, d, path], i) => `<article class="kelp"><svg viewBox="0 0 200 130" aria-hidden="true"><path data-link d="${path}"/>${Array.from({ length: 9 }, (_, k) => `<circle cx="${14 + ((k * 47 + i * 29) % 176)}" cy="${6 + ((k * 31 + i * 17) % 40)}" r="${k % 3 ? 1 : 2}"/>`).join("")}</svg><h2>${n}</h2><p class="eye">${w}</p><p>${d}</p><p class="stat"><b>₹${p.toLocaleString("en-IN")}</b><span>a night, for everyone in it</span></p></article>`).join("")}</section>
<section class="w two"><div><h2>What to bring</h2><p>Nights drop to 11°C in December. The roof opens, so the cold does come in.</p></div><ul>${["A warm hat, even in April", "Shoes you can find in the dark", "A red torch, or borrow ours", "Nothing with a blue screen", "One question about the universe"].map((x) => `<li>${x}</li>`).join("")}</ul></section>
<section class="w rec"><div class="deep rules"><h2>The four rules of the dark</h2><ol>${[["No white light after eight", "One phone screen undoes twenty minutes for everybody."], ["Walk, don't drive", "Cars stay at the gate, 400 metres away."], ["Whisper after eleven", "Sound carries when there is nothing to see."], ["If you see something, say it", "We all want to know."]].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></div></section>`,
  },
  {
    path: "notes",
    title: "Field notes",
    html: `
<section class="w head">${eye("Written with a red torch")}<h1 data-in>Field notes</h1></section>
<section class="w notes">${([
      ["When does Orion come up?", "It clears the eastern hills after supper in November and stands overhead by January. By April it is leaving as you arrive. Sit with it once a month and you will notice the year turning.", "Find it yourself: three stars in a row, evenly spaced, and nothing else in the sky like it."],
      ["Why do some stars look red?", "Because they are cooler. Betelgeuse is about 3,500 degrees at the surface, and the sun is about 5,800. A blue star such as Rigel is hotter than both.", "Find it yourself: compare Orion's shoulder with Orion's foot."],
      ["How old is the light?", "Sirius left for your eye a little under nine years ago. Light from the Pleiades has been on its way for more than four hundred.", "Find it yourself: follow Orion's belt down to Sirius, then up to a small smudge. That is the Pleiades."],
      ["Do I need a telescope?", "Not for the first two nights. Your eyes, a blanket and a little patience will do. A telescope is for when you already know where you are.", "Find it yourself: lie down. Seriously, lie down."],
    ] as const).map(([q, a, f]) => `<details class="kelp"><summary><h2>${q}</h2>${arrow}</summary><div><p>${a}</p><p class="try">${f}</p></div></details>`).join("")}</section>
<section class="w two"><div><h2>Ask the guide</h2><p>There are no silly questions, and the guide has heard most of them.</p></div><form data-ask><label>Your question<textarea name="q" rows="3" required></textarea></label><label>Email<input type="email" name="email" required autocomplete="email"></label><button class="gb" type="submit">Send it into the dark</button><p role="status"></p></form></section>`,
  },
];

const nav = [["sky", "Sky"], ["nights", "Nights"], ["stay", "Domes"], ["notes", "Notes"]];
const logo = `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13.500"/><circle cx="15" cy="15" r="2.500" class="f"/><circle cx="22" cy="9" r="1.500" class="f"/><circle cx="8" cy="18" r="1" class="f"/></svg>`;

export const darkfield: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="df" data-page="${path || "home"}">
  <header class="df-nav"><a class="lg" href="${at()}">${logo}Darkfield</a><nav aria-label="Darkfield">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><button class="red" type="button" data-red aria-pressed="false">Red light</button></header>
  ${html}
  <footer class="df-foot"><div class="w"><p class="kin" aria-hidden="true">Look up</p><nav aria-label="Footer, Darkfield">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>Concept design by Tevanza. Darkfield is a fictional camp. Star positions from d3-celestial, copyright 2015 Olaf Frohn (<a href="/sites/darkfield/LICENSE.txt">licence</a>).</p></div></footer>
</div>`,
};
