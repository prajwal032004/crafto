import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/popsmith/${page && `${page}/`}`;

type Pop = { id: string; name: string; tag: string[]; alt: string; line: string; five: string[]; melt: string; card: string };
/** Renders made for this brand. Sizes are the real file sizes. */
const pops: Pop[] = [
  { id: "mango", name: "Alphonso & lime", tag: ["Sour"], alt: "A two-tone orange mango ice pop with a bite taken out", line: "One mango per pop. We counted.", five: ["Alphonso mango", "Lime", "Cane sugar", "Water", "Salt"], melt: "9 min", card: "#ffd731" },
  { id: "kokum", name: "Kokum fizz", tag: ["Sour"], alt: "A deep pink and plum kokum ice pop", line: "Tastes like jumping into cold water.", five: ["Kokum", "Cane sugar", "Cumin", "Black salt", "Water"], melt: "8 min", card: "#e9ccff" },
  { id: "coconut", name: "Tender coconut", tag: ["Creamy"], alt: "A white ice pop with soft green flecks", line: "Quiet, until you find the soft bits.", five: ["Coconut water", "Coconut malai", "Cane sugar", "Lime leaf", "Salt"], melt: "7 min", card: "#55db9c" },
  { id: "jamun", name: "Jamun cream", tag: ["Creamy"], alt: "A purple ice pop with a pale cream base", line: "It will dye your tongue. That is a feature.", five: ["Jamun", "Milk", "Cream", "Cane sugar", "Lemon"], melt: "11 min", card: "#4da2ff" },
  { id: "guava", name: "Guava chilli", tag: ["Hot", "Seedy"], alt: "A pink guava ice pop with red seeds", line: "Cold first. Then not.", five: ["Pink guava", "Chilli", "Cane sugar", "Lime", "Black salt"], melt: "9 min", card: "#dceeff" },
  { id: "lime", name: "Green lime & basil", tag: ["Sour", "Seedy"], alt: "A bright green ice pop fading to pale yellow", line: "A garden that bites back.", five: ["Lime", "Sweet basil", "Basil seeds", "Cane sugar", "Water"], melt: "8 min", card: "#fb4903" },
  { id: "passion", name: "Passion fruit", tag: ["Sour", "Seedy"], alt: "A red and yellow ice pop full of black seeds", line: "Crunchy. Do not fight the seeds.", five: ["Passion fruit", "Orange", "Cane sugar", "Water", "Salt"], melt: "9 min", card: "#5c4ade" },
];
const pop = (p: Pop, extra = `loading="lazy"`) => `<img class="pop" src="/sites/popsmith/${p.id}.webp" alt="${p.alt}" width="540" height="1224" decoding="async" ${extra}>`;
const ribbon = (n: "a" | "b" | "c", w: number, h: number, extra = `loading="lazy"`) => `<img class="rib" src="/sites/popsmith/ribbon-${n}.webp" alt="" width="${w}" height="${h}" decoding="async" ${extra}>`;

const o = `stroke="#000" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
/** Peel-off stickers, drawn for this brand. */
const art: Record<string, [string, string]> = {
  sun: ["Sun", `<path ${o} fill="#ffd731" d="M60 4l12 18 20-9 1 22 22 1-9 20 18 12-18 12 9 20-22 1-1 22-20-9-12 18-12-18-20 9-1-22-22-1 9-20L-4 68l18-12-9-20 22-1 1-22 20 9z" transform="translate(4 -6) scale(.93)"/><circle cx="46" cy="54" r="5"/><circle cx="74" cy="54" r="5"/><path ${o} stroke-width="4" fill="none" d="M44 70q16 14 32 0"/>`],
  cube: ["Ice cube", `<path ${o} fill="#dceeff" d="M60 6l48 26v54l-48 28-48-28V32z"/><path ${o} fill="#fff" d="M60 6l48 26-48 28-48-28z"/><path ${o} fill="none" d="M60 60v54"/><path ${o} stroke-width="4" fill="none" d="M24 50v18M86 80l10-6"/>`],
  slice: ["Lime slice", `<circle ${o} cx="60" cy="60" r="54" fill="#55db9c"/><circle ${o} cx="60" cy="60" r="43" fill="#f6ffd9"/>${[0, 60, 120, 180, 240, 300].map((r) => `<path ${o} fill="#55db9c" d="M60 54L46 26q14-8 28 0z" transform="rotate(${r} 60 60)"/>`).join("")}`],
  bolt: ["Lightning bolt", `<path ${o} fill="#fb4903" d="M72 4L18 68h34l-12 48 60-70H64z"/>`],
  tick: ["Tick", `<path ${o} fill="#55db9c" d="M60 4c34 0 56 20 56 56s-22 56-56 56S4 96 4 60 26 4 60 4z"/><path stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M34 62l18 18 36-40"/>`],
  van: ["Ice pop van", `<path ${o} fill="#5c4ade" d="M6 30q0-8 8-8h62q8 0 8 8v6h16l16 24v26q0 6-6 6H12q-6 0-6-6z"/><path ${o} fill="#dceeff" d="M86 44h11l10 16H86z"/><path ${o} fill="#ffd731" d="M14 30h58v20H14z"/><circle ${o} cx="32" cy="92" r="13" fill="#fff"/><circle ${o} cx="90" cy="92" r="13" fill="#fff"/>`],
  heart: ["Heart", `<path ${o} fill="#e9ccff" d="M60 110C20 80 6 62 6 40 6 8 46 2 60 32 74 2 114 8 114 40c0 22-14 40-54 70z"/>`],
  coin: ["Ten rupee coin", `<circle ${o} cx="60" cy="60" r="54" fill="#ffd731"/><circle ${o} cx="60" cy="60" r="43" fill="none"/><text x="60" y="78" text-anchor="middle" font-size="48" font-weight="700">₹</text>`],
};
const st = (n: string, x: number, y: number, r: number, s = 8, z = 3) => `<svg class="stk" data-peel viewBox="-4 -6 128 130" style="--x:${x}%;--y:${y}%;--r:${r}deg;--s:${s};z-index:${z}" aria-hidden="true">${art[n][1]}</svg>`;

