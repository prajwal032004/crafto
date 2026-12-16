import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/karvane/${page && `${page}/`}`;
const img = (name: string, alt: string, w = 1600, h = 1000, extra = `loading="lazy"`) =>
  `<img src="/sites/karvane/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const go = (page: string, text: string, kind = "") => `<a class="kv-go ${kind}" href="${at(page)}"><span>${text}</span></a>`;

const cars = [
  { id: "one", name: "Karvane One", line: "The car we set out to make.", alt: "A deep red Karvane One on a wet road just before sunrise", range: "686 km", power: "540 kW", sprint: "3.1 s", mass: "1,640 kg", drag: "0.21", roof: "Dark glass", text: "Two seats, a glass roof and the longest range of the three. If you are not sure, it is this one." },
  { id: "aperta", name: "Karvane Aperta", line: "The same car, with the sky let in.", alt: "A dark blue Karvane Aperta with its roof panel off, in pale morning light", range: "613 km", power: "540 kW", sprint: "3.2 s", mass: "1,655 kg", drag: "0.25", roof: "Lifts out, 9 kg", text: "The roof panel comes off by hand and stores behind the seats. Cold air falls over the windscreen and lands behind you, so you can still talk." },
  { id: "corsa", name: "Karvane Corsa", line: "For people who have a circuit nearby.", alt: "A white Karvane Corsa with a carbon wing, seen from behind at sunrise", range: "540 km", power: "680 kW", sprint: "2.6 s", mass: "1,540 kg", drag: "0.31", roof: "Carbon", text: "It sits 28 mm lower and wears a wing that holds it down with its own weight at 240 km/h. It is louder inside. We stopped apologising for that." },
];

const chapters: [string, string, string, string][] = [
  ["hero", `<h1><span>Before</span> <span>anyone</span> <span>is up</span></h1>`, "There is an hour when the road belongs to nobody. We built a car for it.", go("car", "Build yours")],
  ["side", `<h2>One crease,<br>nose to tail</h2>`, "It starts at the lamp, crosses the door and ends at the tail light. It took the clay team five months. Nobody has ever been able to say which of them drew it.", ""],
  ["wheel", `<h2>Twenty-one<br>inches,<br>hit once</h2>`, "Each wheel is a single blow from a nine-thousand-tonne press, and then eleven hours of machining to take away what the press did not mean.", ""],
  ["open", `<h2>Nothing<br>in the middle</h2>`, "Two seats, a wheel and one strip of light that shows your speed. There is no screen between you and the passenger. There is a passenger.", go("technology", "Take it apart")],
  ["rear", `<h2>It leaves<br>quietly</h2>`, "The Karvane is electric for one reason. At ten to five in the morning, your whole street is asleep.", ""],
];

const roads: [string, string, string, string][] = [
  ["Trollstigen", "Norway", "11 hairpins", "It opens when the snow lets it, usually in May. At midsummer the sun is up before four, so set two alarms."],
  ["Transfăgărășan", "Romania", "90 km", "Built by the army across the highest part of the Carpathians. There are bears. Keep the window up until Bâlea."],
  ["Stelvio", "Italy", "48 hairpins", "Every one of them is numbered, on a stone, counting down. By eight o'clock it belongs to the bicycles."],
  ["Chapman's Peak", "South Africa", "114 curves in 9 km", "Cut into the line where the granite stops and the sandstone starts. Go north to south and the sea is on your side."],
  ["Gata Loops", "India", "21 hairpins", "On the road to Leh, at over four thousand metres. The car will not notice the thin air. You will."],
];

