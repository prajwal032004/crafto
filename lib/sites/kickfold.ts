import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/kickfold/${page && `${page}/`}`;
const img = (name: string, alt: string, w: number, h: number, extra = `loading="lazy"`) =>
  `<img src="/sites/kickfold/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Shoe = { id: string; name: string; cut: "Low" | "High"; tone: "Light" | "Dark" | "Colour"; price: number; look: string; line: string; text: string; pairs: number; folds: number };
export const shoes: Shoe[] = [
  { id: "fold-01", name: "Fold 01", cut: "Low", tone: "Colour", price: 8900, look: "White with a brick-orange toe and heel and two black bands", line: "The one we got right first.", text: "Forty-one samples went in the bin before this one. It is still the shoe we hand to people who ask what we do.", pairs: 600, folds: 14 },
  { id: "tarmac", name: "Tarmac", cut: "Low", tone: "Dark", price: 9400, look: "Black with lime bands, laces and sole", line: "For roads with no pavement.", text: "The lime yarn throws headlights back at the driver. The rest of it hides a whole monsoon of mud.", pairs: 450, folds: 14 },
  { id: "court-high", name: "Court High", cut: "High", tone: "Colour", price: 10800, look: "White with blue panels and a yellow collar", line: "Painted like the court at Nagpada.", text: "Blue key, yellow line, white everything else. The collar is folded twice so that it holds your ankle without foam.", pairs: 380, folds: 17 },
  { id: "brick-high", name: "Brick High", cut: "High", tone: "Colour", price: 10800, look: "Deep red with black panels and cream bands", line: "Will not match anything. Good.", text: "The red comes from the dust behind the factory. We posted a jar of it to the dye house and asked for that.", pairs: 380, folds: 17 },
  { id: "moss", name: "Moss", cut: "Low", tone: "Colour", price: 8900, look: "Two greens with cream bands and a gum sole", line: "Looks better in June.", text: "Two greens that were meant to be one. The second batch came out darker, and the mistake was the better shoe.", pairs: 520, folds: 14 },
  { id: "late-bus", name: "Late Bus", cut: "Low", tone: "Light", price: 8900, look: "Lilac and white with coral bands", line: "The colour of the sky at the last stop.", text: "Drawn on the back of a ticket on the 11:40 to Andheri. We kept the ticket.", pairs: 420, folds: 14 },
  { id: "paper", name: "Paper", cut: "High", tone: "Light", price: 10200, look: "All white with pale grey bands", line: "Before anybody has drawn on it.", text: "No dye at all, in any part. It arrives with a pencil in the box, and we mean it.", pairs: 300, folds: 17 },
  { id: "night-shift", name: "Night Shift", cut: "High", tone: "Dark", price: 11200, look: "Navy with teal bands and a pale sole", line: "For people who go home at six in the morning.", text: "Made with the night team at our own factory, who chose the teal and refused to discuss it.", pairs: 340, folds: 17 },
];
const size = (s: Shoe, v: string): [number, number] => v === "side" ? (s.cut === "Low" ? [911, 406] : [911, 563]) : v === "three" ? (s.cut === "Low" ? [820, 477] : [820, 640]) : s.cut === "Low" ? [608, 691] : [608, 753];
const shot = (s: Shoe, v = "side", extra?: string) => img(`${s.id}-${v}`, `${s.name}. ${s.look}`, ...size(s, v), extra);
const card = (s: Shoe) => `<a class="kf-card" href="${at("shoe")}?p=${s.id}" data-cut="${s.cut}" data-tone="${s.tone}" data-price="${s.price}"><span class="plate">${shot(s)}${img(`${s.id}-top`, "", ...size(s, "top"))}</span><span class="tagp">${s.name}</span><span class="ln"><span>${s.line}</span><b>${inr(s.price)}</b></span></a>`;
const sheet = `<svg class="sheet" viewBox="0 0 600 460" aria-hidden="true"><path class="cut" data-draw pathLength="1" d="M300 24C352 24 392 60 400 118L474 92C520 84 560 118 566 168L572 300C572 352 540 384 492 380L404 356C392 408 356 438 300 438S208 408 196 356L108 380C60 384 28 352 28 300L34 168C40 118 80 84 126 92L200 118C208 60 248 24 300 24Z"/><path class="cut" data-draw pathLength="1" d="M300 150C330 150 342 176 342 216S330 300 300 300 258 258 258 216 270 150 300 150Z"/><g class="fold">${["M200 118C188 200 186 280 196 356", "M400 118C412 200 414 280 404 356", "M126 92C112 190 104 290 108 380", "M474 92C488 190 496 290 492 380", "M214 92C260 112 340 112 386 92", "M210 392C262 366 338 366 390 392", "M258 190L200 170M258 250L192 258M342 190L400 170M342 250L408 258"].map((d) => `<path data-fold pathLength="1" d="${d}"/>`).join("")}</g><g class="holes">${[170, 200, 230, 260].map((y) => `<circle cx="236" cy="${y}" r="4"/><circle cx="364" cy="${y}" r="4"/>`).join("")}</g></svg>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="kf-hero" data-hero><div class="stagek" data-tilt>${img("hero", "Fold 01, a white low-top sneaker with a brick-orange toe, seen from the front corner", 1400, 830, `data-heroimg fetchpriority="high"`)}</div><div class="say"><h1 data-in>One sheet.<br>No glue.</h1><p>Every Kickfold starts flat, as a single piece, and is folded into a shoe.</p><a class="kf-btn w" href="${at("fold")}">Watch it fold</a></div><div class="pickr" role="group" aria-label="Change the shoe">${shoes.map((s, i) => `<button type="button" data-swap="${s.id}" aria-label="${s.name}" aria-pressed="${!i}">${shot(s, "side", "")}</button>`).join("")}</div></section>
<section class="tiles">${[["pink", "A pink and purple basketball court behind a school", "Eight shoes", "Low and high", "shop", "Shop all"], ["wire", "Sneakers hanging from a wire between two buildings", "Second fold", "Worn out is not the end", "again", "Send a pair back"], ["lanes", "White lane numbers on a red running track", "Friday, 7 PM", "A draw, not a race", "draw", "Enter the draw"], ["palms", "A basketball hoop in front of palm trees at dusk", "Find your size", "With a sheet of paper", "shoe", "Measure a foot"]].map(([f, a, k, h, p, b]) => `<article>${img(f, a, 1600, 1067)}<div><p>${k}</p><h2>${h}</h2><a class="kf-btn w" href="${at(p)}">${b}</a></div></article>`).join("")}</section>
<section class="kf-film" data-film><video muted loop playsinline preload="none" poster="/sites/kickfold/film.webp" aria-label="A short film of all eight Kickfold shoes"><source src="/sites/kickfold/film.mp4" type="video/mp4"></video><button class="kf-btn w" type="button" data-play>Play</button></section>
<section class="railw"><header><h2>All eight</h2><div><button type="button" data-rail="-1" aria-label="Back">←</button><button type="button" data-rail="1" aria-label="Forward">→</button></div></header><div class="rail" data-x tabindex="0" aria-label="All shoes">${shoes.map(card).join("")}</div></section>
<section class="onesheet"><div>${sheet}</div><div><h2>This is the whole shoe</h2><p>A usual sneaker is cut from about thirty pieces and held together with solvent glue, which is why nobody can take one apart again. Ours is one piece of knitted yarn, fourteen folds and one line of stitching.</p><dl><div><dt>Pieces in the upper</dt><dd>1</dd></div><div><dt>Glue</dt><dd>0 g</dd></div><div><dt>Cloth wasted per pair</dt><dd>9 g</dd></div></dl><a class="kf-btn" href="${at("fold")}">All fourteen folds</a></div></section>
<section class="fair">${img("net", "Looking up through a basketball net", 1400, 898)}<div><h2>Nobody should need a robot to buy shoes.</h2><p>So there is no queue to win. You have two days to put your name in. On Friday at seven the draw runs in public, and anyone can check the arithmetic.</p><a class="kf-btn w" href="${at("draw")}">See how it works</a></div></section>`,
  },
  {
    path: "shop",
    title: "All shoes",
    html: `
<section class="shopk"><header><h1>All shoes <span data-n>8</span></h1><button class="kf-btn l" type="button" data-tog aria-expanded="true" aria-controls="kf-filters">Hide filters</button><label>Sort by <select data-sort><option value="">Newest</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select></label></header>
<div class="cols"><aside id="kf-filters" data-filters>${[["cut", "Cut", ["Low", "High"]], ["tone", "Colour", ["Light", "Dark", "Colour"]]].map(([k, l, o]) => `<fieldset><legend>${l}</legend>${(o as string[]).map((v) => `<label><input type="checkbox" name="${k}" value="${v}"><span>${v === "Colour" ? "Colourful" : v}</span></label>`).join("")}</fieldset>`).join("")}<fieldset><legend>Your size (EU)</legend><div class="sz">${Array.from({ length: 11 }, (_, i) => 36 + i).map((n) => `<label><input type="radio" name="size" value="${n}"><span>${n}</span></label>`).join("")}</div></fieldset><button type="button" data-clear>Clear everything</button></aside>
<div class="gridk" data-grid>${shoes.map(card).join("")}</div></div><p class="none" data-none hidden>Nothing fits all of that. Take one filter off.</p></section>`,
  },
  {
    path: "shoe",
    title: "Shoe",
    html: `
${shoes.map((s, i) => `<article class="one" data-shoe="${s.id}" data-price="${s.price}" data-name="${s.name}" ${i ? "hidden" : ""}><div class="view"><div class="big" data-big>${shot(s, "three", i ? undefined : "")}</div><div class="angles" role="group" aria-label="Angle">${["three", "side", "top"].map((v, k) => `<button type="button" data-angle="${s.id}-${v}" aria-pressed="${!k}" aria-label="${["From the corner", "From the side", "From above"][k]}">${shot(s, v)}</button>`).join("")}</div></div>
<div class="buy"><h1>${s.name}</h1><p>${s.cut} cut. ${s.line}</p><p class="pr">${inr(s.price)}</p><p>${s.text}</p>
<form data-add><fieldset><legend>Size (EU)</legend><div class="sz">${Array.from({ length: 11 }, (_, k) => 36 + k).map((n) => `<label><input type="radio" name="z-${s.id}" value="${n}" required><span>${n}</span></label>`).join("")}</div></fieldset><button class="kf-btn f" type="submit">Put in the bag</button><a class="kf-btn l f" href="${at("draw")}">Or enter Friday's draw</a><p role="status"></p></form>
<details open><summary>What it is</summary><p>${s.look}. One knitted upper, ${s.folds} folds, one line of stitching. Natural rubber sole, sewn on so that it comes off.</p></details><details><summary>How many there are</summary><p>${s.pairs} pairs. When they go, the yarn changes and so does the name.</p></details><details><summary>Post and returns</summary><p>Free in India, three to five days. Wear them indoors for thirty days and send them back if they are wrong.</p></details></div></article>`).join("")}
<section class="foot-m"><div><h2>Measure a foot</h2><p>Stand on a sheet of paper in the evening, when feet are largest. Mark the heel and the longest toe. Measure between the marks.</p><label>Length of your foot <output data-cm>25.5 cm</output><input type="range" min="22" max="30" step="0.1" value="25.5" data-foot></label><label class="ck"><input type="checkbox" data-wide> My feet are wide</label></div><div class="fit" aria-live="polite"><svg viewBox="0 0 340 120" aria-hidden="true"><path d="M6 60H334M6 44V76M334 44V76" data-ruler/><g data-ticks></g></svg><b data-eu>41</b><p data-conv></p></div></section>
<section class="also"><h2>With the same folds</h2><div class="gridk" data-also>${shoes.map(card).join("")}</div></section>`,
  },
  {
    path: "fold",
    title: "The fold",
    html: `
<section class="ftop"><h1 data-in>Flat on Monday.<br>Walking on Friday.</h1></section>
<section class="folding" data-folding><div class="pinf"><div class="art">${sheet}<div class="done" data-done>${shot(shoes[0], "top")}</div></div><ol>${[["Knit", "One loop of yarn becomes a flat sheet, shaped as it grows. Nothing is cut out, so there is nothing to throw away."], ["Crease", "Fourteen lines are pressed in with steam. The yarn remembers them for as long as the shoe lives."], ["Fold", "The sides come up, the heel wraps round, and the toe tucks under. It takes a practised hand ninety seconds."], ["Stitch", "One line of waxed thread joins the upper to the sole. Cut that line, and you have two clean materials again."]].map(([h, p], i) => `<li data-stepf><span>${i + 1}</span><h2>${h}</h2><p>${p}</p></li>`).join("")}</ol></div></section>
<section class="cmp"><h2>What we left out</h2><table><thead><tr><th scope="col">In one pair</th><th scope="col">A usual sneaker</th><th scope="col">Kickfold</th></tr></thead><tbody>${[["Pieces in the upper", "about 30", "1"], ["Solvent glue", "about 35 g", "none"], ["Offcuts", "about 120 g", "9 g"], ["Can be resoled", "rarely", "four times"], ["Time to make", "50 minutes", "3 hours"]].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table><p>Example figures for a fictional brand. Yes, ours take longer. That is most of the price.</p></section>
<section class="dark2">${img("curve", "The curve of a red running track from above", 1100, 1103)}<div><h2>The factory has windows</h2><p>Twenty-six of us, in Ambernath, an hour out of Mumbai. Work stops at six. The night team is there because they asked to be: it is cooler, and they choose the music.</p></div></section>`,
  },
  {
    path: "draw",
    title: "The draw",
    html: `
<section class="drawt"><div><p>This Friday, 7 PM</p><h1 data-shoename>Night Shift</h1><div class="cd" data-cd role="timer" aria-label="Time left to enter">${["days", "hours", "min", "sec"].map((u) => `<span><b data-u="${u}">00</b>${u}</span>`).join("")}</div></div><div class="dshoe" data-tilt>${img("hero-night", "Night Shift, a navy high-top with teal bands", 1400, 1090, "data-drawimg")}</div></section>
<section class="enter"><div><h2>Put your name in</h2><p>One entry for each person. It costs nothing, and entering early does not help.</p></div><form data-enter><label>Email<input type="email" required autocomplete="email"></label><label>Size (EU)<select>${Array.from({ length: 11 }, (_, k) => `<option ${k === 5 ? "selected" : ""}>${36 + k}</option>`).join("")}</select></label><button class="kf-btn" type="submit">Enter</button><p role="status"></p></form></section>
<section class="proof"><div><h2>Check our arithmetic</h2><p>We publish the list of entries before the draw. Then we take a word nobody could have known in advance: the headline number of that evening's lottery in Kerala. Each entry is mixed with it and scrambled by SHA-256, the method that protects bank passwords. The smallest results win.</p><p>Change one letter and everything changes. Keep it the same and you get the same winners, on any computer, for ever. Try it.</p></div>
<form data-proof><label>The word<input name="word" value="KL-482915" maxlength="30" autocomplete="off"></label><label>Entries, one on each line<textarea name="list" rows="8" spellcheck="false">asha.41
benoy.43
chitra.38
dev.44
esha.39
farhan.42
gita.37
hari.45
indu.40
jatin.43</textarea></label><label>Pairs to give away <output data-k>3</output><input type="range" name="k" min="1" max="6" value="3"></label><button class="kf-btn" type="submit">Run the draw</button></form><ol class="res" data-res aria-live="polite"></ol></section>
<section class="cal"><h2>The next four Fridays</h2><ol data-fridays></ol></section>`,
  },
  {
    path: "again",
    title: "Second fold",
    html: `
<section class="agt">${img("wire", "Sneakers hanging from a wire between two buildings", 1800, 1200, "")}<div><h1 data-in>Please do not<br>throw them over a wire.</h1><p>Send them back. We take the stitching out, put new rubber on, and return the same shoe.</p></div></section>
<section class="rep"><div class="shoemap"><div class="spotw">${shot(shoes[4], "side", "")}${[["sole", "Sole", 60, 88], ["laces", "Laces", 48, 26], ["heel", "Heel", 8, 52], ["toe", "Toe", 88, 62], ["wash", "Dirt", 34, 50]].map(([k, l, x, y]) => `<button type="button" data-spot="${k}" style="left:${x}%;top:${y}%" aria-pressed="false" aria-label="${l}"></button>`).join("")}</div><p>Press where it is worn.</p></div><div class="bill"><h2>What it needs</h2><ul data-bill aria-live="polite"><li class="mt">Nothing yet.</li></ul><p class="tt"><span>Repair</span><b data-rt>₹0</b></p><p class="tt s"><span>A new pair</span><b>₹8,900</b></p><a class="kf-btn f" href="${at("bag")}" data-post>Ask for a return box</a></div></section>
<section class="lives"><h2>Four lives</h2><ol>${[["New", "Year 0", "One sheet, fourteen folds."], ["Resoled", "Year 2", "Same upper. New rubber. A faint line where the old thread was."], ["Resoled again", "Year 4", "By now it has your walk in it, and you would notice if we swapped them."], ["Unfolded", "Year 8 or so", "We take out the last line of thread. The sheet is spun back to yarn, the rubber is ground for a court."]].map(([h, y, p]) => `<li><span>${y}</span><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></section>
<section class="court">${img("hoop", "An old basketball hoop on a steel pole", 1100, 1650)}<div><h2>Where the old soles go</h2><p>Three hundred worn pairs, ground up, make the surface of one half-court. In this story we have laid two. The hoop was already there.</p></div></section>`,
  },
  {
    path: "bag",
    title: "Bag",
    html: `
<section class="bagk"><div><h1>Bag</h1><div data-lines aria-live="polite"></div></div><aside><h2>Summary</h2><p class="tt"><span>Shoes</span><b data-sub>₹0</b></p><p class="tt"><span>Delivery</span><b>Free</b></p><p class="tt"><span>Total</span><b data-tot>₹0</b></p><form data-pay><label>Email<input type="email" required autocomplete="email"></label><label>Delivery address<input required autocomplete="street-address"></label><button class="kf-btn f" type="submit">Place the order</button><p role="status"></p></form></aside></section>`,
  },
];

const nav = [["shop", "Shoes"], ["fold", "The fold"], ["draw", "The draw"], ["again", "Second fold"]];
const data = JSON.stringify(shoes.map(({ id, name, price, cut }) => ({ id, name, price, cut })));

export const kickfold: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="kf" data-page="${path || "home"}">
  <script type="application/json" data-shoes>${data}</script>
  <header class="kf-nav"><div class="util"><span data-next>Next draw on Friday, 7 PM</span><a href="${at("shoe")}#kf-size">Find your size</a><a href="${at("again")}">Repairs</a></div><div class="main"><a class="mark" href="${at()}" aria-label="Kickfold, home"><svg viewBox="0 0 64 36" aria-hidden="true"><path d="M2 2H20L38 34H20ZM26 2H44L62 34H44Z"/></svg></a><nav aria-label="Kickfold">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><form class="find" action="${at("shop")}" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/></svg><input name="q" aria-label="Search shoes" placeholder="Search"></form><a class="bagi" href="${at("bag")}" aria-label="Bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14v12H5zM9 8V6a3 3 0 0 1 6 0v2"/></svg><span data-count>0</span></a></div></header>
  ${html}
  <footer class="kf-foot"><div class="ft">${[["Shoes", [["shop", "All eight"], ["shoe", "Find your size"], ["bag", "Your bag"]]], ["The idea", [["fold", "How it folds"], ["draw", "Why a draw"], ["again", "Second fold"]]]].map(([h, l]) => `<div><h2>${h}</h2>${(l as string[][]).map(([p, t]) => `<a href="${at(p)}">${t}</a>`).join("")}</div>`).join("")}<div><h2>Visit</h2><p>Unit 9, Folding Lane<br>Ambernath 421501</p><p>Thursday to Sunday<br>11 AM to 7 PM</p></div><div class="lastw"><h2>On a Friday</h2><p>We write once a week, with the list and the winners.</p><form data-news><input type="email" required aria-label="Email address" placeholder="Email address" autocomplete="email"><button class="kf-btn" type="submit">Join</button><p role="status"></p></form></div></div><p class="fine">Concept design by Tevanza. Kickfold is a fictional brand. Shoes are computer renders made for this design. Photography is public domain.</p></footer>
</div>`,
};
