import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/halflight/${page && `${page}/`}`;
const pic = (name: string, alt: string, w = 1500, h = 1000, extra = `loading="lazy"`) =>
  `<img src="/sites/halflight/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Shot = [file: string, alt: string, note: string, w?: number, h?: number];
type Series = { id: string; name: string; kind: string; year: number; text: string; shots: Shot[] };
const series: Series[] = [
  { id: "after-closing", name: "After closing", kind: "Night", year: 2026, text: "Roads and rail yards in the hour when the last shift has gone home and the first has not woken up. We carried one lens and a flask.", shots: [
    ["late1", "Empty rail yard under floodlights", "The yard, 2:10 AM. Forty seconds.", 1800, 1026],
    ["late2", "A lit motorway running straight into the dark", "From a footbridge. The bridge shook, so we waited for a gap in the lorries.", 1500, 844],
    ["late3", "An empty avenue under orange street lamps", "They changed these lamps to white the week after. This is the last orange one we have."],
    ["late4", "A lit train carriage seen across a dark platform", "The 1:52, with nobody on it.", 1100, 1467]] },
  { id: "load-bearing", name: "Load-bearing", kind: "Buildings", year: 2025, text: "Concrete looks dead at noon. Come back when the sky is darker than the wall and it starts to breathe. Five buildings, eleven evenings.", shots: [
    ["con4", "A sand-coloured concrete tower with three round openings", "Three windows for a staircase nobody uses.", 1400, 933],
    ["con3", "A symmetrical concrete tower against a black sky", "Looking up until the neck gave in.", 1100, 1375],
    ["con2", "Light falling through a roof onto crossing concrete beams", "Four minutes in which the beam and its shadow line up.", 1100, 1650],
    ["con6", "A pale concrete wall against a clean blue sky", "The only blue sky we have ever kept.", 1400, 933],
    ["con5", "A single column in an empty concrete room", "One column. It is holding up a car park.", 1100, 1650]] },
  { id: "dry-country", name: "Dry country", kind: "Land", year: 2025, text: "Nine days driving towards places the map had stopped naming. Sand keeps the day's colour for longer than anything else we know.", shots: [
    ["dry1", "Smooth brown dunes with a sharp ridge of shadow", "The ridge moved two metres while we had lunch.", 1800, 1217],
    ["dry3", "Violet and orange desert hills with a thin winding road", "The road is in there. Give it a second."],
    ["dry2", "An empty road between low desert hills", "We sat on the line for twenty minutes. No one came.", 1400, 933],
    ["dry4", "Grass on a pale dune under a black sky", "Moonlight, eight minutes.", 1400, 933],
    ["dry5", "A road bending past red rock", "The bend that finished our spare tyre.", 1400, 866]] },
  { id: "salt", name: "Salt", kind: "Water", year: 2024, text: "One winter on one coast. Every lens came home with a white ring around it, and we have stopped cleaning them off.", shots: [
    ["salt1", "A wave bursting over dark rock at dusk", "The eleventh wave. They do come in sets.", 1800, 1198],
    ["salt2", "A single marker post in flat grey sea", "Nothing happened for two hours. We were very happy."],
    ["salt5", "White spray thrown high above a rocky shore", "Taken one second before we got wet."],
    ["salt3", "Foam pulling back from a red boulder", "Red rock, after the sun had left it.", 1400, 933],
    ["salt4", "An old wooden pier over white water", "The pier has since lost three legs.", 1400, 933]] },
  { id: "below-zero", name: "Below zero", kind: "Water", year: 2024, text: "Batteries last nine minutes at this temperature. So does the good light. It makes decisions easy.", shots: [
    ["cold1", "Ice floating on black water under a heavy sky", "Seven degrees below. The quietest place we have worked.", 1800, 1200],
    ["cold2", "Blue ice in still water under white cloud", "Blue because it is old. White ice is young."],
    ["cold3", "The cracked blue face of a glacier", "It cracked twice while we were setting up.", 1400, 933],
    ["cold4", "Snow on a forest slope in blue light", "Nine minutes past sunset, exactly."]] },
  { id: "weather", name: "Weather permitting", kind: "Land", year: 2023, text: "Every other photographer drove home. Fog does what we are paid to do: it removes things until only the picture is left.", shots: [
    ["fog1", "Fog lifting off a dark pine forest", "The top line of trees is four kilometres away.", 1800, 1200],
    ["fog2", "A dark mountainside with cloud caught in the trees", "Underexposed on purpose. Print it and you will see."],
    ["fog4", "Layers of forest fading into cloud", "Five layers. On the next day, two."],
    ["fog3", "Pines at the edge of a field in heavy fog", "The field had a horse in it. We waited for the horse.", 1400, 933],
    ["fog5", "A dark green leaf curling in the shade", "What you find when you finally look down.", 1400, 933]] },
  { id: "stairwells", name: "Stairwells", kind: "Buildings", year: 2023, text: "We were meant to be photographing the lobby.", shots: [
    ["stair2", "Looking down an iron spiral staircase lit in amber", "Ninety-one steps. We counted on the way back up."],
    ["stair3", "A square stairwell with yellow railings, seen from above", "Painted yellow in 1974 and never discussed since.", 1100, 1467],
    ["stair4", "A pale ribbed building corner against a white sky", "The stairs are behind this. They would not let us in.", 1100, 1546]] },
];
const lead = (s: Series, extra?: string) => pic(s.shots[0][0], s.shots[0][1], s.shots[0][3], s.shots[0][4], extra);
const find = (id: string) => series.find((s) => s.id === id)!;
const row = (s: Series) => `<a class="hl-row" href="${at("series")}?s=${s.id}" data-kind="${s.kind}"><figure data-pull>${lead(s)}</figure><span class="nm">${s.name}</span><span class="sm">${s.kind}, ${s.year}. ${s.shots.length} pictures</span></a>`;
const cities: [string, number, number, number][] = [["Kochi", 9.97, 76.24, 5.5], ["Mumbai", 19.08, 72.88, 5.5], ["Delhi", 28.61, 77.21, 5.5], ["Leh", 34.15, 77.58, 5.5], ["Singapore", 1.35, 103.82, 8], ["Dubai", 25.2, 55.27, 4], ["Lisbon", 38.72, -9.14, 0], ["London", 51.51, -0.13, 0], ["New York", 40.71, -74.01, -5], ["Tokyo", 35.68, 139.69, 9], ["Reykjavik", 64.15, -21.94, 0], ["Cape Town", -33.92, 18.42, 2]];
const prints: [string, string, string][] = [["salt2", "Marker post", "land"], ["dry1", "The ridge", "land"], ["con3", "Looking up", "tall"], ["cold1", "Black water", "land"], ["stair3", "Yellow rail", "tall"], ["fog1", "Four kilometres", "land"]];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hl-hero" data-hero><canvas data-liquid aria-hidden="true"></canvas><h1><span data-line>Half</span><span data-line>light</span></h1>
  <p class="cap">Photographers of places, at the end of the day</p>
  <a class="badge" href="#hl-words" aria-label="Scroll down"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="hl-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#hl-ring" textLength="284">scroll down · scroll down ·</textPath></text></svg><i aria-hidden="true">↓</i></a></section>
