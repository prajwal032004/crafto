import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/palisade-security/${page && `${page}/`}`;
const stamp = (t: string, tag = "h2") => `<${tag} class="stamp">${t}</${tag}>`;
/** A barcode with made-up, repeatable bars. */
const bars = (n: number) => `<svg class="bars" viewBox="0 0 ${n * 3} 40" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<rect x="${i * 3}" width="${[1, 2, 1, 2.4, 1.4][(i * 7 + (i % 3)) % 5]}" height="40"/>`).join("")}</svg>`;

const doors: [string, string, string, [string, string][]][] = [
  ["email", "Email", "The way in is usually a polite message with an invoice attached.", [["Forwarding rules nobody set", "The quiet trick. Someone copies your inbox to theirs and waits."], ["Sender checks", "We look at who it is really from, not who it says it is from."], ["Invoice changes", "If a supplier's bank details change, you get a phone call before you pay."]]],
  ["logins", "Logins", "Most break-ins are not break-ins. Somebody had the password.", [["Two places at once", "A login from Pune at 9:00 and Lisbon at 9:04 gets stopped at 9:04."], ["Leavers", "When someone leaves, their access leaves the same day."], ["Tired passwords", "We check yours against known leaks every night. We never see the password itself."]]],
  ["laptops", "Laptops", "Eleven are in the office. The twelfth is in a taxi.", [["Lost devices", "Locked within five minutes of your call, wiped if you say so."], ["Strange programs", "Anything that starts renaming files in bulk is stopped first and questioned second."], ["Updates", "Done on Wednesdays, while you are at lunch."]]],
  ["backups", "Backups", "A backup you have never opened is a rumour.", [["One copy out of reach", "Kept where nobody with your password can delete it."], ["A fire drill", "We restore a random folder every month and time it."], ["An honest number", "You will know how many hours of work you could lose. Today, and in writing."]]],
  ["website", "Website", "It is open all night. So are we.", [["Changes you did not make", "Every page is compared with yesterday's."], ["The contact form", "It is a door as well. We knock on it weekly."], ["Certificates", "Renewed thirty days early, so nobody sees the red warning."]]],
];

/** One invented night. Minutes are counted from 10 PM. */
const night: [number, string, string, "ok" | "look" | "stop"][] = [
  [0, "Shift starts", "Two analysts sign in. Yesterday's notes are read aloud.", "ok"],
  [47, "Backup finished", "312 GB copied. A random folder is restored to check it. It opens.", "ok"],
  [96, "Wrong password, four times", "Somebody in accounts. Same laptop as always, same chair. Left alone.", "ok"],
  [171, "Laptop offline", "Expected. It belongs to the person who takes the late train.", "ok"],
  [254, "Login from a new country", "Right password, wrong continent. The account was used in Pune at 7 PM.", "look"],
  [255, "Account locked", "One minute after it was seen. All sessions closed.", "stop"],
  [257, "Forwarding rule found and removed", "It had been created ninety seconds earlier. No mail left.", "stop"],
  [271, "Everyone else checked", "Forty-one other accounts. All quiet.", "look"],
  [340, "Report written", "Nine sentences. No abbreviations.", "ok"],
  [462, "Morning", "Your phone did not ring. The report is in your inbox under the weather.", "ok"],
];

const checks: [string, string, string][] = [
  ["Would a lost laptop be locked today?", "A lost laptop", "Turn on remote lock. It is already in Windows and macOS, and costs nothing."],
  ["Does email ask for a second step to sign in?", "One password between them and your inbox", "Switch on two-step sign-in, starting with whoever pays the bills."],
  ["Have you opened a backup in the last three months?", "A backup nobody has tried", "Restore one folder this week. Time it."],
  ["Do people who left still have an account?", "Old accounts", "Export your user list. Read the names out loud."],
  ["Does a new bank detail get checked by phone?", "Invoice fraud", "Make it a rule: a changed account number always means a phone call."],
];

