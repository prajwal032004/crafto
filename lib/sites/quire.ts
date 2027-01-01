import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/quire/${page && `${page}/`}`;
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inr = (n: number) => rupees.format(n);
const emi = (n: number) => inr(Math.ceil(n / 12));
const still = (name: string, alt: string) =>
  `<img src="/sites/quire/${name}.webp" alt="${alt}" width="1600" height="1000" decoding="async" fetchpriority="high" data-still>`;
const stage = (name: string, alt: string, label: string) =>
  `<div class="q-stage" data-stage>${still(name, alt)}<p class="q-wait" aria-live="polite"><span>${label}</span> <b data-load>0</b>%</p></div>`;
const go = (page: string, text: string, kind = "") => `<a class="q-go ${kind}" href="${at(page)}"><span>${text}</span></a>`;

const finishes: [string, string, string][] = [
  ["paper", "Paper", "#c8cacd"],
  ["pencil", "Pencil", "#55575b"],
  ["ink", "Ink", "#263040"],
  ["sage", "Sage", "#87937f"],
  ["clay", "Clay", "#c29a83"],
];

const chapters: [string, string, string, string][] = [
  ["closed", `<h1><span>Quire</span> <span>Book 14</span></h1>`, "A 14-inch notebook that folds down to 15.5 mm. Lift the lid and try the desktop.", `<p class="q-cue">Scroll, and it opens</p>`],
  ["open", `<h2>Opens with<br>one finger.</h2>`, "The weighted hinge keeps the base on the desk. Lift the lid with one finger and it stops where you leave it.", ""],
  ["keys", `<h2>Keys that go<br>somewhere.</h2>`, "1.1 millimetres of travel and a firm floor under every key. Type on your own keyboard now. This one is listening.", `<p class="q-typed" data-typed></p><div class="q-keysrow"><button class="q-tog" type="button" data-clack aria-pressed="false"><i></i>Key sound</button><output data-wpm></output></div>`],
  ["side", `<h2>Ports,<br>plural.</h2>`, "Power and two USB-C on the left. One more USB-C on the right, a card slot, and a headphone socket for people who still own good headphones. No adapters in a drawer.", ""],
  ["thin", `<h2>15.5 mm.<br>1.36 kg.</h2>`, "Thinner than the notebook next to it, and the notebook has fewer pages. It goes in a bag next to a lunch and nobody gets hurt.", ""],
  ["colour", `<h2>Your colour.<br>Your name.</h2>`, "Five finishes, dyed into the metal so a scratch is the same colour all the way down. Type a name and it is cut into the lid as you write.", `<label class="q-cut">Engrave the lid<input data-cut maxlength="22" placeholder="If found, please return" autocomplete="off" spellcheck="false"></label>`],
  ["use", `<h2>Go on,<br>use it.</h2>`, "The screen is real. It has a browser with tabs, a notebook that remembers, and a clock that is right. Have a look round. It cannot break.", `<button class="q-go d" type="button" data-use><span>Use the laptop</span></button>`],
];

const parts: [string, string, string, string, string][] = [
  ["display", "The screen", "14.2 inches, 3024 by 1964, 120 times a second. 1,000 nits when the sun is on it, and a black that is actually black when it is not.", "Display", "Mini-LED, 254 ppi"],
  ["lid", "The lid", "Cut from one block of aluminium, then sanded by hand along the edge you will touch most. It weighs 412 grams, most of which is screen.", "Lid", "412 g, 4.6 mm"],
  ["deck", "The keyboard", "Eighty keys, each on its own scissor, each lit from below. The deck is one sheet with eighty holes in it. Nothing rattles.", "Keyboard deck", "1.1 mm travel"],
  ["top", "The case", "The sides, the hinge and the deck are one piece. That is why you can pick it up by a corner, and also why you should not.", "Top case", "Recycled aluminium"],
  ["board", "The board", "Smaller than a postcard. One chip, the memory beside it, and a slab of copper where a fan would go. It makes no noise at all.", "Logic board", "No fan"],
  ["battery", "The battery", "Four cells, 72 watt hours. Eighteen hours of video, or one long flight with a delay at each end.", "Battery", "72 Wh, 4 cells"],
  ["bottom", "The bottom", "Eight screws, all the same size. A screwdriver comes in the box, with a note that says where we hid the spare.", "Bottom case", "8 screws, 1 size"],
];

const spec: [string, string][] = [
  ["Chip", "Q1, 10 cores (4 fast, 6 frugal), 3 nm"], ["Memory", "16, 24 or 32 GB, on the chip's own carrier"], ["Storage", "512 GB, 1 TB or 2 TB"], ["Screen", "14.2 in mini-LED, 3024 × 1964, 120 Hz, 1,000 nits"],
  ["Battery", "72 Wh, up to 18 hours of video"], ["Charging", "Latch magnetic port or any USB-C, 70 W"], ["Ports", "3 × USB-C (40 Gb/s), SD card, 3.5 mm"], ["Wireless", "Wi-Fi 7, Bluetooth 5.4"],
  ["Keyboard", "80 keys, backlit, 1.1 mm travel"], ["Trackpad", "Glass, 134 × 81 mm, haptic"], ["Size", "312 × 221 × 15.5 mm"], ["Weight", "1.36 kg"], ["Cooling", "Vapour chamber, no fan"], ["Repair", "8 screws, 1 screwdriver, numbered parts"],
];

const models = [
  { id: "13", name: "Quire Book 13", price: 109900, screen: "13.3 in, 2560 × 1664", weight: "1.18 kg", thick: "14.9 mm", battery: "15 hours", ports: "2 × USB-C, headphones", chip: "Q1, 8 cores", memory: "16 GB", fans: "None", colours: "4", line: "For the train, the café and the bed." },
  { id: "14", name: "Quire Book 14", price: 139900, screen: "14.2 in, 3024 × 1964", weight: "1.36 kg", thick: "15.5 mm", battery: "18 hours", ports: "3 × USB-C, card slot, headphones", chip: "Q1, 10 cores", memory: "16 GB", fans: "None", colours: "5", line: "The one most people should buy." },
  { id: "16", name: "Quire Book 16", price: 219900, screen: "16.2 in, 3456 × 2234", weight: "1.98 kg", thick: "16.8 mm", battery: "21 hours", ports: "3 × USB-C, HDMI, card slot, headphones", chip: "Q1 Max, 14 cores", memory: "24 GB", fans: "One, very quiet", colours: "3", line: "For people with a desk and a deadline." },
];
const rows: [keyof (typeof models)[number], string][] = [["price", "From"], ["screen", "Screen"], ["weight", "Weight"], ["thick", "Thickness"], ["battery", "Battery"], ["chip", "Chip"], ["memory", "Memory"], ["ports", "Ports"], ["fans", "Fans"], ["colours", "Colours"]];

const options = {
  size: [["13", "13 inch", 109900], ["14", "14 inch", 139900], ["16", "16 inch", 219900]] as [string, string, number][],
  chip: [["q1", "Q1, 10 cores", 0], ["pro", "Q1 Pro, 12 cores", 30000], ["max", "Q1 Max, 14 cores", 70000]] as [string, string, number][],
  memory: [["16", "16 GB", 0], ["24", "24 GB", 20000], ["32", "32 GB", 40000]] as [string, string, number][],
  storage: [["512", "512 GB", 0], ["1024", "1 TB", 20000], ["2048", "2 TB", 60000]] as [string, string, number][],
  layout: [["us", "English", 0], ["de", "Deutsch", 0], ["fr", "Français", 0]] as [string, string, number][],
};
const accessories: [string, string, string, number][] = [
  ["sleeve", "Felt sleeve", "Grey wool felt, cut to fit. Smells faintly of sheep for a week.", 4900],
  ["charger", "70 W charger", "Charges it to half in thirty minutes. Folds its pins away.", 5900],
  ["cable", "Braided cable, 2 m", "Long enough to reach the sofa. Woven, so the cat loses interest.", 1900],
  ["driver", "Spare screwdriver", "The same one in the box. For the drawer, for later.", 490],
];
const choose = (legend: string, name: string, list: [string, string, number][], pick: string) =>
  `<fieldset><legend>${legend}</legend><div class="q-opts">${list.map(([v, l, p]) => `<label><input type="radio" name="${name}" value="${v}" data-price="${p}"${v === pick ? " checked" : ""}><span><b>${l}</b>${name === "size" ? `<i>${inr(p)}</i>` : p ? `<i>+${inr(p)}</i>` : "<i>Included</i>"}</span></label>`).join("")}</div></fieldset>`;

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="q-story" data-story>
  <div class="q-pin">${stage("home", "A silver Quire Book 14 open on an oak desk in afternoon sun, next to a mug, a notebook, a plant and an orange desk lamp", "Warming up the aluminium")}
    <div class="q-hud"><button class="q-lamp" type="button" data-lamp aria-pressed="false"><i></i><span>Lamp</span></button><div class="q-paint" role="radiogroup" aria-label="Colour of the laptop">${finishes.map(([id, n, c], i) => `<button type="button" role="radio" data-paint="${id}" aria-checked="${!i}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join("")}</div><p class="q-drag" data-drag>Drag to turn it</p><div class="q-dim" data-dim aria-hidden="true"><i></i><span>15.5 mm</span></div></div>
    <div class="q-using" data-using hidden><button class="q-go" type="button" data-leave><span>Step back</span></button><p>Esc also works</p></div>
  </div>
  <div class="q-chs">${chapters.map(([id, h, t, extra], i) => `<article class="q-ch${i ? "" : " on"}" data-ch="${id}"><div><p class="q-n">${["i", "ii", "iii", "iv", "v", "vi", "vii"][i]}</p>${h}<p>${t}</p>${extra}</div></article>`).join("")}</div>
