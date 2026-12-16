import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/maison-noor/${page && `${page}/`}`;
const src = (name: string) => `/sites/maison-noor/${name}.webp`;
const pic = (name: string, alt: string, w = 900, h = 1080, extra = `loading="lazy"`) =>
  `<img src="${src(name)}" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Piece = { id: string; name: string; kind: string; price: number; img: string; alt: string; made: string; text: string; sizes: string[]; care: string; left: number };
const pieces: Piece[] = [
  { id: "soir", name: "Soir bag", kind: "Leather", price: 28500, img: "bag", alt: "A structured black woven-leather handbag", made: "Pressed calf leather, Kanpur", text: "A straight-sided bag that stands up by itself. Two handles, one pocket, and a base wide enough for a book and a pair of flat shoes.", sizes: ["One size"], care: "Wipe with a dry cloth. Once a year, a little wax.", left: 6 },
  { id: "walk", name: "Walk brogue", kind: "Shoes", price: 16800, img: "brogue", alt: "A pair of polished brown brogues", made: "Vegetable-tanned hide, Agra", text: "Punched by hand along the seam, then left on the last for nine days. Stiff for a week, yours for ten years.", sizes: ["37", "38", "39", "40", "41", "42"], care: "Cedar trees at night. Resole when the heel thins.", left: 14 },
  { id: "morning", name: "Morning knit", kind: "Knitwear", price: 11200, img: "knit", alt: "An oatmeal ribbed knit folded on a wooden table", made: "Undyed merino, Kullu", text: "The colour is the colour of the sheep. Loose at the wrist so that it can be pushed up to wash a cup.", sizes: ["S", "M", "L"], care: "Cool hand wash. Dry flat, away from the sun.", left: 9 },
  { id: "moss", name: "Moss shawl", kind: "Knitwear", price: 8400, img: "shawls", alt: "A stack of folded shawls in white, lime and slate blue", made: "Lambswool, Kullu", text: "Two metres long, fringed by hand. In three colours taken from one rock on the Beas river.", sizes: ["Moss", "Slate", "Snow"], care: "Air it. Wash only when you must.", left: 21 },
  { id: "plain", name: "Plain shirt", kind: "Cloth", price: 6900, img: "shirts", alt: "White shirts on a black rail in warm light", made: "Handloom cotton, Maheshwar", text: "Eleven buttons, no logo. Cut slightly long at the back, for people who sit on floors.", sizes: ["XS", "S", "M", "L", "XL"], care: "Machine wash at 30. Better after twenty washes.", left: 32 },
  { id: "buckle", name: "Old buckle belt", kind: "Leather", price: 5400, img: "belt", alt: "A coiled brown leather belt with a square brass buckle", made: "Bridle leather and cast brass, Aligarh", text: "The buckle is cast from a pattern we found in a trunk. Nobody knows whose trunk.", sizes: ["75", "85", "95", "105"], care: "Leave the brass alone. It wants to go dark.", left: 11 },
  { id: "olive", name: "Olive square", kind: "Cloth", price: 9800, img: "silkcard", alt: "Olive-green silk falling in deep folds", made: "Mulberry silk, Kanchipuram", text: "Ninety centimetres of heavy silk with a hem rolled by hand. It holds a fold the way paper does.", sizes: ["One size"], care: "Dry clean, or cold water and nerve.", left: 4 },
  { id: "far", name: "Far bag", kind: "Leather", price: 36500, img: "duffelcard", alt: "A worn red-brown leather travel bag on fallen leaves", made: "Buffalo hide, Kolkata", text: "For two nights or a small move. It arrives looking new and will not look new for long, which is the point.", sizes: ["One size"], care: "Feed with oil in winter. Scratches stay.", left: 3 },
];
const data = JSON.stringify(pieces.map(({ id, name, price, img }) => ({ id, name, price, img }))).replace(/</g, "\\u003c");
const card = (p: Piece) => `<a class="piece" href="${at("piece")}?p=${p.id}" data-kind="${p.kind}" data-price="${p.price}"><span class="im">${pic(p.img, p.alt)}</span><span class="cap"><b>${p.name}</b><span>${inr(p.price)}</span></span></a>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="mn-hero"><h1 data-in>Clothes for<br>quiet rooms</h1><figure data-slow>${pic("curtain", "Plant shadows on a pale linen curtain", 1920, 1243, "")}</figure>
  <p data-in>Autumn, in eight pieces. Nothing here will shout across a street. <a href="${at("shop")}">See the eight</a></p></section>
<section class="loupe"><div class="cloth" data-loupe>${pic("silk", "Olive silk in deep folds", 1024, 640)}<span class="glass" data-glass aria-hidden="true"></span></div>
  <div><h2>Look closer</h2><p>Move over the silk. It is twenty-two momme, almost twice the weight of a usual scarf. You can hear it when you fold it.</p><a href="${at("piece")}?p=olive">The olive square</a></div></section>
<section class="pairing">${card(pieces[0])}<p class="aside">A bag should stand up when you let go of it.</p>${card(pieces[2])}</section>
<section class="rail-sec"><figure data-slow>${pic("rail", "Ivory dresses hanging in a strip of sunlight", 1024, 683)}</figure><div><h2>Made in small numbers</h2><p>We cut what we believe we can sell, and then we stop. When a piece is gone, the pattern goes in a drawer for at least three years.</p><a href="${at("atelier")}">Inside the workroom</a></div></section>
<section class="pairing two">${card(pieces[7])}<p class="aside">New leather is only a promise.</p>${card(pieces[1])}</section>`,
  },
  {
    path: "shop",
    title: "The collection",
    html: `
<section class="shop"><header><h1 data-in>Eight pieces</h1><div class="tools"><div role="group" aria-label="Filter by kind">${["All", "Cloth", "Knitwear", "Leather", "Shoes"].map((k, i) => `<button type="button" data-filter="${k}" aria-pressed="${!i}">${k}</button>`).join("")}</div><label>Order <select data-order><option value="">As shown</option><option value="up">Price, rising</option><option value="down">Price, falling</option></select></label></div></header>
  <div class="grid" data-grid>${pieces.map(card).join("")}</div><p class="found" role="status" data-found>8 pieces</p></section>`,
  },
  {
    path: "piece",
    title: "Piece",
    html: `
${pieces.map((p, i) => `<article class="one" data-piece="${p.id}" ${i ? "hidden" : ""}><figure>${pic(p.img, p.alt, 900, 1080, i ? `loading="lazy"` : "")}</figure>
  <div class="info"><h1>${p.name}</h1><p class="price">${inr(p.price)}</p><p>${p.text}</p>
  <form data-add="${p.id}"><fieldset><legend>${p.id === "moss" ? "Colour" : "Size"}</legend>${p.sizes.map((s, n) => `<label><input type="radio" name="size-${p.id}" value="${s}" ${n ? "" : "checked"}><span>${s}</span></label>`).join("")}</fieldset><button class="mn-btn" type="submit">Put in the bag</button><p role="status"></p></form>
  <details open><summary>Made of</summary><p>${p.made}</p></details><details><summary>Looking after it</summary><p>${p.care}</p></details><details><summary>How many are left</summary><p>${p.left}. We are not making more this year.</p></details></div></article>`).join("")}
<section class="also"><h2>Beside it</h2><div class="grid" data-also>${pieces.map(card).join("")}</div></section>`,
  },
  {
    path: "atelier",
    title: "The workroom",
    html: `
<section class="room-top"><h1 data-in>Six tables and<br>a north window</h1><figure data-slow>${pic("hangers", "Rows of empty wooden hangers on a rail", 1920, 1280, "")}</figure></section>
<section class="thread"><svg viewBox="0 0 1000 2400" preserveAspectRatio="none" aria-hidden="true"><path data-thread d="M820 0C990 130 1010 330 900 480S560 590 330 640 30 800 20 1000 60 1190 330 1230 900 1240 960 1420 900 1700 620 1790 90 1850 60 2060 220 2330 500 2400"/></svg>
  <article><figure>${pic("rolls", "Cones and rolls of grey and rust yarn by a window", 1024, 768)}</figure><div><h2>Choosing</h2><p>Cloth comes first. We buy from eleven weavers and go to see them twice a year, usually in the wrong season.</p></div></article>
  <article><figure>${pic("needle", "A needle and white thread on rough cloth", 1024, 768)}</figure><div><h2>Cutting</h2><p>By hand, on paper patterns, with the same four pairs of shears. Offcuts become buttonholes, then pincushions, then nothing.</p></div></article>
  <article><figure>${pic("thimble", "Green thread, a thimble and buttons", 900, 1200)}</figure><div><h2>Sewing</h2><p>One person sews one garment from the first seam to the last. Their initials are inside the left cuff.</p></div></article>
  <article><figure>${pic("laundry", "White cloth drying on a line in sun", 1024, 683)}</figure><div><h2>Resting</h2><p>Everything is washed once and hung for two days, so that it shrinks here and not at your house.</p></div></article></section>
<section class="visit"><h2>Come by</h2><p>The workroom is open on Thursdays, from 11 to 5. 14 Rue Suffren, White Town, Puducherry. Ring twice.</p></section>`,
  },
  {
    path: "care",
    title: "Care and repair",
    html: `
<section class="care"><h1 data-in>Mend it.<br>We will help.</h1><figure data-slow>${pic("spools", "Old wooden spools, buttons and a tape measure", 900, 1200, "")}</figure>
  <div class="mend"><h2>What happened?</h2><div role="group" aria-label="Choose a problem" class="what">${[["hole", "A moth found it"], ["stain", "Red wine"], ["seam", "A seam has gone"], ["shrunk", "It shrank"], ["sole", "The sole is thin"]].map(([k, l], i) => `<button type="button" data-fix="${k}" aria-pressed="${!i}">${l}</button>`).join("")}</div>
  <div aria-live="polite">${[["hole", "Post it to us.", "We darn knitwear free for five years. It takes about ten days, and you may choose a thread that shows."], ["stain", "Salt, now.", "Cover it with salt and leave it for an hour. Then cold water from the back of the cloth. Never hot. If it stays, send it here."], ["seam", "Ten minutes at the workroom.", "Bring it on a Thursday and drink our coffee while we close it. By post, about a week."], ["shrunk", "It may forgive you.", "Soak in cool water with a spoon of hair conditioner, then stretch gently on a towel. We cannot undo felt, but we can make it into mittens."], ["sole", "Do not wait.", "Once you can feel stones, the welt is in danger. Resoling is ₹2,400 and takes three weeks."]].map(([k, t, d], i) => `<div data-answer="${k}" ${i ? "hidden" : ""}><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
<section class="returns"><h2>Changing your mind</h2><p>Thirty days, unworn, for any reason. We pay the postage both ways within India. Repairs are free for five years, except soles.</p></section>`,
  },
  {
    path: "bag",
    title: "Your bag",
    html: `
<section class="bag"><h1 data-in>Your bag</h1><div class="split"><div data-lines aria-live="polite"><p>Your bag is empty.</p></div>
  <form data-pay hidden><dl><div><dt>Pieces</dt><dd data-sub></dd></div><div><dt>Delivery</dt><dd data-ship></dd></div><div class="t"><dt>Total</dt><dd data-total></dd></div></dl>
  <label class="gift"><input type="checkbox" name="gift"> Wrap it in cloth, free</label><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Delivery address<input name="address" required autocomplete="street-address"></label><button class="mn-btn" type="submit">Place the order</button><p role="status"></p></form></div></section>`,
  },
];

const nav = [["shop", "Collection"], ["atelier", "Workroom"], ["care", "Care"]];

export const maisonNoor: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="mn" data-page="${path || "home"}">
  <script type="application/json" data-pieces>${data}</script>
  <header class="mn-nav"><nav aria-label="Maison Noor">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="word" href="${at()}">Maison Noor</a><a class="bagl" href="${at("bag")}">Bag <span data-bagn>0</span></a></header>
  ${html}
  <footer class="mn-foot"><form data-letter><label for="mn-mail">Four letters a year, on paper or by email</label><div><input id="mn-mail" type="email" required placeholder="Email address" autocomplete="email"><button type="submit">Write to me</button></div><p role="status"></p></form>
  <a class="word big" href="${at()}" aria-label="Maison Noor, home">Maison Noor</a><p class="fine">14 Rue Suffren, Puducherry. Concept design by Tevanza. Fictional house. Photography is public domain.</p></footer>
</div>`,
};
