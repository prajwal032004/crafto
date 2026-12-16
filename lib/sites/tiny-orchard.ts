import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/tiny-orchard/${page && `${page}/`}`;
const pic = (name: string, alt: string, w: number, h: number, extra = `loading="lazy"`) => `<img src="/sites/tiny-orchard/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;

const o = `stroke="#171717" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Peel-and-stick characters, drawn for this brand. */
const art: Record<string, string> = {
  tortoise: `<path ${o} fill="#22c55e" d="M22 78c-2-34 22-52 46-52s46 18 44 52z"/><path ${o} fill="none" d="M46 78l8-26h28l8 26M54 52L42 36M82 52l10-16"/><path ${o} fill="#f7efe9" d="M112 70c4-16 24-18 28-2 2 12-10 18-28 14z"/><circle cx="130" cy="66" r="3"/><path ${o} fill="#f7efe9" d="M30 78h20v14H30zM84 78h20v14H84z"/>`,
  snail: `<path ${o} fill="#ff66cf" d="M12 92c0-10 8-10 20-10h60c10 0 12-10 12-30 0-10 14-10 14 0 0 30-4 42-22 42H20c-5 0-8 0-8-2z"/><circle ${o} cx="56" cy="54" r="34" fill="#3b82f6"/><path ${o} fill="none" d="M56 54c0-8 12-6 12 3 0 14-24 14-24-3 0-24 36-22 36 3"/><path ${o} fill="none" d="M108 46l-4-18M116 46l8-16"/><circle cx="110" cy="62" r="3"/>`,
  apple: `<path ${o} fill="#ff6f1e" d="M64 34c-16-14-48-6-48 28 0 26 22 48 36 44 6-2 18-2 24 0 14 4 36-18 36-44 0-34-32-42-48-28z"/><path ${o} fill="none" d="M64 34c0-12 4-20 12-26"/><path ${o} fill="#22c55e" d="M72 20c8-14 22-14 32-10-6 12-18 18-32 10z"/><circle cx="48" cy="62" r="4"/><circle cx="80" cy="62" r="4"/><path ${o} fill="none" d="M54 76q10 9 20 0"/>`,
  boot: `<path ${o} fill="#3b82f6" d="M34 8h42v54c18 4 40 8 40 30v10H34z"/><path ${o} fill="#fdfbf9" d="M30 100h90v12H30zM34 8h42v14H34z"/>`,
  bird: `<path ${o} fill="#ff66cf" d="M18 58C18 30 42 16 66 20c22 4 34 22 34 40 0 26-20 40-44 40-22 0-38-16-38-42z"/><path ${o} fill="#ff6f1e" d="M98 50l26 8-24 10z"/><circle cx="80" cy="48" r="4"/><path ${o} fill="#fdfbf9" d="M28 60c14-8 34-4 36 10-10 14-32 8-36-10z"/><path ${o} fill="none" d="M50 100v14M66 99v14"/>`,
  bolt: `<path ${o} fill="#3b82f6" d="M80 4L22 72h34l-10 46 60-72H70z"/>`,
  can: `<path ${o} fill="#22c55e" d="M30 40h56v66H30z"/><path ${o} fill="none" d="M86 48c34-4 34 44 0 44M30 70L6 44"/><path ${o} fill="#f7efe9" d="M0 48l14-14 4 6L6 54z"/><path ${o} fill="none" d="M4 64v8M-4 60v8M12 62v6"/>`,
  worm: `<path ${o} fill="#ff66cf" d="M10 96c10-44 30-44 38-18s20 26 28-10c6-28 14-44 30-44 12 0 14 22 2 24-8 2-10 12-14 28-8 34-40 40-54 8-6-14-10-6-12 12-1 12-20 12-18 0z"/><circle cx="110" cy="34" r="3"/>`,
};
const st = (n: string, style: string) => `<svg class="stk" viewBox="-8 0 152 120" style="${style}" aria-hidden="true">${art[n]}</svg>`;
const arrow = (d: string, style: string, box = "0 0 120 90") => `<svg class="arr" viewBox="${box}" style="${style}" aria-hidden="true"><path data-draw d="${d}"/></svg>`;
const mark = (t: string) => `<em class="mk">${t}<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path data-draw d="M3 9C40 3 70 12 104 6s62 4 93-1"/></svg></em>`;

const hours: [string, string, string, string][] = [
  ["8.45", "boots on", "Find your peg. Put the left boot on the left foot. Try again.", "boot"],
  ["9.15", "out we go", "Two hours outside, in most weather. The garden is the classroom and the shed is the library.", "can"],
  ["11.00", "snack", "Whatever is ripe, plus something made of oats. Everyone cuts their own banana.", "apple"],
  ["11.30", "making", "Paint, clay, blocks, glue. Nothing has to look like anything.", "bird"],
  ["12.30", "lunch", "Dal, rice, a vegetable you have met before and one you have not.", "worm"],
  ["1.15", "quiet", "Rest, or a story in a whisper. Biscuit naps too. Biscuit is very good at it.", "tortoise"],
  ["2.00", "home", "Pockets are emptied at the gate. Snails stay here.", "snail"],
];
const garden: [string, string, string, string][] = [
  ["Jan", "peas", "Climb a string. Pop the pod. Count to eight.", "carrots, spinach"],
  ["Feb", "carrots", "Pulling one up is the best noise in the garden.", "peas, marigolds"],
  ["Mar", "tomatoes", "Smell the leaf first. It smells more like tomato than a tomato.", "beans, mint"],
  ["Apr", "cucumbers", "They hide. You need to be small to find them.", "gourds, basil"],
  ["May", "mangoes", "One tree, one ladder, one very patient grown-up.", "lemons"],
  ["Jun", "mud", "The rain comes. Mud is a crop.", "worms, puddles"],
  ["Jul", "beans", "You can watch a bean grow if you have nothing else on.", "okra, more mud"],
  ["Aug", "okra", "Cut it sideways and you have a star to print with.", "beans, frogs"],
  ["Sep", "pumpkins", "Too big to carry. We roll them.", "okra, corn"],
  ["Oct", "marigolds", "We thread them, wear them, then plant the seeds.", "pumpkins, radish"],
  ["Nov", "radishes", "Ready in a month. Good for people who are three.", "spinach, coriander"],
  ["Dec", "spinach", "Nobody likes it, until they have grown it.", "peas, radish"],
];
const rooms: [string, string, string, string, number, string][] = [
  ["seeds", "2 to 3", "8 children, 2 teachers", "Mornings only. One favourite toy may come too.", 9500, "apple"],
  ["sprouts", "3 to 4", "14 children, 2 teachers", "Full days. Can hang up own coat, mostly.", 11500, "worm"],
  ["saplings", "4 to 5", "16 children, 2 teachers", "Full days and a small job each week, such as Keeper of the Watering Can.", 12500, "bird"],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero wrap"><div class="say"><h1 data-in>muddy knees,<br>big ideas</h1><p class="hand">dear grownups,</p><p class="lead">We are a small preschool with a real garden. The children ${mark("actually!")} run it. We mostly hold the ladder.</p><a class="btn" href="${at("visit")}">come and see</a><p class="tiny">Ages 2 to 5. Visits every Thursday morning.</p></div>
  <div class="obj"><figure class="tilt">${pic("basket", "A basket of apples on straw in front of a green wall", 1200, 1400, `fetchpriority="high"`)}</figure>
  <div class="nametag"><label>name <input data-name maxlength="14" value="Biscuit" aria-label="Write a name on the label"></label><span>class <b>seeds</b></span><span>peg no. <b data-peg>7</b></span></div>
  ${st("bolt", "left:-9%;top:5%;rotate:-12deg")}${st("snail", "right:-6%;top:-5%;rotate:9deg")}<p class="hand at1">write your name!</p>${arrow("M6 12C40 2 84 20 78 66M66 54l12 14 10-16", "left:4%;bottom:9%;width:5.500rem;rotate:-14deg")}</div></section>
<section class="pegs wrap"><h2>everyone gets a peg,<br>a pair of boots and a job</h2><div class="bootrow"><figure>${pic("boots", "Seven pairs of coloured children's boots hanging upside down on a garden fence", 1024, 339)}</figure><p class="hand b1">the tuesday boots</p>${arrow("M100 8C60 0 24 22 22 70M10 56l12 16 14-14", "left:19%;top:-3.500rem;width:5rem")}${st("worm", "right:2%;bottom:-13%;rotate:-8deg")}</div></section>
<section class="wrap pair"><div class="p1"><p class="hand">a lot of this</p><figure class="tl">${pic("blocks", "Painted wooden building blocks scattered on a carpet", 1024, 683)}</figure></div><div class="ptxt"><h2>they play.<br>we take notes.</h2><p>There is no homework, because they are three. There is a long table, a box of everything, and somebody who will listen to the whole story about the snail.</p><a class="btn" href="${at("day")}">a day here</a></div><div class="p2"><p class="hand">and this</p><figure class="tr">${pic("crayons", "Close view of wax crayon tips in bright colours", 960, 640)}</figure></div></section>
<section class="tint"><div class="wrap grow"><div><h2>what's growing?</h2><p class="lead" data-nowgrow>Something always is.</p><a class="btn" href="${at("garden")}">go to the garden</a></div><figure>${pic("branch", "Ripe apples on a branch above a meadow", 1600, 1200)}</figure></div></section>`,
  },
  {
    path: "day",
    title: "A day here",
    html: `
<section class="wrap head"><h1 data-in>what happens<br>all day?</h1><p class="lead">Drag the pencil through a Wednesday.</p>${st("boot", "right:6%;top:14%;rotate:11deg")}</section>
<section class="wrap" data-dayline><div class="daybar"><input type="range" min="0" max="6" step="1" value="0" data-hour aria-label="Time of day"><ol aria-hidden="true">${hours.map(([h]) => `<li>${h}</li>`).join("")}</ol></div>
  <div class="now" aria-live="polite">${hours.map(([h, t, d, s], i) => `<article data-h="${i}" ${i ? "hidden" : ""}><p class="hand">${h} ${i < 4 ? "in the morning" : "after noon"}</p><h2>${t}</h2><p class="lead">${d}</p><svg class="big" viewBox="-8 0 152 120" aria-hidden="true">${art[s]}</svg></article>`).join("")}</div></section>
<section class="tint"><div class="wrap lunch"><figure class="tl">${pic("basketw", "A wicker basket of green and red apples on a wooden table", 1024, 675)}</figure><div><h2>lunch this week</h2><table><tbody>${[["mon", "lemon rice, beans"], ["tue", "dal, beetroot, curd"], ["wed", "vegetable pulao"], ["thu", "rajma, rice, cucumber"], ["fri", "dosa, and everyone gets flour on them"]].map(([d, m]) => `<tr><th scope="row">${d}</th><td>${m}</td></tr>`).join("")}</tbody></table><p>No nuts in the building. Tell us about anything else and we will cook around it.</p></div></div></section>
<section class="wrap bring"><h2>what to bring</h2><ul data-bring>${["a hat with a name in it", "two spare pairs of everything", "a water bottle that does not leak", "one thing that smells of home", "not your best shoes"].map((x) => `<li><label><input type="checkbox"><span>${x}</span></label></li>`).join("")}</ul><p class="hand" data-packed role="status">tick them off</p></section>`,
  },
  {
    path: "garden",
    title: "The garden",
    html: `
<section class="wrap head gh"><div><h1 data-in>the garden<br>keeps time</h1><p class="lead">Turn the wheel. Every month has one thing to look after.</p></div></section>
<section class="wrap wheelsec"><div class="wheel" data-wheel tabindex="0" role="slider" aria-label="Month" aria-valuemin="1" aria-valuemax="12" aria-valuenow="1">${garden.map(([m], i) => `<span style="--a:${i * 30}deg">${m.toLowerCase()}</span>`).join("")}<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="197"/><circle cx="200" cy="200" r="132"/>${Array.from({ length: 12 }, (_, i) => `<path d="M200 68V3" transform="rotate(${i * 30 + 15} 200 200)"/>`).join("")}</svg></div><svg class="ptr" viewBox="0 0 60 50" aria-hidden="true"><path d="M30 46L8 8q22 8 44 0z"/></svg>
  <div class="month" aria-live="polite">${garden.map(([m, t, d, a], i) => `<article data-m="${i}" ${i ? "hidden" : ""}><p class="hand">in ${({ Jan: "january", Feb: "february", Mar: "march", Apr: "april", May: "may", Jun: "june", Jul: "july", Aug: "august", Sep: "september", Oct: "october", Nov: "november", Dec: "december" } as Record<string, string>)[m]}</p><h2>${t}</h2><p class="lead">${d}</p><p>Also about: ${a}.</p></article>`).join("")}</div></section>
<section class="tint"><div class="wrap bis"><div>${`<svg class="bigt" data-biscuit viewBox="-8 0 152 120" role="img" aria-label="Biscuit the tortoise">${art.tortoise}</svg>`}</div><div><h2>this is biscuit</h2><p class="lead">Biscuit is about forty and does not attend circle time. Biscuit likes hibiscus flowers, warm bricks and being left alone.</p><button class="btn" type="button" data-feed>offer a hibiscus</button><p class="hand" role="status" data-fed></p></div></div></section>
<section class="wrap trio"><figure class="tl">${pic("apples", "A crate full of red apples", 1400, 911)}</figure><figure class="tr">${pic("paint", "A paint box, brushes and a blank sketchbook on dark wood", 1400, 836)}</figure><div><p class="hand">then we draw it</p><h2>everything gets picked twice</h2><p>Once in the garden, and once in paint. The second one lasts longer.</p></div></section>`,
  },
  {
    path: "rooms",
    title: "Rooms and fees",
    html: `
<section class="wrap head"><h1 data-in>three rooms,<br>one long table</h1><p class="lead">How old is your small person?</p><div class="ages" role="group" aria-label="Age">${[2, 3, 4].map((a, i) => `<button class="btn" type="button" data-age="${i}" aria-pressed="${!i}">${["two", "three", "four"][i]}</button>`).join("")}</div>${st("bird", "right:8%;top:10%;rotate:8deg")}</section>
<section class="wrap rooms">${rooms.map(([n, a, r, d, f, s], i) => `<article class="room" data-room="${i}" data-on="${!i}">${st(s, "right:1.200rem;top:1.200rem;rotate:8deg")}<p class="hand">ages ${a}</p><h2>${n}</h2><p>${d}</p><p>${r}</p><p class="fee">₹${f.toLocaleString("en-IN")} <span>a month, lunch included</span></p></article>`).join("")}</section>
<section class="tint"><div class="wrap sums"><div><h2>the sums</h2><p>Nothing else is added later. A brother or sister pays three quarters.</p></div><form data-sums><label>Room<select data-sroom>${rooms.map(([n, , , , f]) => `<option value="${f}">${n}</option>`).join("")}</select></label><label class="tick"><input type="checkbox" data-sib><span>has a brother or sister here</span></label><label class="tick"><input type="checkbox" data-late><span>stays until 5, ₹3,000</span></label><p class="total"><b data-sum>₹9,500</b> a month</p></form></div></section>
<section class="wrap faqs"><h2>grownups also ask</h2><div>${([["what if they cry?", "Most do, for about four minutes. You may watch through the shed window until you feel better."], ["what if it rains?", "Coats. If there is lightning, the long table and a very loud story."], ["what if they bite?", "We find out why, and we tell you quietly. It is usually tiredness."], ["do they learn to read?", "They learn to love being read to. The letters tend to follow."]]).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  },
  {
    path: "visit",
    title: "Visit us",
    html: `
<section class="wrap visit"><div><h1 data-in>come on a<br>thursday</h1><p class="lead">Wear shoes you do not love. It takes an hour, and your child is the one being shown around.</p><figure class="tl">${pic("pencils", "A row of coloured pencils on yellow paper", 960, 636)}</figure>${st("can", "left:58%;bottom:-3%;rotate:9deg;z-index:3")}</div>
  <form data-visit class="slip"><p class="hand">the visiting slip</p><label>Your name<input name="name" required autocomplete="name"></label><label>Your email<input type="email" name="email" required autocomplete="email"></label><label>Their name<input name="child" required></label><fieldset><legend>Which Thursday?</legend><div data-thursdays></div></fieldset><label>Anything we should know?<textarea name="note" rows="3" placeholder="Afraid of geese, for example"></textarea></label><button class="btn" type="submit">post the slip</button><p role="status"></p></form></section>
<section class="tint"><div class="wrap where"><div><h2>find the green gate</h2><p class="lead">Plot 9, Custard Apple Lane, Aundh, Pune.</p><p>There is a bell shaped like a snail. Pull, do not push.</p></div><svg class="map" viewBox="0 0 620 340" role="img" aria-label="Hand-drawn map: past the big banyan, over the little bridge, to the green gate"><path class="rd" d="M10 250C110 230 130 120 240 130S390 260 470 220 560 110 610 90"/><path class="dash" data-draw d="M10 250C110 230 130 120 240 130S390 260 470 220 560 110 610 90"/><g ${o} fill="#22c55e"><circle cx="120" cy="90" r="34"/><circle cx="90" cy="112" r="26"/><circle cx="150" cy="114" r="28"/></g><path ${o} fill="none" d="M120 120v46"/><path ${o} fill="#3b82f6" d="M318 20c-20 80 60 130 20 300h44c36-150-40-210-20-300z"/><path ${o} fill="#fdfbf9" d="M300 196h106v26H300zM318 196v26M340 196v26M362 196v26M384 196v26"/><path ${o} fill="#22c55e" d="M520 70h16V36q32-20 64 0v66h-16V62h-32v44h-32z"/><text x="60" y="36">the big banyan</text><text x="410" y="272">little bridge</text><text x="500" y="22">here!</text></svg></div></section>`,
  },
];

const nav = [["day", "a day"], ["garden", "the garden"], ["rooms", "rooms and fees"]];
const logo = `<svg viewBox="0 0 64 64" aria-hidden="true"><path ${o} fill="none" d="M32 58V30M32 44c-10 0-14-6-14-12M32 40c8 0 12-4 12-10"/><path ${o} fill="#fdfbf9" d="M32 32C14 34 8 22 14 14c2-8 12-10 18-6 6-4 16-2 18 6 6 8 0 20-18 18z"/><circle cx="25" cy="20" r="2.500"/><circle cx="39" cy="20" r="2.500"/></svg>`;

export const tinyOrchard: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="to" data-page="${path || "home"}">
  <header class="to-nav"><a class="mk1" href="${at()}" aria-label="Tiny Orchard home">${logo}</a><nav aria-label="Tiny Orchard">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="btn" href="${at("visit")}">visit</a></header>
  ${html}
  <footer class="to-foot"><div class="wrap"><p class="bye">see you<br>by the gate</p><div><nav aria-label="Footer, Tiny Orchard">${[...nav, ["visit", "visit us"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>Tiny Orchard is a concept design by Tevanza and a fictional school. Photography is public domain. No snails were moved.</p></div></div>${st("tortoise", "right:8%;top:-3.600rem;rotate:0deg")}</footer>
</div>`,
};
