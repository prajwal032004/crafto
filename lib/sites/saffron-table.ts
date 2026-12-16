import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/saffron-table/${page && `${page}/`}`;
const img = (name: string) => `/sites/saffron-table/${name}.webp`;
const pic = (name: string, alt: string, w: number, h: number, extra = `loading="lazy"`) =>
  `<img src="${img(name)}" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;

/* ---------- The thali: six dishes around one table ---------- */
const thali = [
  ["redcurry", "Kokum prawn curry", "Coconut, kokum and red chilli, loosened with prawn stock. Comes with two red rice appams.", "₹620", 2],
  ["corn", "Charred bhutta", "Corn turned over mango-wood coals, then lime, chilli butter and a heavy hand of chaat masala.", "₹290", 2],
  ["biryani", "Jackfruit dum biryani", "Sealed with dough, cooked for three hours, opened at your table so you get the first steam.", "₹480", 1],
  ["naan", "Burnt garlic naan", "Slapped onto the tandoor wall. Garlic goes on twice: once before the fire, once after.", "₹120", 0],
  ["curry", "Coriander dal", "Yellow dal, finished with browned ghee, fresh coriander and more lime than you expect.", "₹260", 1],
  ["tiramisu", "Filter coffee tiramisu", "Savoiardi soaked in decoction, jaggery mascarpone, shaved Coorg chocolate.", "₹340", 0],
] as const;
const heat = (n: number) =>
  `<span class="heat" role="img" aria-label="${["No heat", "Mild heat", "Hot"][n]}">${[1, 2].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;

/* ---------- Menu ---------- */
type Dish = [name: string, note: string, price: number, tags: string];
const menu: [string, string, Dish[]][] = [
  ["First, with your hands", "Small plates. Order three for two people.", [
    ["Charred bhutta", "Lime, chilli butter, chaat masala, aged cheese", 290, "veg hot"],
    ["Tandoori cauliflower", "Cashew cream, pickled stems, burnt lemon", 310, "veg"],
    ["Ghee roast chicken wings", "Byadgi chilli, tamarind, curry leaf crumb", 390, "hot"],
    ["Beetroot galouti", "Smoked over clove, ulte tawe ka paratha", 340, "veg"],
    ["Crab pepper fry", "Tellicherry pepper, garlic, soft bun", 560, "hot"],
  ]],
  ["From the fire", "Mango wood and coconut shell. Nothing here sees a gas flame.", [
    ["Smoked ghee roast chicken", "Half a bird, tamarind glaze, curry leaf", 540, "hot"],
    ["Lamb shoulder, 14 hours", "Black cardamom, charred onion, mint", 890, ""],
    ["Whole pomfret", "Green chilli, raw mango, banana leaf", 780, "hot"],
    ["Paneer on coals", "Mustard, honey, long pepper", 420, "veg"],
  ]],
  ["In the pot", "Everything slow. All of it made for sharing.", [
    ["Kokum prawn curry", "Coconut, kokum, red rice appam", 620, "hot"],
    ["Jackfruit dum biryani", "Sealed with dough, burnt onion raita", 480, "veg"],
    ["Coriander dal", "Browned ghee, lime", 260, "veg"],
    ["Mutton kosha", "Mustard oil, potatoes, two-day gravy", 640, "hot"],
    ["Aubergine salan", "Peanut, sesame, tamarind", 360, "veg"],
  ]],
  ["Bread and rice", "For mopping. We will judge a clean bowl kindly.", [
    ["Burnt garlic naan", "From the tandoor, garlic ghee", 120, "veg"],
    ["Ulte tawe ka paratha", "Saffron milk, cooked on an upturned pan", 140, "veg"],
    ["Ghee rice", "Fried shallot, cashew", 160, "veg"],
  ]],
  ["Last, and late", "The kitchen takes dessert orders until 12.40 AM.", [
    ["Filter coffee tiramisu", "Decoction, jaggery mascarpone", 340, "veg"],
    ["Saffron kulfi", "Pistachio, sea salt, no food colouring", 260, "veg"],
    ["Warm gulab jamun", "Rum syrup or rose syrup, you choose", 280, "veg"],
  ]],
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");
const menuList = menu
  .map(([title, note, dishes]) => `
  <section class="course" id="${slug(title)}">
    <header><h2>${title}</h2><p>${note}</p></header>
    <ul>${dishes.map(([n, d, p, tags]) => `
      <li data-tags="${tags}"><button type="button" data-order="${n}" data-price="${p}" aria-pressed="false">
        <span class="n">${n}${tags.includes("veg") ? `<i class="veg">Veg</i>` : ""}${tags.includes("hot") ? `<i class="hot">Hot</i>` : ""}</span>
        <span class="d">${d}</span><span class="p">₹${p}</span></button></li>`).join("")}</ul>
  </section>`)
  .join("");

/* ---------- Tasting ---------- */
const six = [
  ["anise", "Smoke", "Rasam, poured through star anise smoke", "You smell this one a good ten seconds before you taste it."],
  ["garlic", "Earth", "Beetroot galouti on garlic toast", "Roots, clove and a lot of patience."],
  ["corn", "Char", "Baby corn, brown butter, fried lime leaf", "Straight off the coals. Eat it with your fingers, please."],
  ["redcurry", "Salt", "Prawn in kokum broth", "From the Malpe boats, which land at four in the morning."],
  ["biryani", "Steam", "One small pot of biryani each", "Sealed at seven. Opened in front of you at nine."],
  ["tiramisu", "Sugar", "Filter coffee tiramisu", "With a small glass of dark rum, if you are not driving."],
] as const;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="wheel" aria-label="Six dishes on tonight's table">
  <h1 class="st-h1" data-in>Come<br>hungry.<br>Stay late.</h1>
  <div class="turn" data-turn>
    ${thali.map(([im, n], i) => `<button type="button" class="dish" style="--i:${i}" data-dish="${i}" aria-label="${n}" aria-pressed="${i === 0}">${pic(im, "", 900, 900, i > 2 ? `loading="lazy"` : "")}</button>`).join("")}
  </div>
  <div class="served" data-in aria-live="polite">
    ${thali.map(([, n, d, p, h], i) => `<div class="serve" data-serve="${i}" ${i ? "hidden" : ""}><h2>${n}</h2><p>${d}</p><p class="cost">${p} ${heat(h)}</p></div>`).join("")}
    <div class="spin"><button type="button" data-step="-1" aria-label="Previous dish">←</button><button type="button" data-step="1" aria-label="Next dish">→</button><span>Turn the table</span></div>
  </div>
  <a class="st-btn big" data-in href="${at("reserve")}">Reserve a table</a>
</section>

<section class="fire">
  ${pic("embers", "Glowing embers under white ash", 1920, 1280)}
  <div><p class="huge" data-words>No gas. No shortcuts. Every dish meets a live fire before it meets you.</p>
  <a class="st-btn pale" href="${at("kitchen")}">See the kitchen</a></div>
</section>

<section class="late">
  <div class="clock" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 10v${i % 3 ? 8 : 18}" transform="rotate(${i * 30} 100 100)"/>`).join("")}<path class="arc" d="M100 100L54.3 179.2A91.4 91.4 0 0 1 145.7 20.8Z"/><g class="hand" data-hand><path d="M100 108V34"/></g><circle class="pin" cx="100" cy="100" r="6"/></svg></div>
  <div class="txt"><h2>The last table sits at 12.15 AM</h2>
  <p>Most kitchens on 100 Feet Road are stacking chairs by eleven. Ours is just getting the good coals. Come after a film, after a shift, or after a first dinner that was not enough.</p>
  <dl><div><dt>Tuesday to Thursday</dt><dd>7 PM to 12 AM</dd></div><div><dt>Friday to Sunday</dt><dd>7 PM to 1 AM</dd></div><div><dt>Monday</dt><dd>The fire rests</dd></div></dl></div>