</section>
<section class="q-facts"><h2 data-rise>The short version.</h2><dl>${[["18", "hours", "of video on one charge"], ["1.36", "kg", "with the charger left at home"], ["0", "fans", "so it is silent, always"], ["120", "Hz", "on a screen you can read in the sun"]].map(([n, u, t]) => `<div><dd><b data-count="${n}">${n}</b> <i>${u}</i></dd><dt>${t}</dt></div>`).join("")}</dl></section>
<section class="q-lab" data-lab aria-labelledby="lab-h">
  <header><h2 id="lab-h" data-rise>Test the screen.</h2><div class="q-seg" role="group" aria-label="What to test">${[["smooth", "Smoothness"], ["sun", "Sunlight"], ["sharp", "Sharpness"]].map(([id, n], i) => `<button type="button" data-lab-mode="${id}" aria-pressed="${!i}">${n}</button>`).join("")}</div></header>
  <div class="q-glass" data-glass><canvas data-lab-canvas role="img" aria-label="A Quire screen beside an ordinary one"></canvas><span data-lab-tag>60 Hz</span><span data-lab-tag>Quire, 120 Hz</span></div>
  <footer><p data-lab-note></p><label><span data-lab-dial-name>Speed</span><input type="range" min="0" max="1" step="0.01" value="0.5" data-lab-dial></label></footer>
