import { flowers, type Flower } from "./static-bloom-flowers";
import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/static-bloom/${page && `${page}/`}`;
const file = (f: string) => `/sites/static-bloom/${f}`;
const MONTHS = "January February March April May June July August September October November December".split(" ");
const by = (id: string) => flowers.find((f) => f.id === id)!;

/** A flower lifted off its background. The name beside it says what it is, so the picture itself stays silent unless asked. */
const cut = (id: string, alt = "", extra = `loading="lazy"`) => `<img class="cut" src="${file(`cut/${id}.webp`)}" alt="${alt}" width="900" height="900" decoding="async" draggable="false" ${extra}>`;
const photo = (name: string, alt: string, extra = `loading="lazy"`) => `<img src="${file(`photo/${name}.webp`)}" alt="${alt}" width="1600" height="1067" decoding="async" ${extra}>`;
const ic = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const arrow = ic(`<path d="M5 12h14M13 6l6 6-6 6"/>`), plus = ic(`<path d="M12 5v14M5 12h14"/>`), search = ic(`<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/>`);
const b1 = (page: string, text: string) => `<a class="b1" href="${at(page)}">${text}</a>`;
const b2 = (page: string, text: string) => `<a class="b2" href="${at(page)}">${text}</a>`;
const ln = (page: string, text: string) => `<a class="ln" href="${at(page)}">${text}${arrow}</a>`;

/** What the larger photographs show, where it is more than the flower itself. */
const SEEN: Record<string, string> = { lotus: "Lotus buds tied in their own leaves at a market", carnation: "Pale pink carnations, open and in bud", marigold: "Orange marigolds in morning light", tulip: "Rows of red, yellow and orange tulips", poppy: "Poppies in a meadow", lavender: "A bed of lavender", daffodil: "Small daffodils in grass" };
const SCENT = ["No scent", "Faint scent", "Clear scent", "Strong scent"];
const PETS = ["No known harm to pets", "Can upset a pet's stomach or skin", "Poisonous to pets", "Deadly to cats"];
const WHERE = { plains: "Grows across the plains", hills: "Needs the hills, or a cold spell", indoors: "Grown indoors or under cover" };

/** One tile of the wall. The ground colour belongs to the flower. */
const tile = (f: Flower, extra = "") => `<a class="tile" href="${at(f.id)}" style="--t:var(--${f.id})" data-id="${f.id}" ${extra}>${cut(f.id)}<span><b>${f.name}</b><i>${f.latin}</i></span></a>`;

const strip = (f: Flower) => `<ol class="yr" aria-label="Flowers in ${f.months.length === 12 ? "every month" : f.months.map((m) => MONTHS[m - 1]).join(", ")}">${MONTHS.map((m, i) => `<li ${f.months.includes(i + 1) ? "data-on" : ""} data-m="${i + 1}"><span>${m.slice(0, 3)}</span></li>`).join("")}</ol>`;

const lies: [id: string, claim: string, right: boolean, why: string][] = [
  ["anthurium", "The red heart of an anthurium is a petal.", false, "It is a leaf that changed colour. The real flowers are the tiny bumps on the spike."],
  ["sunflower", "A sunflower is not one flower. It is hundreds.", true, "Every dot in the dark centre is a flower of its own, and each can make one seed."],
  ["bougainvillea", "Bougainvillea's pink parts are its flowers.", false, "They are papery leaves called bracts. The flower is the small white star in the middle."],
  ["rose", "Roses have thorns.", false, "They have prickles, which grow from the skin and snap off. A thorn is part of the wood."],
  ["tulip", "A tulip keeps growing in the vase.", true, "It can gain several centimetres after it is cut, and it bends towards the light."],
  ["marigold", "Marigolds have always grown in India.", false, "They come from Mexico and reached India by ship in the sixteenth century."],
];

const home: SitePage = {
  path: "",
  title: "Flowers, explained",
  html: `