</section>

<section class="ways">
  <a href="${at("menu")}"><span class="im">${pic("thali", "A steel plate of curries, rice and flatbread", 1024, 683)}</span><b>The menu</b><span>Twenty dishes. Build your table and see the bill before you arrive.</span></a>
  <a href="${at("tasting")}"><span class="im">${pic("dark", "A small copper bowl of curry beside rice on a dark plate", 683, 1024)}</span><b>The six</b><span>One long tasting, Thursday to Sunday, at the counter beside the fire.</span></a>
  <a href="${at("private")}"><span class="im">${pic("room", "The dining room laid for dinner, red chairs and brass lamps", 1024, 683)}</span><b>The back room</b><span>Door shut, your music, up to twenty-four people.</span></a>
</section>`,
  },
  {
    path: "menu",
    title: "Menu",
    html: `
<section class="m-top"><h1 class="st-h1" data-in>Tonight's table</h1>
  <p data-in>Tap what you fancy. We will add it up, and tell you honestly if it is too much food.</p></section>
<div class="m-wrap">
  <aside class="m-side">
    <div role="group" aria-label="Filter dishes" class="sift"><button type="button" data-sift="all" aria-pressed="true">Everything</button><button type="button" data-sift="veg" aria-pressed="false">Vegetarian</button><button type="button" data-sift="mild" aria-pressed="false">Go easy on the heat</button></div>
    <nav aria-label="Courses">${menu.map(([t]) => `<a href="#${slug(t)}">${t}</a>`).join("")}</nav>
  </aside>
  <div class="m-list">${menuList}<p class="small">Tell us about allergies when you book. Our kitchen uses nuts, dairy, shellfish and gluten every night. Prices exclude taxes.</p></div>
  <aside class="tab" aria-live="polite"><h2>Your table</h2><label>People <span class="count"><button type="button" data-people="-1" aria-label="One person fewer">−</button><output data-n>2</output><button type="button" data-people="1" aria-label="One person more">+</button></span></label>
    <ul data-tab></ul><p data-verdict>Nothing yet. Start with your hands.</p><p class="sum"><span>Each</span><b data-each>₹0</b></p><a class="st-btn" href="${at("reserve")}">Reserve with this</a></aside>
