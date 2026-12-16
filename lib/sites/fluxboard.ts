import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/fluxboard/${page && `${page}/`}`;
const pic = (name: string, alt: string) => `<img src="/sites/fluxboard/${name}.webp" alt="${alt}" width="1024" height="640" loading="lazy" decoding="async">`;

/** The working dashboard. site.js fills every figure from one small data model. */
const board = (full = false) => `
<div class="app ${full ? "full" : ""}" data-app>
  <div class="app-top"><b>Orders</b><div class="seg" role="group" aria-label="Period">${["7", "30", "90"].map((d, i) => `<button type="button" data-days="${d}" aria-pressed="${i === 1}">${d} days</button>`).join("")}</div><div class="seg" role="group" aria-label="Region">${["All", "North", "South", "West"].map((d, i) => `<button type="button" data-region="${d}" aria-pressed="${!i}">${d}</button>`).join("")}</div></div>
  <div class="kpis">${[["orders", "Orders"], ["sales", "Sales"], ["late", "Sent late"]].map(([k, l]) => `<div><span>${l}</span><b data-kpi="${k}">0</b><em data-delta="${k}"></em></div>`).join("")}</div>
  <div class="chart"><svg data-chart viewBox="0 0 800 300" preserveAspectRatio="none" role="img" aria-label="Orders per day"><g data-gridl></g><path data-area class="area"/><path data-line class="lineo"/></svg><div class="tip" data-tip hidden></div><div class="axis" data-axis></div>
  <div class="goal" data-goal role="slider" tabindex="0" aria-label="Daily goal" aria-valuemin="50" aria-valuemax="500" aria-valuenow="250"><span data-goalt></span></div></div>
  <p class="ask" data-ask aria-live="polite"></p>
  ${full ? `<div class="lower"><div><h3>Where orders wait</h3><div class="bars" data-bars></div></div><div><h3>Needs a look</h3><table><thead><tr><th scope="col">Order</th><th scope="col">City</th><th scope="col">Stuck at</th><th scope="col">Hours</th></tr></thead><tbody data-rows></tbody></table></div></div>` : ""}