<section class="hero" data-hero><div class="w">
  <h1 data-in>Flowers,<br>explained</h1>
  <div class="ro" data-rose><canvas width="980" height="790" role="img" aria-label="A pink rose opening from a bud to a full flower"></canvas><img src="${file("rose/r55.webp")}" alt="" width="980" height="790" decoding="async" fetchpriority="high"></div>
  <div class="in" data-in><p class="lead">A guide to 24 flowers you can buy, grow or walk past in India, and a studio that ties them into bunches.</p><div class="bts">${b1("flowers", "See all 24 flowers")}${b2("bunch", "Make a bunch")}</div></div>
  <div class="op" data-in><label for="open">Open the rose</label><input id="open" type="range" min="0" max="100" value="100" data-open aria-valuetext="Full flower"><p data-stage aria-live="polite"><b>Full flower</b> The centre shows. Bees can reach the pollen now.</p></div>
</div></section>

<section class="wall1"><div class="w one"><div class="hd"><h2>Start with one you know</h2>${ln("flowers", "All 24 flowers")}</div>
  <div class="six">${["marigold", "lotus", "hibiscus", "jasmine", "sunflower", "orchid"].map((id) => tile(by(id))).join("")}</div></div></section>

<section class="now" data-now><div class="w one"><div class="hd"><h2>In flower in <span data-mn>January</span></h2><div class="mp" role="group" aria-label="Month"><button type="button" data-step="-1" aria-label="Month before">${ic(`<path d="M19 12H5M11 6l-6 6 6 6"/>`)}</button><button type="button" data-step="1" aria-label="Month after">${arrow}</button></div></div>
  <ul class="row" data-row>${flowers.map((f) => `<li data-months="${f.months.join(" ")}"><a href="${at(f.id)}">${cut(f.id)}<b>${f.name}</b></a></li>`).join("")}</ul>
  <div class="ftr"><p data-count></p>${ln("season", "See the whole year")}</div></div></section>

<section class="quiz" data-quiz><div class="w one"><div class="qz"><div class="qi">${lies.map(([id], i) => `<div ${i ? "hidden" : ""} data-pic="${i}">${cut(id)}</div>`).join("")}</div>
  <div class="qt"><h2>True or false?</h2><p class="cl" data-claim>${lies[0][1]}</p><div class="tf"><button type="button" data-say="1">True</button><button type="button" data-say="0">False</button></div><div class="an" data-an aria-live="polite" hidden><p><b data-mark></b> <span data-why></span></p><div class="bts"><button type="button" class="b1" data-next>Next one</button><a class="ln" data-more href="${at("anthurium")}">Read about it${arrow}</a></div></div><p class="sc" data-sc>6 questions</p></div></div></div>
  <script type="application/json" data-lies>${JSON.stringify(lies.map(([id, claim, right, why]) => ({ id, claim, right, why, name: by(id).name })))}</script></section>

<section class="cta"><div class="w one"><div class="ctg"><div><h2>Tie your own bunch</h2><p class="lead">Choose the stems, pick the paper and see it take shape. We warn you when two flowers spoil each other in water.</p>${b1("bunch", "Make a bunch")}</div><canvas data-demo width="1000" height="1000" role="img" aria-label="A hand tied bunch of flowers in paper"></canvas></div></div></section>`,
};

const HUES: [string, string][] = [["red", "#c8202f"], ["pink", "#ee7fae"], ["orange", "#f0812b"], ["yellow", "#f5c62c"], ["white", "#ffffff"], ["purple", "#8b55b5"], ["blue", "#5077c9"]];
const guide: SitePage = {
  path: "flowers",
  title: "All 24 flowers",
  html: `