</div>`,
  },
  {
    path: "tasting",
    title: "The six",
    html: `
<section class="six-top">${pic("board", "A dark wooden board with a mortar, spices, eggs and a pan", 1920, 1280, "")}
  <div data-in><h1 class="st-h1">The six</h1><p>Six courses, eight seats, one fire. Two hours and a bit. ₹2,900 each, or ₹4,100 with a drink beside every plate.</p><a class="st-btn pale" href="${at("reserve")}">Ask for the counter</a></div></section>
<section class="six" aria-label="The six courses"><div class="rail" data-rail>
  ${six.map(([im, t, d, n], i) => `<article style="--i:${i}"><div class="disc">${pic(im, "", 900, 900)}</div><h2>${t}</h2><h3>${d}</h3><p>${n}</p></article>`).join("")}
</div></section>
<section class="rules"><h2>Before you book</h2><div><p><b>Seatings are at 7.30 and 9.45 PM</b>, Thursday to Sunday. We start together, so a late arrival joins at the course we have reached.</p><p><b>The vegetarian six is not an afterthought.</b> Say so when you book and five of the plates change completely.</p><p><b>Plans change.</b> Move or cancel free until noon the day before. After that we keep half, because the prawns are already bought.</p></div></section>`,
  },
  {
    path: "kitchen",
    title: "The kitchen",
    html: `
<section class="k-top"><h1 class="st-h1" data-in>Three things we will not rush</h1></section>
<section class="three">
  <article><div class="im">${pic("coals", "Skewers and chicken over burning wood", 1024, 683)}</div><div><h2>The fire</h2><p>Lit at two in the afternoon for a seven o'clock service. Mango wood for heat, coconut shell for the last minute, because it burns hot, clean and slightly sweet.</p><p class="fact">5 hours before the first plate</p></div></article>
  <article><div class="im">${pic("mounds", "Mounds of red chilli and turmeric in market sacks", 1400, 1400)}</div><div><h2>The masala</h2><p>Ground every morning, in small amounts, and never carried over. Byadgi chilli for colour, Guntur for trouble. What is left at midnight goes home with whoever is on last.</p><p class="fact">11 masalas, all gone by midnight</p></div></article>
  <article><div class="im">${pic("larder", "A wooden kitchen table with jars, bread and stacked plates", 1920, 1080)}</div><div><h2>The larder</h2><p>Lime pickle from two summers ago. Kanji that fizzes. Garlic turned black over six weeks. The shelf behind the pass is older than some of our regulars' marriages.</p><p class="fact">6 weeks to blacken a head of garlic</p></div></article>
</section>
<section class="scoville"><div><h2>How hot is hot?</h2><p>Slide to find your limit. We cook to it, and nobody at the pass will say a word.</p></div>
  <div class="gauge"><label for="heat">Your limit</label><input id="heat" type="range" min="0" max="4" value="2" data-heat><output data-heatword>Byadgi. Warm, red, friendly. This is where most tables sit.</output></div></section>
<section class="shot">${pic("room", "The dining room laid for dinner, red chairs and brass lamps", 1024, 683)}<p>The room seats fifty-two. The best chair is the one by the kitchen door, and no, you cannot book it.</p></section>`,
  },
  {
    path: "private",
    title: "The back room",
    html: `