<section class="words" id="hl-words"><h2 data-read>There are about twenty minutes between the sun leaving and the lamps winning. We have built a whole studio in there.</h2><div><p>We photograph buildings, land and water for architects, hotels, publishers and anyone who owns a good view. We arrive early, wait a long time, and work very fast.</p><a class="pill" href="${at("light")}">When is it tonight?</a></div></section>
<section class="reel" data-film><video muted loop playsinline preload="none" poster="/sites/halflight/film.webp" aria-label="A short film of our photographs: dunes, ice, waves and empty roads"><source src="/sites/halflight/film.mp4" type="video/mp4"></video><button type="button" class="pill on-dark" data-play>Play the film</button></section>
<section class="picks"><h2 class="anchor" data-in>Recent evenings</h2>${["dry-country", "after-closing", "load-bearing", "below-zero"].map((id) => row(find(id))).join("")}<a class="pill" href="${at("work")}">All seven series</a></section>
<section class="nobody"><h2 data-read>Nobody is ever in the frame.</h2><div><p>It is our one rule. A person gives a picture its answer too quickly. Leave them out and you start looking at the room, the weather, and who might have just left.</p><p>We have turned down weddings, a minister, and one very patient dog.</p></div></section>
<section class="index" data-index><h2>Everything, in order</h2><ol>${series.map((s, i) => `<li><a href="${at("series")}?s=${s.id}" data-peek="${s.shots[1][0]}"><span>${String(i + 1).padStart(2, "0")}</span><b>${s.name}</b><span>${s.kind}</span><span>${s.year}</span></a></li>`).join("")}</ol><div class="peek" data-peekbox aria-hidden="true"></div></section>
<section class="three"><a href="${at("prints")}">${pic("salt2", "A single marker post in flat grey sea")}<h3>Prints</h3><p>Six pictures on cotton paper, made to order and numbered in pencil.</p></a><a href="${at("studio")}">${pic("cam1", "An old twin-lens camera on dark wood", 1400, 933)}<h3>The studio</h3><p>Two photographers, one van, and a cupboard full of tripods.</p></a><a href="${at("commission")}">${pic("con5", "A single column in an empty concrete room", 1100, 1650)}<h3>Commission us</h3><p>Tell us about the place. We will tell you what time to leave the gate open.</p></a></section>`,
  },
  {
    path: "work",
    title: "Work",
    html: `