const swatches = [["dawn", "Dawn Red", "#8d0a08"], ["night", "Last Night", "#14171d"], ["fog", "Sea Fog", "#9aa3a6"], ["salt", "Salt", "#dedbd2"], ["pine", "Wet Pine", "#0f4030"], ["ember", "Ember", "#c43c06"], ["slate", "Blue Hour", "#1d4670"], ["brass", "First Light", "#a67a3a"]];
const paints = (name: string) => `<div class="paints" role="radiogroup" aria-label="Paint">${swatches.map(([id, n, c], i) => `<label style="--c:${c}"><input type="radio" name="${name}" value="${id}"${i ? "" : " checked"}><span>${n}</span></label>`).join("")}</div>`;
const pick = (legend: string, name: string, list: [string, string, string?][]) => `<fieldset><legend>${legend}</legend><div class="opts">${list.map(([v, l, c], i) => `<label${c ? ` style="--c:${c}" class="sw"` : ""}><input type="radio" name="${name}" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div></fieldset>`;
const stageBox = (still: string, alt: string, extra = "") => `<div class="stage3" data-stage ${extra}>${img(still, alt, 1600, 1000, `fetchpriority="high" data-still`)}<p class="wait" aria-live="polite"><b data-load>0</b></p></div>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="story" data-story><div class="pin">${stageBox("hero", "A deep red Karvane One with its lamps on, on an empty road before dawn")}</div>
<div class="chs">${chapters.map(([s, h, t, b]) => `<div class="ch ${s}" data-shot="${s}"><div>${h}<p>${t}</p>${b}</div></div>`).join("")}
<div class="ch choose" data-shot="choose"><div><h2>What colour is<br>your morning?</h2>${paints("home-paint")}<p>Drag the car to walk around it.</p></div></div></div></section>
<section class="why"><p data-lines>We asked the first two hundred owners when they drive. Most of them said the same thing, a little embarrassed. They get up while it is dark, go nowhere in particular, and are home before breakfast.</p><p class="small">So that is what we tuned it for. Cold tyres, a low sun, and nobody to show it to.</p></section>
<section class="three"><h2>Three of them</h2>${cars.map((c) => `<a href="${at("models")}#${c.id}"><figure>${img(c.id, c.alt)}</figure><div><h3>${c.name}</h3><p>${c.line}</p><p class="n">${c.range}</p></div></a>`).join("")}</section>
<section class="roads"><header><h2>Roads worth<br>an alarm</h2><p>We keep a list. These five are real, and we have been told off by somebody's family about every one of them.</p></header><ol>${roads.map(([n, w, l, t]) => `<li><h3>${n}</h3><span>${w}</span><span>${l}</span><p>${t}</p></li>`).join("")}</ol></section>
<section class="lampshot">${img("lamp", "The thin white lamp of a Karvane glowing in the dark", 1800, 1000)}<div><h2>Come out with us once</h2><p>We bring the car to your door forty minutes before sunrise. You drive. We sit in the other seat and say nothing unless you ask.</p>${go("contact", "Book a dawn")}</div></section>`,
  },
  {
    path: "models",
    title: "Models",
    html: `