<section class="p-top"><div data-in><h1 class="st-h1">Shut the door. Make some noise.</h1><p>Behind the kitchen there is one long table for twenty-four, its own speakers, and a hatch the food comes through.</p></div>${pic("bulbs", "Filament bulbs hanging at different heights", 960, 721, "data-in")}</section>
<section class="quote"><h2>Work out your evening</h2>
  <form data-quote>
    <label>Guests <output data-g>14</output><input type="range" name="g" min="8" max="24" value="14"></label>
    <fieldset><legend>The food</legend><label><input type="radio" name="food" value="1400" checked><span><b>Family style</b>Big pots down the middle. ₹1,400 each</span></label><label><input type="radio" name="food" value="1900"><span><b>From the fire</b>Lamb shoulder and whole fish. ₹1,900 each</span></label><label><input type="radio" name="food" value="2900"><span><b>The six</b>All of it, plated. ₹2,900 each</span></label></fieldset>
    <fieldset><legend>Extras</legend><label><input type="checkbox" name="x" value="450" data-per><span><b>Open bar, two hours</b>₹450 each</span></label><label><input type="checkbox" name="x" value="3500"><span><b>Cake, cut and plated</b>₹3,500</span></label></fieldset>
    <div class="total"><p>About</p><b data-total>₹19,600</b><p data-split>₹1,400 each, before taxes</p><button class="st-btn" type="submit">Hold a date</button><p role="status"></p></div>
  </form></section>
<section class="duo">${pic("glasses", "Wine glasses lined up on a polished table", 960, 640)}<div><h2>What we have hosted</h2><ul><li>Rehearsal dinners that ran past the rehearsal</li><li>A surprise sixtieth where the surprise was early</li><li>Team dinners with the phones in a bowl</li><li>One very quiet chess final</li></ul></div></section>`,
  },
  {
    path: "reserve",
    title: "Reserve",
    html: `
<section class="r-top"><h1 class="st-h1" data-in>Pull up a chair</h1>
<form class="book" data-book data-in>
  <fieldset><legend>How many?</legend><div class="seats" data-seats>${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<label><input type="radio" name="seats" value="${n}" ${n === 2 ? "checked" : ""}><span>${n}</span></label>`).join("")}</div><p class="small">More than eight? <a href="${at("private")}">Take the back room.</a></p></fieldset>
  <fieldset><legend>Which night?</legend><div class="nights" data-nights></div></fieldset>
  <fieldset><legend>What time?</legend><div class="times" data-times></div></fieldset>
  <div class="who"><label>Name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" type="tel" required autocomplete="tel" pattern="[0-9+ ]{8,}"></label><label class="wide">Anything we should know?<input name="note" placeholder="Allergies, a birthday, a first date"></label></div>
  <button class="st-btn big" type="submit">Reserve</button>
</form>
<div class="ticket" data-ticket hidden tabindex="-1"><p>Table for</p><b data-tk="seats"></b><p data-tk="when"></p><p data-tk="name"></p><p class="small">This is a concept website, so no table was really held.</p><button type="button" data-again>Change something</button></div>
</section>
<section class="find"><div><h2>Finding us</h2><p>100 Feet Road, Indiranagar, Bengaluru. Look for the orange door beside the tailor. If you have passed the petrol pump, you have gone too far.</p></div><dl><div><dt>Metro</dt><dd>Indiranagar, 9 minutes on foot</dd></div><div><dt>Parking</dt><dd>Valet from 7 PM, free</dd></div><div><dt>Step-free</dt><dd>Yes, including the washroom</dd></div></dl></section>`,
  },
];

const nav = [["menu", "Menu"], ["tasting", "The six"], ["kitchen", "Kitchen"], ["private", "Back room"]];
const logo = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19"/><path d="M20 33c-7-5-9-12 0-26 9 14 7 21 0 26zM20 33c-1-8-6-12-14-12 1 8 6 12 14 12zm0 0c1-8 6-12 14-12-1 8-6 12-14 12z"/></svg>`;

export const saffronTable: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="st" data-page="${path || "home"}">
  <header class="st-nav"><a class="mark" href="${at()}">${logo}<span>Saffron Table</span></a>
    <button type="button" class="open" data-menu aria-expanded="false" aria-controls="st-links">Menu</button>
    <nav id="st-links" aria-label="Saffron Table">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}<a class="st-btn" href="${at("reserve")}">Reserve</a></nav></header>
  ${html}
  <footer class="st-foot"><a class="foot-cta" href="${at("reserve")}">See you at nine?</a>
    <div><p>100 Feet Road, Indiranagar<br>Bengaluru 560038</p><p>Tuesday to Sunday<br>from 7 PM, until late</p><nav aria-label="Footer, Saffron Table">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav></div>
    <p class="small">Concept design by Tevanza. Saffron Table is a fictional restaurant. Public-domain photography.</p></footer>
</div>`,
};