const plans: [string, number, string, string[]][] = [
  ["Porch light", 9500, "Up to 15 people", ["Email and logins", "Weekday report", "A call if it matters"]],
  ["Night watch", 24000, "Up to 60 people", ["All five doors", "Two analysts, all night", "Morning report", "A monthly fire drill"]],
  ["Full perimeter", 58000, "Up to 200 people", ["Everything in Night watch", "Your own named analyst", "Auditor-ready records", "We visit, with biscuits"]],
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="hero"><img src="/sites/palisade-security/sky.webp" alt="" width="1920" height="1280" fetchpriority="high" decoding="async"><i class="plane" data-plane aria-hidden="true"></i><div class="in"><div class="say"><h1><em data-in>Quiet nights</em><span data-in>are the product</span></h1><p>We watch your systems from dusk until your first coffee. If something moves, we deal with it and tell you in the morning, in plain words.</p></div>
  <div class="pass" data-pass><div class="ph"><span>Night shift pass</span><span data-today></span></div><div class="route"><b>22:00</b><svg viewBox="0 0 120 20" aria-hidden="true"><path d="M2 10h116"/><circle cx="2" cy="10" r="2"/><circle class="go" cx="60" cy="10" r="4"/><circle cx="118" cy="10" r="2"/></svg><b>06:00</b></div><p class="big">On watch before you finish dinner</p><dl><div><dt>Desk</dt><dd>2 analysts</dd></div><div><dt>Doors</dt><dd>5</dd></div><div><dt>Phone calls</dt><dd>Only real ones</dd></div></dl><div class="two"><a class="gpill" href="${at("night")}">See one night</a><a class="gpill" href="${at("check")}">Check my exposure</a></div>${bars(64)}</div></div></section>
<section class="in sec">${stamp("02:14")}<p class="pre">What happens when somebody tries the handle.</p>
  <ol class="flight" data-flight><li><span class="n">01</span><h3>Seen</h3><p>A login from a country you have never worked in.</p><b>02:14</b></li><li><span class="n">02</span><h3>Checked</h3><p>A person looks at it. Not a rule, a person.</p><b>02:14</b></li><li><span class="n">03</span><h3>Locked</h3><p>The account is closed and every session ends.</p><b>02:15</b></li><li><span class="n">04</span><h3>Told</h3><p>You read about it over breakfast, in nine sentences.</p><b>08:00</b></li></ol></section>
<section class="in sec">${stamp("Five doors")}<ul class="rows">${doors.map(([id, n, t]) => `<li><a href="${at("coverage")}#${id}"><h3>${n}</h3><p>${t}</p><span aria-hidden="true">&#8594;</span></a></li>`).join("")}</ul></section>
<section class="in sec"><a class="bloom" href="${at("night")}"><div><h2>A whole night,<br>in forty seconds</h2><p>An example night at an invented company. Ten events, one of them real.</p></div><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="39"/><path d="M33 26l22 14-22 14z"/></svg></a></section>`,
  },
  {
    path: "coverage",
    title: "Coverage",
    html: `
<section class="in head"><h1><em data-in>Five doors</em><span data-in>people forget to lock</span></h1></section>
${doors.map(([id, n, t, list]) => `<section class="in door" id="${id}">${stamp(n)}<div class="dl"><p class="pre">${t}</p><dl>${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>`).join("")}
<section class="in sec end"><h2>Not sure which one is open?</h2><a class="btn" href="${at("check")}">Answer five questions</a></section>`,
  },
  {
    path: "night",
    title: "One night",
    html: `
<section class="in head"><h1><em data-in>One night</em><span data-in>from ten until six</span></h1><p class="pre">An example, at an invented company of forty-two people. Press play, or drag.</p></section>
<section class="in" data-night><div class="clock"><time data-clock>22:00</time><div class="count"><span><b data-seen>0</b> looked at</span><span><b data-acted>0</b> acted on</span><span><b>0</b> calls to you</span></div></div>
  <div class="scope"><svg data-scope viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path class="all" data-wave/><path class="run" data-run/></svg><i data-head></i></div>
  <div class="ctl"><button class="btn" type="button" data-play>Play the night</button><input type="range" min="0" max="480" value="0" data-time aria-label="Time of night"><ol aria-hidden="true">${["22:00", "00:00", "02:00", "04:00", "06:00"].map((t) => `<li>${t}</li>`).join("")}</ol></div>
  <ol class="log" data-log>${night.map(([m, t, d, k]) => `<li data-at="${m}" data-kind="${k}"><time>${String(Math.floor(22 + m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}</time><h2>${t}</h2><p>${d}</p></li>`).join("")}</ol></section>
<section class="in sec end"><h2>The report took longer to write than to read.</h2><a class="btn" href="${at("plans")}">See the plans</a></section>`,
  },
  {
    path: "check",
    title: "Check my exposure",
    html: `
<section class="in head"><h1><em data-in>Five questions</em><span data-in>no email needed</span></h1></section>
<section class="in checker" data-check><ol>${checks.map(([q], i) => `<li><fieldset><legend>${q}</legend><div>${["Yes", "No", "Not sure"].map((a) => `<label><input type="radio" name="q${i}" value="${a}"><span>${a}</span></label>`).join("")}</div></fieldset></li>`).join("")}</ol>
  <aside class="verdict" aria-live="polite"><svg viewBox="0 0 220 220" aria-hidden="true">${checks.map((_, i) => `<path data-seg="${i}" d="M110 20a90 90 0 0 1 80.500 49.700" transform="rotate(${i * 72} 110 110)"/>`).join("")}</svg><h2 data-vt>Nothing answered yet</h2><p data-vp>Each answer closes or opens one part of the ring. Nothing is stored or sent.</p><ul data-vl></ul></aside></section>
<script type="application/json" data-checks>${JSON.stringify(checks)}</script>`,
  },
  {
    path: "plans",
    title: "Plans",
    html: `
<section class="in head"><h1><em data-in>Priced by people,</em><span data-in>not by fear</span></h1><div class="size"><label for="ppl">People at your company</label><output for="ppl" data-ppl>24</output><input id="ppl" type="range" min="2" max="200" value="24" data-people></div></section>
<section class="in"><ul class="plans">${plans.map(([n, p, s, l], i) => `<li data-plan="${[15, 60, 200][i]}"><h2>${n}</h2><p>${s}</p><p class="pr">₹${p.toLocaleString("en-IN")}</p><p>a month, plus GST</p><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul><a class="btn" href="${at("talk")}?plan=${encodeURIComponent(n)}">Choose ${n}</a></li>`).join("")}</ul></section>
<section class="in sec">${stamp("Small print")}<div class="faq">${([["Can we leave?", "Yes, at the end of any month. You keep every report and every record."], ["Do you read our email?", "No. We see who, when and from where. Opening a message needs your written yes, each time."], ["What if something gets through?", "We stay on until it is over, at no extra charge, and then we write down what we missed."], ["Who is awake?", "Two named people. You will meet them before you sign."]]).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  },
  {
    path: "talk",
    title: "Talk to the desk",
    html: `
<section class="in talk"><div><h1><em data-in>Talk</em><span data-in>to the night desk</span></h1><p class="pre">You will reach a person who can read a log file. They will ask three questions, and none of them is about budget.</p></div>
  <form data-talk class="pass"><div class="ph"><span>Boarding details</span><span data-today></span></div><label>Name<input name="name" required autocomplete="name"></label><label>Work email<input type="email" name="email" required autocomplete="email"></label><div class="half"><label>People<input type="number" name="people" min="1" max="5000" value="24" required></label><label>Plan<select name="plan"><option>Not sure yet</option>${plans.map(([n]) => `<option>${n}</option>`).join("")}</select></label></div><label>What keeps you up?<textarea name="note" rows="3"></textarea></label><button class="violet" type="submit">Ask for a call</button><p role="status"></p>${bars(64)}</form></section>`,
  },
];

const nav = [["coverage", "Coverage"], ["night", "One night"], ["check", "Check"], ["plans", "Plans"]];
const logo = `<svg viewBox="0 0 34 28" aria-hidden="true"><path d="M3 27V8l4-6 4 6v19M13 27V8l4-6 4 6v19M23 27V8l4-6 4 6v19"/></svg>`;

export const palisadeSecurity: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="pa" data-page="${path || "home"}">
  <header class="pa-nav"><a class="lg" href="${at()}">${logo}Palisade</a><nav aria-label="Palisade">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><a class="btn sm" href="${at("talk")}">Talk to us</a></header>
  ${html}
  <footer class="pa-foot"><div class="in"><p class="mid"><span data-midnight>It is midnight somewhere</span><svg data-earth viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20h1000"/></svg></p><nav aria-label="Footer, Palisade">${[...nav, ["talk", "Talk"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav><p>Concept design by Tevanza. Palisade is a fictional company and every event here is invented. Sky photograph is public domain.</p></div></footer>
</div>`,
};