</div>`;

const plans = [
  ["Counter", 0, "One shop, one person.", ["1 location", "30 days of history", "Daily email"]],
  ["Floor", 900, "For teams that pack and ship.", ["5 locations", "2 years of history", "Goals and alerts", "Shared wall screen"]],
  ["Network", 1600, "Several warehouses, one picture.", ["Unlimited locations", "All your history", "Forecasts", "Sign-in with your own account"]],
] as const;

const log = [
  ["Dec 2026", "Drag the goal line", "You can now pull the goal line up or down on any chart and see how many days would have made it.", "New"],
  ["Nov 2026", "Wall screens wake up", "Screens on the packing floor now turn on ten minutes before the first shift, and turn off after the last.", "Better"],
  ["Oct 2026", "Late orders explain themselves", "Each late order shows the step where it waited longest.", "New"],
  ["Sep 2026", "Fixed: Sunday was too quiet", "Orders placed after 11.30 PM on Sundays were counted on Monday. They are now where they belong.", "Fixed"],
  ["Aug 2026", "Import from a spreadsheet", "Drop in a file and match the columns once. We remember them next time.", "New"],
  ["Jul 2026", "Fixed: the pink was too pink", "Colours now keep their contrast on old projectors. You asked. Several times.", "Fixed"],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="fx-hero"><h1 data-in>See what's stuck<br>before it's late</h1><div class="by" data-in><p>Fluxboard watches orders move through your shop and warehouse, and points at the one thing to fix today.</p><a class="fx-btn" href="${at("start")}">Start free</a><a href="${at("demo")}">Open the full demo</a></div>
  <div class="stage" data-stage>${board()}<p class="hintl" aria-hidden="true">Go on, drag the line</p></div></section>
<section class="flow"><h2>One order, five places it can wait</h2><div class="pipe" data-pipe>${[["Placed", "2 min"], ["Picked", "41 min"], ["Packed", "3 h 20"], ["Labelled", "9 min"], ["Gone", "Done"]].map(([a, b], i) => `<div class="${i === 2 ? "hot" : ""}"><span>${a}</span><b>${b}</b></div>`).join("")}<i data-ball></i></div><p>Yesterday, in this example, packing was the slow one. Two more tables between 11 and 1 would have cleared it.</p></section>
<section class="spot"><div>${pic("racks", "Tall orange warehouse racks in long rows")}</div><div><h2>Built for people who are standing up</h2><p>Big numbers on a wall screen. Three taps on a phone. Nobody on a packing floor has time for a dashboard with forty charts, so we stopped at four.</p><a class="fx-btn alt" href="${at("product")}">How it works</a></div></section>`,
  },
  {
    path: "product",
    title: "Product",
    html: `
<section class="prod"><h1 data-in>Four charts.<br>That's the product.</h1>
  <div class="tour"><div class="steps" role="tablist" aria-label="The four charts" aria-orientation="vertical">${[["pace", "Pace", "Are we faster or slower than a normal day?"], ["queue", "Queue", "What is waiting, and where?"], ["late", "Late", "Which orders will miss their promise?"], ["week", "Week", "When should people be here?"]].map(([k, t, d], i) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-tab="${k}"><b>${t}</b><span>${d}</span></button>`).join("")}</div>
  <div class="panes">
    <div role="tabpanel" id="p-pace" aria-labelledby="t-pace"><svg viewBox="0 0 600 420" aria-hidden="true"><path class="n" d="M30 360C140 340 190 250 290 210S460 120 570 90"/><path class="y" d="M30 360C120 350 170 290 250 180S330 110 350 96"/><circle class="yb" cx="350" cy="96" r="14"/><text x="372" y="78">38 ahead</text><text class="q" x="440" y="168">normal day</text></svg></div>
    <div role="tabpanel" id="p-queue" aria-labelledby="t-queue" hidden><svg viewBox="0 0 600 420" aria-hidden="true">${[[60, 4], [190, 7], [320, 13], [450, 3]].map(([x, n], i) => `${Array.from({ length: n }, (_, k) => `<rect class="${i === 2 ? "p" : "b"}" x="${x}" y="${350 - k * 24}" width="90" height="18" rx="4"/>`).join("")}<text x="${x}" y="398">${["Pick", "Check", "Pack", "Label"][i]}</text>`).join("")}</svg></div>
    <div role="tabpanel" id="p-late" aria-labelledby="t-late" hidden><svg viewBox="0 0 600 420" aria-hidden="true"><path class="rule" d="M420 30v340"/><text x="432" y="50">6 PM van</text>${[250, 330, 300, 480, 360, 520].map((w, i) => `<rect class="${w > 380 ? "p" : "b"}" x="40" y="${78 + i * 50}" width="${w}" height="30" rx="6"/>`).join("")}</svg></div>
    <div role="tabpanel" id="p-week" aria-labelledby="t-week" hidden><svg viewBox="0 0 600 420" aria-hidden="true">${Array.from({ length: 7 * 9 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9); const v = Math.max(0.1, Math.sin((c / 9) * 3.1) * (r > 4 ? 0.45 : 1) * (0.7 + ((i * 7) % 5) / 12)); return `<rect class="b" opacity="${v.toFixed(2)}" x="${90 + c * 54}" y="${26 + r * 50}" width="46" height="42" rx="6"/>`; }).join("")}${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => `<text x="24" y="${54 + i * 50}">${d}</text>`).join("")}</svg></div>
  </div></div></section>
<section class="plug"><h2>Plug in what you have</h2><div><p>Your shop, your courier and your stock list already know everything. We read them, we never write to them, and you can disconnect in one click.</p><ul>${["Online shop", "Point of sale", "Courier account", "Stock spreadsheet", "Barcode scanner", "Accounting"].map((x) => `<li>${x}</li>`).join("")}</ul></div></section>
<section class="spot flip"><div>${pic("aisle", "A bright warehouse aisle with stacked blue drums")}</div><div><h2>Set up before lunch</h2><ol><li>Connect your shop. Two minutes.</li><li>Tell us your cut-off times. Five minutes.</li><li>Hang a screen where people pack. Find a ladder.</li></ol></div></section>`,
  },
  { path: "demo", title: "Live demo", html: `<section class="demo"><h1 data-in>Have a play</h1><p>Sample data from a made-up homeware shop. Change the period, pick a region, point at a day, drag the goal.</p>${board(true)}</section>` },
  {
    path: "pricing",
    title: "Pricing",
    html: `