<section class="gd" data-guide><div class="w"><div class="gh"><h1 data-in>24 flowers</h1><label class="fi">${search}<span class="vh">Search by name</span><input type="search" placeholder="Rose, gulab, Rosa" autocomplete="off" data-find></label></div>
  <form class="fl" data-filters><fieldset><legend>Colour</legend><div class="sw">${HUES.map(([n, c]) => `<label title="${n[0].toUpperCase() + n.slice(1)}"><input type="radio" name="colour" value="${n}"><i style="--c:${c}"></i><span class="vh">${n}</span></label>`).join("")}</div></fieldset>
  <label class="sel"><span>In flower</span><select name="month"><option value="">Any month</option>${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></label>
  <div class="tg">${([["scent", "Scented"], ["pets", "Safe with pets"], ["long", "Lasts over a week"], ["easy", "Grows on the plains"]]).map(([v, l]) => `<label><input type="checkbox" name="${v}"><span>${l}</span></label>`).join("")}</div><button type="reset" class="ln" data-clear hidden>Clear</button></form>
  <p class="cn" data-cn aria-live="polite">Showing all 24</p>
  <div class="grid" data-grid>${flowers.map((f) => tile(f, `data-k="${[f.name, f.latin, f.local, f.family].join(" ").toLowerCase()}" data-c="${f.colours.join(" ")}" data-m="${f.months.join(" ")}" data-s="${f.scent}" data-p="${f.pets}" data-v="${f.vase}" data-w="${f.where}"`)).join("")}</div>
  <div class="none" data-none hidden><h2>No flower does all of that</h2><p>Take one filter away and try again.</p></div></div></section>`,
};

/** Flowers worth looking at next: the same family first, then the same colour and season. */
const near = (f: Flower) => flowers.filter((x) => x !== f).map((x) => [(x.family === f.family ? 4 : 0) + x.colours.filter((c) => f.colours.includes(c)).length + x.months.filter((m) => f.months.includes(m)).length / 4, x] as const).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, x]) => x);

const page = (f: Flower, i: number): SitePage => {
  const prev = flowers[(i + flowers.length - 1) % flowers.length], next = flowers[(i + 1) % flowers.length], kin = near(f), same = kin.some((x) => x.family === f.family);
  return {
    path: f.id,
    title: f.name,
    html: `
<section class="fh" style="--t:var(--${f.id})"><div class="w"><div class="ft1"><p class="la" data-in><i>${f.latin}</i>${f.local === f.name ? "" : `<span>${f.local}</span>`}</p><h1 data-in>${f.name}</h1><p class="li" data-in>${f.line}</p><div class="bts" data-in>${f.price ? `<button type="button" class="b1" data-add="${f.id}">${plus}Add to a bunch, ₹${f.price}</button>` : b1("care", "How to keep it fresh")}</div></div><div class="fp" data-float>${cut(f.id, `${f.name}, seen close up`, `fetchpriority="high"`)}</div>
  <nav class="pn" aria-label="Other flowers"><a href="${at(prev.id)}">${ic(`<path d="M19 12H5M11 6l-6 6 6 6"/>`)}<span>${prev.name}</span></a><a href="${at(next.id)}"><span>${next.name}</span>${arrow}</a></nav></div></section>
<section class="fa"><div class="w one"><div class="fg"><div class="pic">${photo(f.id, SEEN[f.id] ?? `${f.name} in flower`)}</div><div class="tx"><h2>What makes it different</h2><p>${f.about[0]}</p><p>${f.about[1]}</p><dl><div><dt>How to spot it</dt><dd>${f.look}</dd></div><div><dt>Used for</dt><dd>${f.used}</dd></div></dl></div></div></div></section>
<section class="fk"><div class="w one"><div class="kg"><div class="kl"><h2>When and where</h2>${strip(f)}<p>${WHERE[f.where]}.</p><dl class="kv"><div><dt>Family</dt><dd>${f.family}</dd></div><div><dt>Height</dt><dd>${f.height}</dd></div><div><dt>Sun</dt><dd>${f.sun}</dd></div><div><dt>Water</dt><dd>${f.water}</dd></div><div><dt>Scent</dt><dd>${SCENT[f.scent]}</dd></div></dl></div>
  <div class="kr"><div class="kc"><h3>To grow it</h3><p>${f.grow}</p></div><div class="kc"><h3>In the vase</h3><p class="big">${f.vase} ${f.vase === 1 ? "day" : "days"}</p><p>${f.cut}</p></div><div class="kc p${f.pets}"><h3>${PETS[f.pets]}</h3><p>${["It is not listed as poisonous to cats or dogs, though any plant can upset a stomach.", "Keep it out of reach. Drooling or a rash should pass, but ring your vet if it does not.", "Keep it out of reach, and ring a vet at once if a pet has eaten any.", "Do not bring it into a home with a cat. If one has touched it, go to a vet now."][f.pets]}</p></div></div></div></div></section>
<section class="kin"><div class="w one"><div class="hd"><h2>${same ? "Relatives and lookalikes" : "Look at these next"}</h2>${ln("flowers", "All 24 flowers")}</div><div class="four">${kin.map((x) => tile(x)).join("")}</div></div></section>`,
  };
};

const parts: [id: string, name: string, x: number, y: number, what: string, job: string][] = [
  ["stigma", "Stigma", 0, 0, "Five round orange pads at the very tip.", "They are sticky. Pollen from another flower has to land here."],
  ["anther", "Anthers", 0, 0, "Dozens of yellow sacs along the column.", "They split open and hold the pollen out where a visitor will brush it."],
  ["column", "Column", 0, 0, "A tube that carries both of them.", "The style runs up the inside, down which pollen grows to reach the seeds."],
  ["petal", "Petals", 0, 0, "Five thin, wide sheets.", "They are a signpost. Colour and veins point to the middle."],
  ["eye", "Throat", 0, 0, "The dark red centre.", "Nectar sits at the bottom, so a visitor must push past the pollen."],
];

const guests: [id: string, name: string, likes: string, how: string, who: string[]][] = [
  ["bee", "Bees", "Blue, purple and yellow, with a place to land.", "Bees cannot see red, but they can see ultraviolet. Many plain yellow flowers carry patterns that only a bee can read.", ["lavender", "sunflower", "iris"]],
  ["bird", "Sunbirds", "Red and orange, with plenty of thin nectar and no scent.", "Birds see red well and smell very little. So these flowers are bright and have no perfume.", ["hibiscus", "strelitzia"]],
  ["moth", "Moths", "White, strongly scented and open at night.", "Colour is no use in the dark. A white flower shows up in moonlight and its scent carries a long way.", ["jasmine", "tuberose", "plumeria"]],
  ["beetle", "Beetles", "Big, open bowls that are easy to climb into.", "Beetles are clumsy and chew as they go. These flowers have spare petals, plenty of pollen and, in the lotus, a warm room for the night.", ["lotus", "poppy", "peony"]],
];

const inside: SitePage = {
  path: "inside",
  title: "Inside a flower",
  html: `
<section class="an1" data-parts><div class="w"><div class="ax"><h1 data-in>Inside a flower</h1><p class="lead" data-in>A hibiscus wears everything on the outside, so it is the easiest flower to learn from.</p><ul>${parts.map(([id, n, , , what, job], i) => `<li><button type="button" data-part="${id}" aria-expanded="${!i}"><b>${n}</b></button><div ${i ? "hidden" : ""}><p>${what} ${job}</p></div></li>`).join("")}</ul></div><div class="ap" data-view>${photo("inside", "The middle of a hibiscus, showing five orange pads at the tip and yellow pollen sacs below them", `fetchpriority="high"`)}${parts.map(([id, n]) => `<button type="button" class="pin" data-pin="${id}" aria-label="${n}"><i></i></button>`).join("")}</div></div></section>
<section class="gs" data-guests><div class="w one"><div class="hd"><h2>Who is it waiting for?</h2><div class="tabs" role="group" aria-label="Visitor">${guests.map(([id, n], i) => `<button type="button" data-g="${id}" aria-pressed="${!i}">${n}</button>`).join("")}</div></div>
  ${guests.map(([id, , likes, how, who], i) => `<div class="gp" data-gp="${id}" ${i ? "hidden" : ""}><div><p class="cl">${likes}</p><p class="lead">${how}</p></div><div class="gw n${who.length}">${who.map((w) => tile(by(w))).join("")}</div></div>`).join("")}</div></section>
<section class="seed"><div class="w one"><h2>From bud to seed</h2><ol>${([["Bud", "Green sepals hold everything shut and keep the rain out."], ["Opening", "Petals fill with water and grow faster on the inside, which bends them outwards."], ["Visit", "An insect, a bird or the wind carries pollen in from another flower."], ["Joining", "A pollen grain grows a fine tube down to the ovary. In many flowers this takes a day."], ["Seed", "Petals fall, because their work is over. The ovary swells into a fruit or a pod."]]).map(([h, p], i) => `<li><img class="cut" src="${file(`rose/r${["00", "12", "30", "44", "55"][i]}.webp`)}" alt="" width="980" height="790" loading="lazy" decoding="async"><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></div></section>`,
};

const season: SitePage = {
  path: "season",
  title: "In season",
  html: `
<section class="se" data-season><div class="w"><div class="hd"><h1 data-in>The flower year</h1><div class="tabs" role="group" aria-label="Where it grows">${([["", "Everywhere"], ["plains", "Plains"], ["hills", "Hills"], ["indoors", "Under cover"]]).map(([v, l], i) => `<button type="button" data-w="${v}" aria-pressed="${!i}">${l}</button>`).join("")}</div></div>
  <div class="tb" role="region" aria-label="Flowering months" tabindex="0"><table><thead><tr><th scope="col"><span class="vh">Flower</span></th>${MONTHS.map((m, i) => `<th scope="col"><button type="button" data-month="${i + 1}" aria-label="${m}" aria-pressed="false"><span class="l">${m.slice(0, 3)}</span><span class="s">${m[0]}</span></button></th>`).join("")}</tr></thead><tbody>${flowers.map((f) => `<tr data-id="${f.id}" data-wh="${f.where}" data-ms="${f.months.join(" ")}" style="--t:var(--${f.id}-d)"><th scope="row"><a href="${at(f.id)}">${cut(f.id)}${f.name}</a></th>${MONTHS.map((m, i) => { const on = f.months.includes(i + 1), a = f.months.includes(((i + 11) % 12) + 1) && i > 0, z = f.months.includes(((i + 1) % 12) + 1) && i < 11; return `<td>${on ? `<i class="${a ? "" : "a"} ${z ? "" : "z"}"><span class="vh">In flower</span></i>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
  <p class="cn" data-sn aria-live="polite"></p></div></section>`,
};

const faults: [q: string, a: string, fix: string][] = [
  ["The heads are drooping", "Air has blocked the stem, so water cannot climb.", "Recut 3 cm off at a slant and stand the stems up to their necks in lukewarm water for two hours."],
  ["The water is cloudy", "Bacteria are feeding on leaves and sap.", "Wash the vase with soap, recut the stems, and remove every leaf below the water."],
  ["The petals have brown edges", "It was too dry, too hot, or close to a fan.", "Move it out of the draught and mist the air around it. Brown edges will not turn back."],
  ["The buds will not open", "They were cut too young, or they are hungry.", "Add a spoon of sugar and a few drops of bleach to a litre of warm water."],
  ["Petals are falling early", "Ripe fruit or gas fumes give off ethylene, which ages flowers.", "Keep the vase away from the fruit bowl and the kitchen."],
  ["The stems have gone slimy", "They have been in the same water for too long.", "Trim to firm stem and change the water every two days."],
];

const care: SitePage = {
  path: "care",
  title: "Keep them fresh",
  html: `
<section class="ca" data-care><div class="w"><div class="cx"><h1 data-in>Keep them fresh</h1><form data-vase><label class="sel"><span>I have</span><select name="flower">${flowers.map((f) => `<option value="${f.id}" ${f.id === "rose" ? "selected" : ""}>${f.name}</option>`).join("")}</select></label><label class="sel"><span>Since</span><input type="date" name="day"></label></form><div class="cv" data-vg>${cut("rose")}</div></div>
  <div class="cp"><div class="cd"><p data-left aria-live="polite"></p><div class="bar" data-bar></div></div><ol data-steps></ol><button type="button" class="b2" data-ics>${ic(`<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M8 3v4M16 3v4"/>`)}Add to my calendar</button></div></div></section>
<section class="fx"><div class="w one"><h2>What went wrong?</h2><div class="fq">${faults.map(([q, a, fix], i) => `<details name="fault" ${i ? "" : "open"}><summary>${q}${plus}</summary><p>${a}</p><p><b>${fix}</b></p></details>`).join("")}</div></div></section>
<section class="pe" data-pets><div class="w one"><div class="hd"><h2>Is it safe for my pet?</h2><div class="tabs" role="group" aria-label="Pet"><button type="button" data-pet="cat" aria-pressed="true">Cat</button><button type="button" data-pet="dog" aria-pressed="false">Dog</button></div></div><div class="pc">${["Fine to have around", "Keep out of reach", "Poisonous, leave it out"].map((h, i) => `<div data-lv="${i}"><h3>${h}</h3><ul></ul></div>`).join("")}</div><p class="sm">This is a guide, not veterinary advice. If a pet has eaten a plant, ring a vet first and read later.</p></div></section>`,
};

const sold = flowers.filter((f) => f.price);
const bunch: SitePage = {
  path: "bunch",
  title: "Make a bunch",
  html: `
<section class="bu" data-bunch><div class="w"><div class="bl"><h1 data-in>Make a bunch</h1><div class="st" data-stems>${sold.map((f) => `<div class="sm1" data-id="${f.id}" style="--t:var(--${f.id})"><button type="button" data-plus aria-label="Add a stem of ${f.name}, ${f.price} rupees">${cut(f.id)}</button><p><b>${f.name}</b>₹${f.price}</p><div class="q" hidden><button type="button" data-minus aria-label="Take away one ${f.name}">−</button><output>0</output></div></div>`).join("")}</div></div>
  <div class="bm"><canvas data-vase width="1200" height="1200" role="img" aria-label="Your bunch"></canvas><div class="emp" data-empty><p>Tap a flower to begin, or</p><button type="button" class="b2" data-start="garden">A garden bunch</button><button type="button" class="b2" data-start="wedding">A white bunch</button><button type="button" class="b2" data-start="diwali">A festival bunch</button></div><div class="pp"><fieldset><legend>Paper</legend><div class="sw">${([["kraft", "#c79a67"], ["leaf", "#1d4a35"], ["blush", "#f0bcc4"], ["ink", "#1d2433"], ["butter", "#f3d77a"]]).map(([n, c], i) => `<label title="${n[0].toUpperCase() + n.slice(1)}"><input type="radio" name="paper" value="${c}" ${i ? "" : "checked"}><i style="--c:${c}"></i><span class="vh">${n}</span></label>`).join("")}</div></fieldset><button type="button" class="ln" data-again>Arrange again</button><button type="button" class="ln" data-pic>Save picture</button></div></div>
  <aside class="bs"><h2 data-sum>No stems yet</h2><ul data-lines></ul><div data-warn></div><div class="tot"><span>Total, with paper</span><b data-total>₹0</b></div><button type="button" class="b1" data-order disabled>Order this bunch</button></aside></div>
  <dialog data-dlg aria-labelledby="dl"><form method="dialog" novalidate data-form><h2 id="dl">Where should it go?</h2><label><span>Your name</span><input name="name" autocomplete="name" required></label><label><span>Area in Bengaluru</span><input name="area" required></label><label><span>Day</span><input name="day" type="date" required></label><label><span>Message on the card</span><textarea name="note" rows="2" maxlength="140"></textarea></label><p class="er" data-er role="alert"></p><div class="bts"><button type="submit" class="b1">Send the order</button><button type="button" class="ln" data-shut>Go back</button></div><p class="sm">This is a demonstration. Nothing is sent or charged.</p></form><div data-done hidden><h2>Your bunch is ready to tie</h2><p data-dt></p><button type="button" class="b1" data-shut>Close</button></div></dialog></section>`,
};

const nav: [string, string][] = [["flowers", "Flowers"], ["inside", "Inside a flower"], ["season", "In season"], ["care", "Keep them fresh"]];
const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><g>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="16" cy="8" rx="5" ry="7.500" transform="rotate(${a} 16 16)"/>`).join("")}</g><circle cx="16" cy="16" r="3.500"/></svg>`;
const data = JSON.stringify(flowers.map(({ id, name, months, where, pets, vase, price, cut: tip, colours }) => ({ id, name, months, where, pets, vase, price, tip, colours }))).replace(/</g, "\\u003c");

export const staticBloom: Site = {
  pages: [home, guide, inside, season, care, bunch, ...flowers.map(page)],
  shell: ({ path, html }) => `
<div class="sb" data-page="${path || "home"}"><script type="application/json" data-flowers>${data}</script>
  <header class="nv"><div class="w"><a class="lg" href="${at()}" aria-label="Static Bloom home">${logo}<span>Static Bloom</span></a><button type="button" class="mb" data-menu aria-expanded="false" aria-controls="sb-nav"><span class="vh">Menu</span><i></i><i></i></button><nav id="sb-nav" aria-label="Static Bloom">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}<a class="b1" href="${at("bunch")}">Make a bunch<em data-bag hidden></em></a></nav></div></header>
  <div>${html}</div>
  <footer class="ft"><div class="w"><a class="word" href="${at()}" aria-label="Static Bloom home">Static Bloom</a><nav aria-label="Footer, Static Bloom">${[...nav, ["bunch", "Make a bunch"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>A concept by Tevanza. Static Bloom is invented and no order is sent. The photographs and the film of the rose are real and free to use, with thanks to the people who took them. <a href="${file("credits.txt")}">Photo credits</a></p></div></footer>
</div>`,
};