<section class="top"><h1 data-in>Work</h1><div class="sift"><div role="group" aria-label="Filter by subject">${["All", "Buildings", "Land", "Water", "Night"].map((k, i) => `<button type="button" data-filter="${k}" aria-pressed="${!i}">${k}</button>`).join("")}</div><div role="group" aria-label="View"><button type="button" data-view="pictures" aria-pressed="true">Pictures</button><button type="button" data-view="list" aria-pressed="false">List</button></div></div><p role="status" data-count>7 series</p></section>
<section class="picks all" data-rows>${series.map(row).join("")}</section>`,
  },
  {
    path: "series",
    title: "Series",
    html: `
${series.map((s, i) => `<article class="ser" data-ser="${s.id}" ${i ? "hidden" : ""}><header><h1>${s.name}</h1><p>${s.text}</p><dl><div><dt>Subject</dt><dd>${s.kind}</dd></div><div><dt>Year</dt><dd>${s.year}</dd></div><div><dt>Pictures</dt><dd>${s.shots.length}</dd></div></dl></header>
<div class="wall n${s.shots.length}">${s.shots.map(([f, alt, note, w, h], k) => `<figure><button type="button" data-open="${k}" aria-label="Open larger: ${alt}">${pic(f, alt, w, h, i || k ? `loading="lazy"` : "")}</button><figcaption>${note}</figcaption></figure>`).join("")}</div>
<a class="next" href="${at("series")}?s=${series[(i + 1) % series.length].id}"><span>Next</span><b>${series[(i + 1) % series.length].name}</b></a></article>`).join("")}
<dialog class="box" data-box aria-label="Picture"><img src="/sites/halflight/late1.webp" alt="" loading="lazy"><p></p><div><button type="button" data-step="-1">Previous</button><span data-num></span><button type="button" data-step="1">Next</button><button type="button" data-shut>Close</button></div></dialog>`,
  },
  {
    path: "light",
    title: "Tonight's light",
    html: `