<section class="price"><h1 data-in>Pay per pair of hands</h1>
  <div class="ctl"><label>People using it <output data-seats>6</output><input type="range" min="1" max="60" value="6" data-seat></label><div class="seg" role="group" aria-label="Billing"><button type="button" data-bill="m" aria-pressed="true">Monthly</button><button type="button" data-bill="y" aria-pressed="false">Yearly, two months free</button></div></div>
  <div class="cols">${plans.map(([n, p, d, f], i) => `<article data-plan="${p}" class="${i === 1 ? "pick" : ""}"><h2>${n}</h2><p>${d}</p><p class="amt"><b data-amt>₹0</b><span data-per></span></p><ul>${f.map((x) => `<li>${x}</li>`).join("")}</ul><a class="fx-btn ${i === 1 ? "" : "alt"}" href="${at("start")}">Choose ${n}</a></article>`).join("")}</div>
  <p class="rec" data-rec aria-live="polite"></p></section>
<section class="qa"><h2>Fair questions</h2><div>${[["Do wall screens count as people?", "No. Hang as many as you like."], ["What if we go over?", "Nothing stops working. We ask you to move up a plan at the end of the month."], ["Can I take my data with me?", "Yes, as a spreadsheet, any time, also after you leave."], ["Is there a contract?", "No. Monthly plans end at the end of the month you cancel in."]].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  },
  {
    path: "changelog",
    title: "What's new",
    html: `
<section class="log"><h1 data-in>What's new</h1><div class="seg" role="group" aria-label="Filter updates">${["All", "New", "Better", "Fixed"].map((k, i) => `<button type="button" data-log="${k}" aria-pressed="${!i}">${k}</button>`).join("")}</div>
  <ol>${log.map(([d, t, x, k]) => `<li data-type="${k}"><time>${d}</time><div><h2>${t}</h2><p>${x}</p></div><span class="tag ${k.toLowerCase()}">${k}</span></li>`).join("")}</ol></section>`,
  },
  {
    path: "start",
    title: "Start free",
    html: `
<section class="start"><div><h1 data-in>First board in a minute</h1><p>Free for 14 days. No card. Answer three things and watch it build itself.</p>
  <form data-setup><label>What do you call your shop?<input name="shop" required maxlength="24" placeholder="Northside Homeware"></label><label>Orders on a normal day<input name="orders" type="range" min="20" max="450" value="180"><output data-o>180</output></label><fieldset><legend>When does the last van leave?</legend>${["4 PM", "6 PM", "8 PM"].map((t, i) => `<label><input type="radio" name="van" value="${t}" ${i === 1 ? "checked" : ""}><span>${t}</span></label>`).join("")}</fieldset><label>Work email<input type="email" name="mail" required autocomplete="email"></label><button class="fx-btn" type="submit">Make my board</button><p role="status"></p></form></div>
  <div class="mini" aria-live="polite"><b data-mname>Your shop</b><svg viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path data-mline class="lineo"/></svg><p>About <strong data-mper>18</strong> orders an hour between 8 AM and <span data-mvan>6 PM</span>.</p></div></section>`,
  },
];

const nav = [["product", "Product"], ["demo", "Demo"], ["pricing", "Pricing"], ["changelog", "What's new"]];
const logo = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="26" width="12" height="20" rx="3"/><rect x="18" y="2" width="12" height="44" rx="3"/><rect x="34" y="14" width="12" height="32" rx="3"/></svg>`;

export const fluxboard: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="fx" data-page="${path || "home"}">
  <header class="fx-nav"><a class="lg" href="${at()}">${logo}Fluxboard</a><nav aria-label="Fluxboard">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="fx-btn" href="${at("start")}">Start free</a></header>
  ${html}
  <footer class="fx-foot"><div><p class="end">Go home on time.</p><a class="fx-btn" href="${at("start")}">Start free</a></div><nav aria-label="Footer, Fluxboard">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p class="fine">Concept design by Tevanza. Fictional product with invented sample data. Photography is public domain.</p></footer>
</div>`,
};