</section>
<section class="q-day" data-hours aria-labelledby="day-h"><div class="q-day-pin"><canvas data-day-sky aria-hidden="true"></canvas><i data-day-edge></i>
  <header><h2 id="day-h" data-rise>Leave the charger at home.</h2><div class="q-seg" role="group" aria-label="What you use it for">${[["write", "Writing"], ["video", "Video"], ["edit", "Editing film"]].map(([id, n]) => `<button type="button" data-day-use="${id}" aria-pressed="${id === "video"}">${n}</button>`).join("")}</div></header>
  <div class="q-day-now"><p class="q-day-clock" data-day-clock>07:00</p><p class="q-day-log" data-day-log>Lid up, kettle on.</p></div><p class="q-day-pct"><b data-day-pct>100</b><span>% left</span></p>
</div></section>
<section class="q-sound" data-sound aria-labelledby="sound-h">
  <div><h2 id="sound-h" data-rise>Six speakers. Play them.</h2><p>Two for the bass, two for the middle, two small ones for everything that sparkles. Low notes sit on your left, high ones on your right.</p>
  <div class="q-pads" role="group" aria-label="Notes">${[..."ASDFGHJK"].map((k, i) => `<button type="button" data-note="${i}" aria-label="Note ${i + 1}, key ${k}">${k}</button>`).join("")}</div><button class="q-go" type="button" data-tune><span>Play a tune</span></button></div>
  <canvas data-sound-canvas role="img" aria-label="The keyboard deck from above, with a speaker on each side"></canvas>
</section>
<section class="q-doors" aria-labelledby="doors-h"><h2 id="doors-h" data-rise>Have a proper look.</h2><div>${[["inside", "Take it apart", "Seven parts, eight screws, one screwdriver."], ["make", "Make yours", "Five colours, three keyboards, and your name on the lid."], ["compare", "Pick a size", "13, 14 or 16 inches, side by side on one desk."]].map(([id, h, t]) => `<a class="q-door" href="${at(id)}"><img src="/sites/quire/${id === "inside" ? "apart" : id}.webp" alt="" width="1600" height="1000" loading="lazy" decoding="async"><span><b>${h}</b><i>${t}</i></span></a>`).join("")}</div></section>
<section class="q-last"><h2>We made the laptop we kept borrowing from each other.</h2><div>${go("make", "Make yours", "d")}${go("visit", "Come and type on one")}</div></section>`,
  },
  {
    path: "inside",
    title: "Inside",
    html: `
