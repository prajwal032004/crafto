import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/tillo/${page && `${page}/`}`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const tag = (t: string) => `<p class="dot">${t}</p>`;
const go = `<svg class="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;
const icons: Record<string, string> = {
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2",
  card: "M3 6h18v12H3zM3 10h18M6 15h4",
  out: "M5 19L19 5M9 5h10v10",
  day: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  tax: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  staff: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6",
};
const ic = (n: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>`;

const feed: [string, string, number, string][] = [
  ["UPI, counter", "Two teas, one bun", 85, "qr"],
  ["Card, counter", "Rice, 10 kg", 640, "card"],
  ["Milk supplier", "Paid on the date you chose", -2400, "out"],
  ["UPI, delivery", "Order 218", 412, "qr"],
  ["Electricity", "Bill for November", -1870, "out"],
  ["UPI, counter", "Soap, matches, eggs", 236, "qr"],
];

/** Highlighted code samples. Nothing here calls a real service. */
const k = (s: string) => `<i>"${s}"</i>`;
const v = (s: string) => `<b>"${s}"</b>`;
const code: [string, string, string, string][] = [
  ["Take a payment", "POST /payments", `{\n  ${k("amount")}: <u>8500</u>,\n  ${k("currency")}: ${v("INR")},\n  ${k("till")}: ${v("till_front")},\n  ${k("note")}: ${v("Two teas, one bun")}\n}`, `{\n  ${k("id")}: ${v("pay_8Qm2")},\n  ${k("status")}: ${v("waiting")},\n  ${k("qr")}: ${v("https://example.com/q/8Qm2")},\n  ${k("expires_in")}: <u>300</u>\n}`],
  ["Pay a supplier", "POST /payouts", `{\n  ${k("to")}: ${v("sup_milk")},\n  ${k("amount")}: <u>240000</u>,\n  ${k("on")}: ${v("2026-12-18")}\n}`, `{\n  ${k("id")}: ${v("out_31Kd")},\n  ${k("status")}: ${v("scheduled")},\n  ${k("leaves_at")}: ${v("2026-12-18T09:00+05:30")}\n}`],
  ["Close the day", "GET /days/today", `{\n  ${k("till")}: ${v("till_front")}\n}`, `{\n  ${k("sales")}: <u>1842000</u>,\n  ${k("costs")}: <u>1527000</u>,\n  ${k("profit")}: <u>315000</u>,\n  ${k("open_bills")}: <u>2</u>\n}`],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero"><canvas data-map aria-hidden="true"></canvas><div class="w"><div class="txt"><p class="badge"><span></span>A demo product, not a bank</p><h1 data-in>One account for the shop and the sums</h1><p class="lead">Take payments, pay suppliers, and see tonight's profit before the shutter comes down.</p><div class="acts"><a class="b1" href="${at("open")}">Open an account ${go}</a><a class="b2" href="${at("app")}">See it working</a></div></div>
  <div class="widget" data-widget><div class="wh"><span>Today</span><span data-wtime>6:42 PM</span></div><p class="amt" data-wamt>₹18,420</p><svg class="spark" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><path data-spark/></svg><ul data-wfeed>${feed.slice(0, 4).map(([a, b, n, i]) => `<li>${ic(i)}<span><b>${a}</b>${b}</span><em class="${n > 0 ? "in" : ""}">${n > 0 ? "+" : "-"}${inr(Math.abs(n))}</em></li>`).join("")}</ul></div></div></section>
<section class="w stats">${[["₹0", "to open, and to keep open"], ["4", "taps from shutter up to first sale"], ["0.9%", "on cards. UPI costs nothing"], ["1", "number that matters at 9 PM"]].map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join("")}</section>
<section class="white"><div class="w close"><div>${tag("End of day")}<h2>Close the shop, then the book</h2><p>Put in what came and what went. This works, so try your own numbers.</p><form data-day>${[["cash", "Cash in the drawer", 6200], ["upi", "UPI and cards", 12220], ["stock", "Stock bought", 11800], ["bills", "Rent, power, wages", 3470]].map(([n, l, d]) => `<label><span>${l}</span><input type="number" min="0" max="9999999" step="10" name="${n}" value="${d}" inputmode="numeric"></label>`).join("")}</form></div>
  <div class="card prod" aria-live="polite"><p class="small">Tonight you keep</p><p class="keep" data-keep>₹3,150</p><div class="barrow" aria-hidden="true"><i data-bstock></i><i data-bbills></i><i data-bkeep></i></div><dl><div><dt>Stock</dt><dd data-pstock></dd></div><div><dt>Running the shop</dt><dd data-pbills></dd></div><div><dt>Yours</dt><dd data-pkeep></dd></div></dl><p class="say" data-say></p></div></div></section>
<section class="w trio">${([["qr", "One QR for everything", "The same square takes UPI, cards and wallets. The phone beside the till says the amount out loud."], ["out", "Suppliers on a date you choose", "Photograph the bill. Tillo reads the amount, you pick the day, and the money leaves that morning."], ["tax", "Tax, already sorted", "Every sale lands in the right GST column. Your accountant gets one file instead of a carrier bag."]] as const).map(([i, h, d]) => `<article class="card">${ic(i)}<h3>${h}</h3><p>${d}</p></article>`).join("")}</section>
<section class="w dev"><div>${tag("For developers")}<h2>The till has an API</h2><p>If you can read a receipt, you can read this. One address for each thing a shop does.</p><a class="b2" href="${at("developers")}">Read the examples</a></div><pre class="card code" tabindex="0" aria-label="Example response"><code>${code[2][3]}</code></pre></section>`,
  },
  {
    path: "app",
    title: "The app",
    html: `
<section class="w top"><h1 data-in>A till you can hold in one hand</h1><p class="lead">Ring something up. The phone and the day's book are connected.</p></section>
<section class="w till"><div class="phone"><div class="scr"><div class="wh"><span>New sale</span><span data-ptime>6:42 PM</span></div><p class="disp" data-disp>₹0</p><div class="keys" data-keys>${["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"].map((x) => `<button type="button" ${x === "⌫" ? `aria-label="Delete"` : ""}>${x}</button>`).join("")}</div><div class="quick" data-quick>${[["Tea", 20], ["Bun", 45], ["Eggs, 6", 54], ["Rice, 1 kg", 72]].map(([n, p]) => `<button type="button" data-p="${p}">${n}<span>₹${p}</span></button>`).join("")}</div><button class="b1" type="button" data-charge>Charge</button><p class="scrsay" role="status" data-ps></p></div></div>
  <div class="book card"><div class="wh"><h2>Today's book</h2><b data-total>₹0</b></div><ul data-book><li class="none">Nothing yet. Sell something.</li></ul><button class="b2" type="button" data-reset>Start a new day</button></div></section>
<section class="white"><div class="w list">${([["qr", "It speaks", "'Received, eighty-five rupees.' In nine languages, loud enough for a market."], ["day", "It closes itself", "At the hour you choose, the day is added up and sent to your phone."], ["staff", "It knows who sold what", "Give each person a four-digit code. Nobody sees the profit but you."], ["out", "It chases, politely", "Customers with a tab get a reminder on the first of the month, in your words."], ["tax", "It files", "GST sheets ready on the 10th, with the odd ones marked for you."], ["card", "It works offline", "If the signal goes, sales wait on the phone and go through later."]] as const).map(([i, h, d]) => `<article>${ic(i)}<h3>${h}</h3><p>${d}</p></article>`).join("")}</div></section>`,
  },
  {
    path: "pricing",
    title: "Pricing",
    html: `
<section class="w top"><h1 data-in>You pay when a card is used. That's it.</h1></section>
<section class="w fee"><div class="card ctrl"><label for="sales">Sales in a month</label><output for="sales" data-fs>₹5,00,000</output><input id="sales" type="range" min="20000" max="3000000" step="10000" value="500000" data-fsales><label for="share">Paid by card</label><output for="share" data-fc>20%</output><input id="share" type="range" min="0" max="100" value="20" data-fshare></div>
  <div class="orange"><p>Tillo costs you</p><p class="big" data-fee>₹900</p><p data-feep>a month, or 18 paise for every ₹100 sold</p><svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path data-fline/></svg></div></section>
<section class="w"><div class="scroll" tabindex="0" role="region" aria-label="Price list"><table class="card"><thead><tr><th scope="col">What</th><th scope="col">Costs</th><th scope="col">Good to know</th></tr></thead><tbody>${[["Opening an account", "₹0", "Takes one photo of your shop licence"], ["UPI received", "₹0", "No limit, no small print"], ["Cards received", "0.9%", "In your account the next morning"], ["Paying a supplier", "₹0", "First 50 a month, then ₹4 each"], ["A second till", "₹150 a month", "Same book, different drawer"], ["Leaving", "₹0", "We export everything and wave"]].map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table></div></section>
<section class="w faq"><h2>Straight answers</h2><div>${([["Is Tillo a bank?", "No. Tillo is a design concept and takes no money at all. A real product like this would work with a licensed bank, and would say which one right here."], ["When would card money arrive?", "The next working morning, before ten."], ["Can two people use one till?", "Yes. Each has a code, and the book remembers who was standing there."]]).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  },
  {
    path: "developers",
    title: "Developers",
    html: `
<section class="w top"><h1 data-in>Shop words, sent as JSON</h1><p class="lead">Payments, payouts and days. Three nouns cover most of what a shop does.</p></section>
<section class="w play"><div class="tabs" role="tablist" aria-label="Examples">${code.map(([t], i) => `<button type="button" role="tab" id="t${i}" aria-controls="c${i}" aria-selected="${!i}" ${i ? `tabindex="-1"` : ""}>${t}</button>`).join("")}</div>
${code.map(([, m, a, b], i) => `<div class="pane" role="tabpanel" id="c${i}" aria-labelledby="t${i}" ${i ? "hidden" : ""}><div class="card code"><p class="m">${m}<button class="b3" type="button" data-copy>Copy</button></p><pre tabindex="0" aria-label="Request"><code>${a}</code></pre></div><div class="card code res"><p class="m"><span data-status>Response</span><button class="b3" type="button" data-send>Send</button></p><pre tabindex="0" aria-label="Response"><code data-res>${b}</code></pre></div></div>`).join("")}<p class="small">Invented endpoints for a fictional product. Pressing Send plays back the answer on this page and contacts nobody.</p></section>
<section class="white"><div class="w rules"><h2>Three promises to whoever is on call</h2><ol>${[["Amounts are in paise", "Whole numbers only. Nobody should lose a rupee to a decimal point."], ["Sending twice is safe", "Use the same key and you get the same payment, not two."], ["Errors explain themselves", "Each one says what went wrong, and what the shopkeeper should be told."]].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></div></section>`,
  },
  {
    path: "open",
    title: "Open an account",
    html: `
<section class="w open"><div><h1 data-in>Three questions, then you're open</h1><ol class="prog" data-prog><li aria-current="step">Your shop</li><li>How you sell</li><li>You</li></ol></div>
  <form class="card" data-open novalidate><fieldset data-step="0"><legend>What do you sell?</legend><div class="opts">${["Groceries", "Tea and snacks", "Clothes", "Medicines", "Repairs", "Something else"].map((x, i) => `<label><input type="radio" name="kind" value="${x}" ${i ? "" : "checked"}><span>${x}</span></label>`).join("")}</div><label class="f">Name on the board<input name="shop" required maxlength="40"></label></fieldset>
  <fieldset data-step="1" hidden><legend>How do people pay you now?</legend><div class="opts">${["Cash", "UPI", "Card", "On a tab"].map((x, i) => `<label><input type="checkbox" name="pay" value="${x}" ${i < 2 ? "checked" : ""}><span>${x}</span></label>`).join("")}</div><label class="f">Tills<input type="number" name="tills" min="1" max="20" value="1" required></label></fieldset>
  <fieldset data-step="2" hidden><legend>Who should we call?</legend><label class="f">Your name<input name="name" required autocomplete="name"></label><label class="f">Email<input type="email" name="email" required autocomplete="email"></label></fieldset>
  <div class="done" data-done hidden tabindex="-1"><div class="board" data-board></div><p>That is what your till would say. This is a design concept, so no account was opened and nothing was sent.</p></div>
  <div class="nx"><button class="b2" type="button" data-back hidden>Back</button><button class="b1" type="submit" data-next>Next ${go}</button></div></form></section>`,
  },
];

const nav = [["app", "The app"], ["pricing", "Pricing"], ["developers", "Developers"]];
const logo = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M3 10h24v15H3z"/><path d="M8 10V4h14v6M3 17h24M15 14v6"/></svg>`;

export const tillo: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="ti" data-page="${path || "home"}"><script type="application/json" data-feedj>${JSON.stringify(feed)}</script><template data-icons>${Object.keys(icons).map((n) => `<span data-n="${n}">${ic(n)}</span>`).join("")}</template>
  <header class="ti-nav" data-nav><div class="w"><a class="lg" href="${at()}">${logo}Tillo</a><nav aria-label="Tillo">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="b1" href="${at("open")}">Open an account</a></div></header>
  ${html}
  <footer class="ti-foot"><div class="w"><div><a class="lg" href="${at()}">${logo}Tillo</a><p>Count your money in the time it takes to find the keys.</p></div><nav aria-label="Footer, Tillo">${[...nav, ["open", "Open an account"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p class="small">Concept design by Tevanza. Tillo is fictional. It is not a bank or a payment service, and every figure is an example.</p></div></footer>
</div>`,
};