<section class="sky" data-hero><canvas data-liquid aria-hidden="true"></canvas><div class="ask"><h1 data-in>The good light in <select data-city aria-label="City">${cities.map(([n, a, o, z]) => `<option data-lat="${a}" data-lon="${o}" data-z="${z}">${n}</option>`).join("")}</select></h1><p class="big" data-window aria-live="polite">18:20 to 18:44</p><p data-say></p></div></section>
<section class="day"><div class="pickday"><label>Date<input type="date" data-date></label><label class="drag">Time of day<input type="range" min="0" max="1439" value="1110" data-time></label><p data-now aria-live="off"></p></div>
<svg viewBox="0 0 1000 320" data-curve role="img" aria-label="Height of the sun through the day"><g data-bands></g><line x1="0" x2="1000" y1="170" y2="170"/><path data-path fill="none"/><circle r="9" data-sun/></svg><div class="hours" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
<dl class="times">${[["dawn", "Morning half-light"], ["rise", "Sunrise"], ["set", "Sunset"], ["dusk", "Evening half-light"]].map(([k, l]) => `<div><dt>${l}</dt><dd data-t="${k}">-</dd></div>`).join("")}</dl><p class="how">Worked out on your device from the position of the sun. Right to within a couple of minutes on flat ground. Mountains and tall neighbours will take some of it. Times ignore summer clock changes.</p></section>
<section class="words"><h2 data-read>What to do with twenty minutes: arrive an hour before, put the camera down, and walk around without it.</h2><div><p>The sky goes from brighter than the building, to equal, to darker. Equal is the picture. It lasts about ninety seconds.</p><a class="pill" href="${at("commission")}">Let us wait for you</a></div></section>`,
  },
  {
    path: "prints",
    title: "Prints",
    html: `