<section class="kv-top"><h1>Three cars</h1><p>They share a battery, a body and a reason. What changes is how much of the morning you want to feel.</p></section>
<section class="range">${cars.map((c) => `<article id="${c.id}"><figure>${img(c.id, c.alt)}</figure><div><h2>${c.name}</h2><p>${c.text}</p><dl>${[["Range", c.range], ["Power", c.power], ["0 to 100 km/h", c.sprint]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl><p>${go("car", `Build ${c.name.split(" ")[1] === "One" ? "a One" : `an ${c.name.split(" ")[1]}`.replace("an Corsa", "a Corsa")}`).replace('/car/"', `/car/?m=${c.id}"`)}</p></div></article>`).join("")}</section>
<section class="versus"><h2>Side by side</h2><div class="tbl" tabindex="0" role="region" aria-label="The three cars compared"><table><thead><tr><td></td>${cars.map((c) => `<th scope="col">${c.name.replace("Karvane ", "")}</th>`).join("")}</tr></thead><tbody>${([["Range", "range"], ["Power", "power"], ["0 to 100 km/h", "sprint"], ["Weight", "mass"], ["Drag coefficient", "drag"], ["Roof", "roof"]] as const).map(([l, k]) => `<tr><th scope="row">${l}</th>${cars.map((c) => `<td>${c[k]}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="small">Range is at a steady 110 km/h on a 15 degree morning. These figures belong to a fictional car.</p></section>`,
  },
  {
    path: "car",
    title: "Build yours",
    html: `
<section class="build"><div class="look">${stageBox("hero", "The Karvane you are building")}<div class="cams" role="group" aria-label="Look at">${[["hero", "Front"], ["side", "Side"], ["rear", "Back"], ["wheel", "Wheel"], ["cabin", "Cabin"], ["top", "Above"]].map(([v, l], i) => `<button type="button" data-view="${v}" aria-pressed="${!i}">${l}</button>`).join("")}</div></div>
<form data-build><h1>Build yours</h1>${pick("Car", "m", [["one", "One"], ["aperta", "Aperta"], ["corsa", "Corsa"]])}
<fieldset><legend>Paint <output data-paintname>Dawn Red</output></legend>${paints("p")}</fieldset>
${pick("Finish", "f", [["gloss", "Gloss"], ["satin", "Satin"], ["pearl", "Pearl"]])}${pick("Wheels", "w", [["graphite", "Graphite", "#2a2b2d"], ["silver", "Silver", "#c6c9cc"], ["bronze", "Bronze", "#7c5531"]])}${pick("Brakes", "b", [["red", "Red", "#a50505"], ["yellow", "Yellow", "#d09a00"], ["black", "Black", "#111"], ["paint", "As the paint"]])}${pick("Cabin", "c", [["ink", "Ink", "#111"], ["saddle", "Saddle", "#6d3517"], ["oxblood", "Oxblood", "#4d0a0a"], ["chalk", "Chalk", "#b9b3a6"]])}
<fieldset><legend>Open it</legend><div class="opts"><label><input type="checkbox" name="doors"><span>Doors</span></label><label><input type="checkbox" name="hood"><span>Bonnet</span></label><label><input type="checkbox" name="lamps" checked><span>Lamps</span></label></div></fieldset>
<fieldset><legend>Time <output data-clock>05:17</output></legend><input type="range" name="t" min="0" max="100" value="24" aria-label="Time of the morning"></fieldset>
<div class="mine"><p data-mine></p><button class="kv-go" type="submit"><span>Take it to a dawn drive</span></button><button type="button" data-copy>Copy a link to this car</button><p role="status"></p></div></form></section>`,
  },
  {
    path: "technology",
    title: "Technology",
    html: `
<section class="story apart" data-story><div class="pin">${stageBox("top", "A Karvane seen from above")}</div><div class="chs">${[["whole", "<h1>Taken apart</h1>", "Scroll, and the car comes to pieces. Scroll back and it forgives you."], ["apart1", "<h2>The skin</h2>", "Eleven aluminium panels, none of them holding the car up. You could drive it without them, and for two years we did."], ["apart2", "<h2>The corners</h2>", "A motor for each back wheel. They can turn at different speeds, so the car steers a little from behind. It feels like it already knew."], ["apart3", "<h2>The room</h2>", "The seats are bolted to the battery case, which is the floor. You sit eleven centimetres above the road."], ["whole2", "<h2>And back</h2>", "Forty-one minutes, with two people who like each other."]].map(([s, h, t]) => `<div class="ch" data-shot="${s}"><div>${h}<p>${t}</p></div></div>`).join("")}</div></section>
<section class="far"><div><h2>How far will<br>it really go?</h2><p>Everyone prints one number. It is the number for a warm day, at a speed nobody drives. Set it to your own morning.</p><form data-far><label>Speed <output data-o="v"></output><input type="range" name="v" min="50" max="200" value="90"></label><label>Outside <output data-o="c"></output><input type="range" name="c" min="-20" max="35" value="8"></label><fieldset><legend>Car</legend><div class="opts"><label><input type="radio" name="m" value="one" checked><span>One</span></label><label><input type="radio" name="m" value="aperta"><span>Aperta</span></label><label><input type="radio" name="m" value="corsa"><span>Corsa</span></label></div></fieldset></form></div>
<div class="res" aria-live="polite"><p><b data-km></b> km</p><svg viewBox="0 0 600 260" role="img" aria-label="Range falling as speed rises"><path class="ax" d="M0 240H600"/><path class="cv" data-curve d=""/><circle r="7" data-pt /></svg><div class="split" data-split></div><p class="small">Worked out as you move it, from drag, tyre friction, cabin heating and a 92 kWh battery. The car is fictional. The physics is not.</p></div></section>
<section class="quiet"><h2>Quieter than the fridge</h2><p>Leaving your street at 20 km/h, measured from a bedroom window.</p><ul>${[["A Karvane", 41], ["The fridge in your kitchen", 43], ["Rain on the roof", 50], ["A petrol sports car, warming up", 82]].map(([n, d]) => `<li style="--d:${d}"><span>${n}</span><i></i><b>${d} dB</b></li>`).join("")}</ul></section>`,
  },
  {
    path: "heritage",
    title: "Heritage",
    html: `
<section class="line" data-line><div class="pin"><p class="yr" data-year>1958</p><svg viewBox="0 0 1200 360" role="img" aria-label="The outline of five Karvane cars, each turning into the next"><path class="gr" d="M0 312H1200"/><path data-body d=""/><g data-wh><circle r="46"/><circle r="46"/><circle r="17"/><circle r="17"/></g></svg><div class="said" data-said aria-live="off"></div></div>
<h1 class="sr">One line since 1958</h1><ol class="sr">${["1958", "1967", "1981", "1996", "Now"].map((y) => `<li>${y}</li>`).join("")}</ol></section>
<section class="tale"><h2>The baker's car</h2><div><p>Ilse Karvan ran a bakery in a mountain town and delivered bread before dawn. The van she had was slow on the hill. In the winter of 1957 she bought the remains of a hill-climb car from a widow, and put shelves in it.</p><p>It was faster than it needed to be, and people began to ask where the bread came from, and then where the car did. She built the second one for the doctor. She never did stop baking.</p><p>Every Karvane since has left the factory with the first delivery of the day, at ten to five. There is always a loaf in the car. It is warm if you live nearby.</p></div>${img("tail", "The red tail light of a Karvane at dawn", 1800, 1000)}</section>`,
  },
  {
    path: "contact",
    title: "Book a dawn",
    html: `
<section class="dawn"><div class="pre">${img("aperta", "A dark blue Karvane Aperta in pale morning light", 1600, 1000, `fetchpriority="high"`)}</div><form data-dawn><h1>Book a dawn</h1><p data-carry>We will bring a Karvane One in Dawn Red.</p><div class="two"><label>Where are you?<select name="city">${[["Mumbai", 19.08, 72.88, "Asia/Kolkata"], ["Delhi", 28.61, 77.21, "Asia/Kolkata"], ["Dubai", 25.2, 55.27, "Asia/Dubai"], ["London", 51.51, -0.13, "Europe/London"], ["Oslo", 59.91, 10.75, "Europe/Oslo"], ["Milan", 45.46, 9.19, "Europe/Rome"], ["Cape Town", -33.92, 18.42, "Africa/Johannesburg"], ["Los Angeles", 34.05, -118.24, "America/Los_Angeles"], ["Tokyo", 35.68, 139.69, "Asia/Tokyo"]].map(([n, a, o, z]) => `<option value="${a},${o},${z}">${n}</option>`).join("")}</select></label><label>Which morning?<input type="date" name="day" required></label></div>
<dl class="plan" data-plan aria-live="polite"></dl><div class="two"><label>Name<input name="name" required autocomplete="name"></label><label>Phone or email<input name="reach" required autocomplete="email"></label></div><label>Coffee<select name="cup"><option>Black</option><option>With milk</option><option>Tea, please</option><option>Nothing until we are back</option></select></label><button class="kv-go" type="submit"><span>We will be there</span></button><p role="status"></p></form></section>
<section class="asks"><h2>People ask</h2>${[["Do I need to know how to drive fast?", "No. Most people drive slower than they expected to, and stay out longer."], ["What if it rains?", "Then it is better. Wet roads hold the light. We only cancel for ice."], ["Can my dog come?", "In the One and the Aperta, yes. The Corsa has a fire extinguisher where the dog would go."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`,
  },
];

const nav = [["models", "Models"], ["car", "Build yours"], ["technology", "Technology"], ["heritage", "Heritage"], ["contact", "Book a dawn"]];
const word = `<svg viewBox="0 0 168 20" role="img" aria-label="Karvane"><path d="M0 0h4v7.600L13 0h5.800L7.600 9.400 19.500 20h-6L4 11.400V20H0ZM26 20 35.500 0h4L49 20h-4.600L37.500 5 30.600 20ZM54 0h13c5 0 7 2.500 7 6s-2 5.700-5.600 6.100L75 20h-5l-6.300-7.600H58V20h-4ZM58 3.600v5.300h8.800c2.200 0 3.200-.9 3.200-2.700s-1-2.600-3.200-2.600ZM77 0h4.600L88.500 15 95.400 0h4.600L90.500 20h-4ZM101 20 110.500 0h4L124 20h-4.600L112.500 5 105.600 20ZM129 0h4.400L145 14V0h4v20h-4.400L133 6V20h-4ZM154 0h14v3.600h-14ZM154 8.200h13v3.600h-13ZM154 16.400h14V20h-14Z"/></svg>`;

export const karvane: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="kv" data-page="${path || "home"}">
  <header class="kv-nav"><a class="word" href="${at()}" aria-label="Karvane, home">${word}</a><button type="button" data-menu aria-expanded="false" aria-controls="kv-menu"><span data-now>05:00</span><b>Menu</b></button></header>
  <nav id="kv-menu" aria-label="Karvane" inert>${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
  ${html}
  <footer class="kv-foot"><div>${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</div><div class="bigw" aria-hidden="true">${word}</div><p class="fine">Concept design by Tevanza. Karvane is a fictional carmaker and these cars are not for sale. The 3D car is adapted from "Car Concept" by the Khronos Group, CC BY 4.0, after a public domain model by Unity Fan. Changed: markings, paint, glass, wing and lighting.</p></footer>
</div>`,
};