<section class="q-apart" data-apart>
  <div class="q-pin">${stage("inside", "A Quire Book 14 taken apart into seven layers floating above an oak desk", "Undoing eight screws")}<div class="q-tags" data-tags aria-hidden="true">${parts.map(([id, , , tag, sub]) => `<span data-tag="${id}"><b>${tag}</b><i>${sub}</i></span>`).join("")}</div><label class="q-slide">Apart<input type="range" min="0" max="1" step="0.01" value="0" data-explode></label>
    <button class="q-go d q-open" type="button" data-tear aria-expanded="false" aria-controls="quire-bench"><span>Open it up</span></button>
    <div id="quire-bench" class="q-tear" data-tear-ui hidden aria-label="Explore the components" role="region">
      <svg class="q-leads" data-leads aria-hidden="true" hidden><polyline/><circle r="4"/></svg>
      <div class="q-tbar" data-lenis-prevent><button class="q-go" type="button" data-tear-close><span>Close it up</span></button><div class="q-zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="0" aria-label="Reset view">Reset</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></div><p class="q-thint">Drag to rotate · Scroll to zoom</p></div>
      <div class="q-marks" data-marks></div>
      <aside class="q-card2" data-about><select aria-label="Choose a component" data-picker></select><div aria-live="polite"><p class="q-k" data-about-spec>Pick a part</p><h2 data-about-name>Twenty parts, one screwdriver.</h2><p data-about-text>Select a part to see what it does.</p></div></aside>
    </div></div>
  <div class="q-parts"><header><p class="q-n">ii</p><h1>Inside.</h1><p>Scroll to take it apart. It goes back together the same way, which is more than you can say for most things.</p></header>${parts.map(([id, h, t], i) => `<article data-part="${id}"><p class="q-k">${i + 1} of ${parts.length}</p><h2>${h}</h2><p>${t}</p></article>`).join("")}<section class="q-spec" aria-labelledby="spec-h"><h2 id="spec-h">Spec sheet</h2><dl>${spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section><footer><h2>Fixable on a kitchen table.</h2><p>Every part has a number on it and a price on our site. The battery takes eleven minutes to change. We timed a stranger.</p>${go("make", "Make yours", "d")}</footer></div>
</section>`,
  },
  {
    path: "make",
    title: "Make yours",
    html: `
<section class="q-make">
  <div class="q-view">${stage("make", "A Quire Book 14 in the colour you picked, open on an oak desk", "Mixing the paint")}<div class="q-look" role="group" aria-label="Look at"><button type="button" data-look="front" aria-pressed="true">Front</button><button type="button" data-look="lid" aria-pressed="false">Lid</button><button type="button" data-look="keys" aria-pressed="false">Keys</button><button type="button" data-look="side" aria-pressed="false">Side</button></div><p class="q-drag">Drag to turn it</p></div>
  <form class="q-build" id="build" data-build>
    <p class="q-n">iii</p><h1>Make yours.</h1>
    <fieldset><legend>Colour <output data-finish-name>Paper</output></legend><div class="q-swatch">${finishes.map(([id, n, c], i) => `<label style="--c:${c}" title="${n}"><input type="radio" name="finish" value="${id}" aria-label="${n}"${i ? "" : " checked"}></label>`).join("")}</div></fieldset>
    ${choose("Size", "size", options.size, "14")}
    ${choose("Chip", "chip", options.chip, "q1")}
    ${choose("Memory", "memory", options.memory, "16")}
    ${choose("Storage", "storage", options.storage, "512")}
    ${choose("Keyboard", "layout", options.layout, "us")}
    <label class="q-engrave">Engraving, under the name on the lid <input name="engrave" maxlength="22" placeholder="If found, please return" autocomplete="off"></label>
    <div class="q-sum"><ul data-sum></ul><p class="q-tot"><span>Total</span><b data-total>${inr(139900)}</b></p><p class="q-emi" data-emi>No-cost EMI from <b>${emi(139900)}</b> a month for 12 months. As fictional as the bank.</p><button class="q-go d" type="submit"><span>Add to bag</span></button><div class="q-share"><button type="button" data-share>Copy a link to this build</button><button type="button" data-snap hidden>Save a picture of it</button></div><p role="status" data-share-status></p></div>
    <div class="q-stick" data-stick><p><span>Your Book</span><b data-total>${inr(139900)}</b></p><button class="q-go d" type="submit"><span>Add to bag</span></button></div>
  </form>
</section>
<section class="q-acc" aria-labelledby="acc-h"><header><p class="q-n">Extras</p><h2 id="acc-h">Things that go with it.</h2><p>Tick one and it joins the total. None of them are needed, which is why they are small.</p></header>
  <div class="q-accs">${accessories.map(([id, n, t, p]) => `<label class="q-acc-i"><input type="checkbox" form="build" name="acc" value="${id}" data-price="${p}"><span class="q-acc-pic q-acc-${id}" aria-hidden="true"><i></i></span><b>${n}</b><span>${t}</span><em>${inr(p)}</em></label>`).join("")}</div>
</section>
<dialog class="q-bag" data-bag aria-labelledby="bag-h"><form method="dialog" data-flow>
  <header><h2 id="bag-h">Your bag</h2><ol class="q-steps">${["Bag", "Delivery", "Payment", "Review"].map((n, i) => `<li data-step-dot="${i}"${i ? "" : ' class="on"'}>${n}</li>`).join("")}</ol><button type="button" class="q-x" data-bag-close aria-label="Close">×</button></header>
  <section data-step="0"><ul class="q-lines" data-bag-lines></ul></section>
  <section data-step="1" hidden><fieldset><legend>How should it arrive?</legend><div class="q-opts q-col">${([["std", "Standard", "3 to 5 days, by someone careful", 0], ["exp", "Next day", "Before noon, in most cities", 500], ["pick", "Collect", "From the reading room, with a cup of tea", 0]] as [string, string, string, number][]).map(([v, n, t, p], i) => `<label><input type="radio" name="ship" value="${v}" data-price="${p}"${i ? "" : " checked"}><span><b>${n}</b><i>${t}</i><em>${p ? inr(p) : "Free"}</em></span></label>`).join("")}</div></fieldset></section>
  <section data-step="2" hidden><fieldset><legend>How would you pay?</legend><div class="q-opts q-col">${[["upi", "UPI", "Scan, tap, done"], ["emi", "No-cost EMI", "12 months, nothing extra"], ["card", "Card", "Debit or credit"], ["net", "Net banking", "For people who like a password"]].map(([v, n, t], i) => `<label><input type="radio" name="pay" value="${v}"${i ? "" : " checked"}><span><b>${n}</b><i>${t}</i></span></label>`).join("")}</div></fieldset><p class="q-fine">No card numbers here. Quire is a concept, so this page has nowhere to send them.</p></section>
  <section data-step="3" hidden><ul class="q-lines" data-bag-review></ul></section>
  <footer><p class="q-tot"><span>Total</span><b data-bag-total></b></p><p class="q-emi" data-bag-emi></p><div class="q-flow"><button type="button" class="q-go" data-bag-back><span>Back</span></button><button type="button" class="q-go d" data-bag-next><span>Continue</span></button></div><p role="status" data-bag-status></p></footer>
</form></dialog>`,
  },
  {
    path: "compare",
    title: "Compare",
    html: `
<section class="q-cmp">
  <header><p class="q-n">iv</p><h1>Three sizes. One keyboard.</h1><p>Shown here at their real sizes, side by side, on the same desk. Drag to turn all three.</p></header>
  <div class="q-trio">${stage("compare", "Three Quire laptops, 13, 14 and 16 inch, open side by side on an oak desk", "Lining them up")}<div class="q-names" data-names>${models.map((m) => `<button type="button" data-pick="${m.id}" aria-pressed="${m.id === "14"}"><b>${m.id}</b><span>${m.line}</span></button>`).join("")}</div></div>
  <form class="q-find" data-find aria-labelledby="find-h"><h2 id="find-h" data-rise>Not sure? Three questions.</h2>
    <div class="q-asks">${([["lives", "Where will it live?", [["bag", "In a bag"], ["both", "Bag and desk"], ["desk", "On a desk"]]], ["work", "What is it mostly for?", [["write", "Writing"], ["pictures", "Pictures"], ["film", "Film and sound"]]], ["spend", "What can you spend?", [["low", `Under ${inr(130000)}`], ["mid", `Under ${inr(180000)}`], ["open", "Whatever it takes"]]]] as [string, string, [string, string][]][]).map(([name, q, list]) => `<fieldset><legend>${q}</legend><div class="q-opts q-col1">${list.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"><span><b>${l}</b></span></label>`).join("")}</div></fieldset>`).join("")}</div>
    <div class="q-found" data-found hidden role="status"><p><b data-found-name></b> <span data-found-why></span></p><a class="q-go d" href="${at("make")}" data-found-go><span>Make it yours</span></a></div></form>
  <div class="q-table"><label class="q-tick"><input type="checkbox" data-diff><span>Only show what is different</span></label>
  <table><thead><tr><th scope="col"><span class="sr">Spec</span></th>${models.map((m) => `<th scope="col" data-col="${m.id}">${m.name}</th>`).join("")}</tr></thead><tbody>${rows.map(([k, l]) => { const v = models.map((m) => (k === "price" ? inr(m.price) : String(m[k]))); return `<tr${new Set(v).size === 1 ? " data-same" : ""}><th scope="row">${l}</th>${v.map((x, i) => `<td data-col="${models[i].id}">${x}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
  <p class="q-fine">Every model has the same keyboard, the same trackpad and the same speakers. We tried to make the 13 inch cheaper by making those worse, and could not bring ourselves to do it.</p>${go("make", "Make yours", "d")}</div>
</section>`,
  },
  {
    path: "visit",
    title: "Come and type",
    html: `
<section class="q-visit">
  <div class="q-vtext"><p class="q-n">v</p><h1>Come and type on one.</h1><p>The shop is a reading room above a bookbinder. There are twelve desks, twelve laptops and a kettle. Bring something you have to write. Most people finish it.</p>
  <form data-visit novalidate><fieldset><legend>Which day?</legend><div class="q-days" data-days></div></fieldset><fieldset><legend>What time?</legend><div class="q-opts">${["10:00", "12:30", "15:00", "17:30"].map((t, i) => `<label><input type="radio" name="time" value="${t}"${i === 1 ? " checked" : ""}><span><b>${t}</b></span></label>`).join("")}</div></fieldset>
  <div class="q-two"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>
  <label>What will you bring to write?<input name="what" placeholder="A wedding speech, a novel, a complaint"></label>
  <button class="q-go d" type="submit"><span>Keep me a desk</span></button><p role="status" data-status></p></form></div>
  <aside class="q-where">${[["The reading room", "3 Bindery Lane, Bristol", "Tuesday to Saturday, ten until six"], ["Repairs", "Same building, round the back", "Bring it in a bag. We have seen worse."], ["Post", "hello@quire.example", "Answered by a person, in the afternoon"]].map(([h, a, t]) => `<div><h2>${h}</h2><p>${a}</p><p>${t}</p></div>`).join("")}</aside>
</section>`,
  },
];

const contents = [["", "The Book", "i"], ["inside", "Inside", "ii"], ["make", "Make yours", "iii"], ["compare", "Compare", "iv"], ["visit", "Visit", "v"]] as const;

export const quire: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="qr" data-page="${path || "home"}">
  ${path === "visit" ? "" : ["/lib/three-kit.js", "/sites/quire/book.js", "/sites/quire/os.js", ...(path ? [] : ["/sites/quire/lab.js"])].map((h) => `<link rel="modulepreload" href="${h}">`).join("")}
  <header class="qr-top"><a class="qr-logo" href="${at()}" aria-label="Quire, home">quire</a><nav class="qr-nav" aria-label="Quire">${contents.map(([p, l, n]) => `<a href="${at(p)}"${p === path ? ' aria-current="page"' : ""}><i>${n}</i><span>${l}</span></a>`).join("")}</nav></header>
  ${html}
  <footer class="qr-foot"><div class="qr-col"><p class="qr-logo">quire</p><p>Laptops for people who write things down.<br>3 Bindery Lane, Bristol.</p></div><nav aria-label="Contents">${contents.map(([p, l, n]) => `<a href="${at(p)}"><i>${n}</i> ${l}</a>`).join("")}</nav><div class="qr-col"><h2>Colophon</h2><p class="fine">Concept design by Tevanza. Quire is a fictional company, the rupee prices are made up, and nothing here is for sale. The laptops are drawn in code; there is no photograph on this site. Desk lamp, plant, notebook, oak and the room light by Poly Haven, CC0.</p></div></footer>
</div>`,
};