<section class="top"><h1 data-in>Prints</h1><p class="say">On 310 gram cotton paper. We print after you order, sign in pencil, and stop at thirty of each.</p></section>
<section class="shopp"><div class="room" data-room><div class="frame" data-frame>${pic("salt2", "A single marker post in flat grey sea", 1500, 1000, "")}</div><span class="seat" aria-hidden="true"></span><p data-scale>60 by 40 cm, above a two-metre bench</p></div>
<form data-print><fieldset class="thumbs"><legend>Picture</legend>${prints.map(([f, n, o], i) => `<label><input type="radio" name="pic" value="${f}" data-name="${n}" data-shape="${o}" ${i ? "" : "checked"}>${pic(f, "", 1500, 1000)}<span>${n}</span></label>`).join("")}</fieldset>
<fieldset class="opts"><legend>Long side</legend>${[[40, 6500], [60, 11500], [90, 19800], [120, 32000]].map(([s, p], i) => `<label><input type="radio" name="size" value="${s}" data-price="${p}" ${i === 1 ? "checked" : ""}><span>${s} cm</span></label>`).join("")}</fieldset>
<fieldset class="opts"><legend>Frame</legend>${[["none", "No frame", 0], ["black", "Black", 5200], ["white", "White", 5200], ["oak", "Oak", 7400]].map(([v, l, p], i) => `<label><input type="radio" name="frame" value="${v}" data-price="${p}" ${i === 1 ? "checked" : ""}><span>${l}</span></label>`).join("")}</fieldset>
<p class="sum"><b data-sum>${inr(16700)}</b><span>with delivery in India. Ready in twelve days.</span></p><label class="txt">Email<input type="email" name="email" required autocomplete="email"></label><button class="pill" type="submit">Reserve this print</button><p role="status"></p></form></section>
<section class="faq"><h2>Before it goes on the wall</h2>${[["Which wall?", "One that never gets direct sun. If you only have sunny walls, choose a frame with museum glass, and ask us first."], ["How high?", "The middle of the picture at 145 cm from the floor. Everyone hangs them too high."], ["What if it arrives bent?", "Send a photo of the tube, and we print another. It has happened twice."], ["Can I have a picture that is not here?", "Often, yes. Tell us the series and we will check whether the file is good enough to be large."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`,
  },
  {
    path: "studio",
    title: "Studio",
    html: `
<section class="top"><h1 data-in>Two photographers and a lot of waiting</h1></section>
<section class="wide" data-pull>${pic("cam2", "An old film camera on a wooden shelf", 1400, 934, "")}</section>
<section class="words"><h2 data-read>We started because one of us kept missing dinner to look at a car park.</h2><div><p>That was in 2016. The car park became a book, the book became a job, and the job now has a van. We still go out on most evenings, paid or not.</p><p>We work from an old rope store in Fort Kochi. There is one table, one good chair, and a wall where nothing may hang for longer than a month.</p></div></section>
<section class="steps"><h2 class="anchor" data-in>How an evening goes</h2><ol>${[["-3 h", "We walk it", "No cameras. We find the three places to stand and the one thing that has to be moved."], ["-1 h", "We set up", "Two tripods, levelled. Someone switches off the security light."], ["0", "The sun goes", "This is when most people pack up. We have tea."], ["+14 min", "We work", "Nine to fifteen exposures. Nobody talks."], ["+24 min", "It is over", "We pack in the dark and drive home with the windows open."], ["+6 days", "You get it", "Ten finished pictures, not two hundred to choose from."]].map(([t, h, p]) => `<li><span>${t}</span><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></section>
<section class="kit-l"><figure data-pull>${pic("cam3", "A small film camera on a pale ledge", 1400, 933)}</figure><div><h2>What is in the van</h2><ul><li>Two technical cameras, one of them older than us</li><li>Four lenses, all wide, all scratched</li><li>Three tripods, because one is always in the sea</li><li>Black cloth, gaffer tape, a spirit level</li><li>A folding ladder that is not allowed in lifts</li></ul></div></section>
<section class="where"><h2>Where to find us</h2><div><h3>Kochi</h3><p>Rope Store, Calvathy Road<br>Fort Kochi 682001</p></div><div><h3>Viewing days</h3><p>Fridays, 2 to 5 PM<br>Please write first</p></div><div><h3>Write</h3><p>hello@halflight.example<br>We answer in the mornings</p></div></section>`,
  },
  {
    path: "commission",
    title: "Commission",
    html: `
<section class="top"><h1 data-in>Tell us about the place</h1><p class="say">The figure changes as you choose. It is an honest guess, and the real quote is rarely more than a tenth away.</p></section>
<section class="comm"><form data-comm><fieldset class="opts"><legend>What is it?</legend>${[["A building", 48000], ["A hotel", 62000], ["A landscape", 40000], ["An object", 28000]].map(([l, p], i) => `<label><input type="radio" name="what" value="${l}" data-price="${p}" ${i ? "" : "checked"}><span>${l}</span></label>`).join("")}</fieldset>
<label class="drag">Evenings on site <output data-ev>2</output><input type="range" name="days" min="1" max="8" value="2"></label>
<fieldset class="opts"><legend>Also</legend>${[["From the air", 22000], ["A short film", 45000], ["Large prints", 18000]].map(([l, p]) => `<label><input type="checkbox" name="also" value="${l}" data-price="${p}"><span>${l}</span></label>`).join("")}</fieldset>
<label class="txt">Where is it?<input name="where" required></label><label class="txt">Your email<input type="email" name="email" required autocomplete="email"></label><label class="txt">What should we not photograph?<textarea name="not" rows="3"></textarea></label><button class="pill" type="submit">Send it over</button><p role="status"></p></form>
<aside><p>About</p><b data-est aria-live="polite">${inr(96000)}</b><p data-line>Two evenings, a building. Ten finished pictures, yours to use for five years.</p></aside></section>`,
  },
];

const nav = [["work", "Work"], ["light", "Light"], ["prints", "Prints"], ["studio", "Studio"], ["commission", "Commission"]];

export const halflight: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="hl" data-page="${path || "home"}">
  <header class="hl-nav"><a class="lg" href="${at()}">halflight</a><p data-clock>Fort Kochi</p><button type="button" data-menu aria-expanded="false" aria-controls="hl-menu">Menu</button><nav id="hl-menu" aria-label="Halflight">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></header>
  ${html}
  <footer class="hl-foot"><a class="end" href="${at("commission")}">See you at dusk</a><div><p>Rope Store, Calvathy Road<br>Fort Kochi 682001</p><p>hello@halflight.example<br>Fridays, 2 to 5 PM</p><p>Concept design by Tevanza. A fictional studio.<br>Photography is in the public domain.</p></div></footer>
</div>`,
};