const data = JSON.stringify(pops.map(({ id, name }) => ({ id, name }))).replace(/</g, "\\u003c");
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const stops: [number[], string, string, string][] = [
  [[0, 6], "Beach road steps", "4 PM to sold out", "By the third lamp post"],
  [[1, 3, 5], "Old library gate", "3 to 6 PM", "Yes, you may bring it in. No, they don't know."],
  [[2, 4], "Cricket ground, east side", "5 to 8 PM", "Free pop for anyone who returns a lost ball"],
  [[0, 2, 5], "Fish market lane", "11 AM to 2 PM", "The kokum sells out first"],
  [[1, 4, 6], "Station forecourt", "5 to 9 PM", "Platform 1 side, under the neem"],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero sky"><h1 aria-label="Popsmith"><span class="w1" aria-hidden="true">POP</span><span class="w2" aria-hidden="true">SMITH</span></h1>${ribbon("a", 1920, 1000, `fetchpriority="high"`)}
  <div class="star" data-star>${pop(pops[0], "")}</div>${st("sun", 6, 12, -12, 10)}${st("cube", 84, 8, 14, 9)}${st("bolt", 88, 62, 10, 7)}${st("slice", 9, 68, -8, 8)}
  <div class="tagrow"><p>Real fruit on a stick.<br>Five ingredients, never six.</p><div class="acts"><a class="pill dark" href="${at("box")}">Build a box</a><a class="pill" href="${at("flavours")}">See the seven</a></div></div></section>
<section class="line white"><h2>PICK A <br>COLOUR</h2><p class="sub">Every one is the colour of its fruit. We never add any.</p>
  <ul class="parade">${pops.map((p, i) => `<li style="--i:${i}"><a href="${at("flavours")}#${p.id}">${pop(p)}<span>${p.name}</span></a></li>`).join("")}</ul></section>
<section class="melt grey" data-melt>${ribbon("b", 1500, 1300)}<div class="mt"><h2>EAT IT<br>IN <span data-min>9</span> MIN</h2>${st("sun", 92, 4, 12, 8)}</div>
  <div class="mcard"><label for="heat">How hot is it where you are?</label><output for="heat" data-deg>31°C</output><input id="heat" type="range" min="18" max="45" value="31" data-heat><p data-advice aria-live="polite">Walk and lick. Do not stop to take a photo.</p></div>
  <div class="victim" data-victim>${pop(pops[6])}<i></i></div></section>
<section class="sixbox sky"><div class="qr"><div class="tray" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<span>${pop(pops[i])}</span>`).join("")}</div><div class="lab"><h2>Six in a box, ₹540</h2><p>Packed in dry ice. At your door in two hours, still at minus 18.</p><a class="pill" href="${at("box")}">Fill yours</a></div></div>${st("van", 80, 2, -6, 14)}${st("coin", 91, 74, 12, 8)}</section>`,
  },
  {
    path: "flavours",
    title: "Flavours",
    html: `
<section class="top white"><h1>SEVEN<br>FLAVOURS</h1>${ribbon("c", 1920, 640, "")}${st("slice", 82, 14, 12, 10)}<p class="sub">Turn a card over to see everything inside it. It is a short read.</p>
  <div class="chips" role="group" aria-label="Filter flavours">${["All", "Sour", "Creamy", "Hot", "Seedy"].map((t, i) => `<button class="pill" type="button" data-f="${t}" aria-pressed="${!i}">${t}</button>`).join("")}</div></section>
<section class="cards grey"><ul data-cards>${pops.map((p) => `<li id="${p.id}" data-tags="${p.tag.join(" ")}"><div class="flip" data-flip><div class="face" style="background:${p.card}">${pop(p)}<h2>${p.name}</h2></div><div class="face back"><h3>Inside</h3><ol>${p.five.map((f) => `<li>${f}</li>`).join("")}</ol><p>${p.line}</p><p class="mini">Melts in ${p.melt} at 31°C</p></div></div><div class="cacts"><button class="pill" type="button" data-turn aria-expanded="false" aria-label="What is in ${p.name}">What's in it</button><button class="pill dark" type="button" data-put="${p.id}" aria-label="Add ${p.name} to the box">Add, ₹90</button></div></li>`).join("")}</ul><p role="status" class="said" data-said></p></section>`,
  },
  {
    path: "box",
    title: "Build a box",
    html: `
<section class="build sky"><h1>FILL THE BOX</h1><div class="bwrap"><div class="boxy"><div class="lid"><b data-count>0 of 6</b><div><button class="pill" type="button" data-luck>Surprise me</button><button class="pill" type="button" data-empty>Empty it</button></div></div><ol class="slots" data-slots aria-label="Your box">${Array.from({ length: 6 }, (_, i) => `<li><button type="button" data-slot="${i}" aria-label="Slot ${i + 1}, empty"></button></li>`).join("")}</ol><p class="tip2">Tap a pop in the box to take it out.</p></div>
  <div class="picks" role="group" aria-label="Flavours">${pops.map((p) => `<button type="button" data-add="${p.id}" style="--c:${p.card}">${pop(p, "")}<span>${p.name}</span></button>`).join("")}</div></div></section>
<section class="order white"><form data-order><h2>Where to?</h2><label>Name<input name="name" required autocomplete="name"></label><label>Area or PIN code<input name="area" required autocomplete="postal-code"></label><fieldset><legend>When</legend>${["Today, 4 to 6 PM", "Tonight, 8 to 10 PM", "Tomorrow, 4 to 6 PM"].map((t, i) => `<label class="pick"><input type="radio" name="when" value="${t}" ${i ? "" : "checked"}><span class="pill">${t}</span></label>`).join("")}</fieldset><label class="pick wide"><input type="checkbox" name="sticks" data-sticks><span class="pill">Send the sticks back for ₹30 off your next box</span></label></form>
  <div class="bill"><h2>The bill</h2><dl><div><dt data-billn>No pops yet</dt><dd data-billp>₹0</dd></div><div><dt>Dry ice and delivery</dt><dd data-billd>₹60</dd></div><div class="t"><dt>Total</dt><dd data-billt>₹0</dd></div></dl><button class="pill dark" type="button" data-pay>Order the box</button><p role="status" data-paid></p></div>${st("cube", 93, -6, 10, 7)}</section>`,
  },
  {
    path: "inside",
    title: "How it's made",
    html: `
<section class="top sky"><h1>FRUIT.<br>COLD.<br>STICK.</h1>${ribbon("b", 1500, 1300, "")}${st("tick", 78, 18, -8, 12)}<p class="sub">That is the whole factory. Here it is in a little more detail.</p></section>
<section class="steps">${([
      ["6 AM", "Cut", "Fruit comes in before the traffic. Anything we would not eat ourselves goes to a goat called Gopi.", "#ffd731", "mango"],
      ["8 AM", "Squash", "No heat, because heat makes jam. We like jam. This is not jam.", "#e9ccff", "kokum"],
      ["9 AM", "Wait", "The mix sits for two hours so the bubbles leave. Bubbles turn to ice, and ice is boring.", "#55db9c", "lime"],
      ["11 AM", "Freeze", "Down to minus 30 in forty minutes. Fast cold means small crystals, and small crystals mean soft bites.", "#4da2ff", "coconut"],
      ["Noon", "Stick", "Birch, one per pop. Send back ten and we plant something.", "#fb4903", "passion"],
    ] as const).map(([t, h, d, c, p], i) => `<article style="--c:${c};--n:${i}"><span class="pill">${t}</span><h2>${h.toUpperCase()}</h2><p>${d}</p>${pop(pops.find((x) => x.id === p)!)}</article>`).join("")}</section>
<section class="nots grey"><h2>NOT IN<br>HERE</h2><ul>${["Colour", "Stabiliser", "Flavouring", "Gelatine", "Corn syrup", "Regret"].map((n) => `<li><button type="button" data-strike aria-pressed="false">${n}</button></li>`).join("")}</ul><p class="sub">Go on, cross them out.</p></section>`,
  },
  {
    path: "find",
    title: "Find the cart",
    html: `
<section class="top grey"><h1>WHERE'S<br>THE CART?</h1>${ribbon("c", 1920, 640, "")}${st("van", 74, 42, 8, 17)}
  <div class="chips" role="group" aria-label="Choose a day">${days.map((d, i) => `<button class="pill" type="button" data-day="${i}" aria-pressed="${!i}">${d.slice(0, 3)}</button>`).join("")}</div></section>
<section class="stops sky"><h2 data-dayname>Sunday</h2><ul data-stops>${stops.map(([ds, n, t, d]) => `<li data-days="${ds.join(" ")}"><h3>${n}</h3><p>${t}</p><p>${d}</p></li>`).join("")}</ul></section>
<section class="party white"><div><h2>BORROW<br>THE CART</h2><p class="sub">Weddings, school fairs, long meetings. We bring 120 pops and one bell.</p></div><form data-borrow><label>Your name<input name="name" required autocomplete="name"></label><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Date<input type="date" name="date" required></label><label>How many mouths<input type="number" name="n" min="40" max="1000" value="120" required></label><button class="pill dark" type="submit">Ask for the cart</button><p role="status"></p></form>${st("heart", 44, 4, -10, 9)}</section>`,
  },
];

const nav = [["flavours", "Flavours"], ["inside", "How it's made"], ["find", "Find the cart"]];
const badge = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#fff" stroke="#000"/><path d="M17 10h14a5 5 0 0 1 5 5v13a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V15a5 5 0 0 1 5-5zM21 32h6v10h-6z"/><path d="M20 16v10M28 16v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
const shout = `<span>${["Cart at the beach road steps this weekend", "Mango season ends when the mangoes do", "Minus 30, plus lime", "Free pop if you return ten sticks"].map((t) => `${t}<i></i>`).join("")}</span>`;

export const popsmith: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="ps" data-page="${path || "home"}"><script type="application/json" data-pops>${data}</script>
  <div class="shout"><div>${shout}${shout.replace("<span>", `<span aria-hidden="true">`)}</div></div>
  <header class="ps-nav"><a class="badge" href="${at()}" aria-label="Popsmith home">${badge}</a><nav aria-label="Popsmith">${nav.map(([p, l]) => `<a class="pill" href="${at(p)}">${l}</a>`).join("")}</nav><a class="pill dark" href="${at("box")}">Box <span data-n>0</span></a></header>
  ${html}
  <footer class="ps-foot white"><p class="huge" aria-hidden="true">LICK</p>${ribbon("a", 1920, 1000)}<div class="fl"><nav aria-label="Footer, Popsmith">${[...nav, ["box", "Build a box"]].map(([p, l]) => `<a class="pill" href="${at(p)}">${l}</a>`).join("")}</nav><p>Concept design by Tevanza. A fictional ice pop company. The pops and ribbons are computer renders made for this design.</p></div></footer>
</div>`,
};
