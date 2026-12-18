import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/commit-school/${page && `${page}/`}`;
const pic = (name: string, alt: string, w = 1600, h = 1067, extra = `loading="lazy"`) =>
  `<img src="/sites/commit-school/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;
const sticker = (name: string, cls: string) =>
  `<img class="cs-stk ${cls}" src="/sites/commit-school/${name}.webp" alt="" width="400" height="400" decoding="async" aria-hidden="true">`;

const commits = [
  {
    id: "start",
    tag: "Week 1",
    title: "git init — A page with your name on it",
    stack: "HTML · CSS · Git",
    ship: "Published on a real URL by Sunday night.",
    body: "You write semantic markup from scratch, push your first branch, break a layout on purpose and fix it before Tuesday.",
  },
  {
    id: "hello",
    tag: "Weeks 4–7",
    title: "feat: sync — A to-do list that remembers",
    stack: "JavaScript · Fetch · APIs",
    ship: "Offline-friendly client app with keyboard shortcuts.",
    body: "State, asynchronous calls, error banners and loading states — written without hiding behind a framework first.",
  },
  {
    id: "bug",
    tag: "Weeks 8–12",
    title: "fix: till — A shop with a working checkout",
    stack: "React · Postgres · Auth",
    ship: "Full-stack storefront with inventory & receipts.",
    body: "Your codebase gets bigger, tests start paying rent and a mentor reviews every pull request line by line.",
  },
  {
    id: "ship",
    tag: "Weeks 13–16",
    title: "v1.0 — Something nobody asked for",
    stack: "Your stack · Real users",
    ship: "Demo night in front of strangers and working engineers.",
    body: "You pitch an idea on Tuesday, scope it cleanly on Thursday and ship a working v1 you can explain under pressure.",
  },
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="cs-hero cs-w">
  <div class="cs-copy">
    <p class="cs-badge"><span></span>16-week evening coding school</p>
    <h1 data-in>Learn it by <em>shipping</em> it.</h1>
    <p class="cs-lead">Nights and weekends. You build four real apps, break them in public, fix them with a mentor and show them to strangers.</p>
    <div class="cs-acts">
      <a class="cs-btn" href="${at("apply")}">Apply for a place</a>
      <a class="cs-btn cs-quiet" href="${at("syllabus")}">Read the syllabus</a>
    </div>
    <ul class="cs-facts">
      <li>24 students per cohort</li>
      <li>1 mentor per 6 learners</li>
      <li>Tue · Thu evenings + Sat build day</li>
    </ul>
  </div>
  <div class="cs-stage">
    ${sticker("branch", "s1")}
    ${sticker("loop", "s2")}
    ${sticker("orbit", "s3")}
    <div class="cs-board">
      <div class="cs-bhead">
        <span>main · 16 weeks</span>
        <span class="cs-pill">Click a commit</span>
      </div>
      <div class="cs-tree" role="tablist" aria-label="Course milestones">
        ${commits
          .map(
            (c, i) =>
              `<button type="button" role="tab" data-commit="${c.id}" aria-selected="${!i}"><i></i><span><b>${c.tag}</b>${c.title}</span></button>`,
          )
          .join("")}
      </div>
      <div class="cs-detail" aria-live="polite">
        <p class="cs-mono" data-cstack>${commits[0].stack}</p>
        <p data-cbody>${commits[0].body}</p>
        <p class="cs-ship" data-cship>${commits[0].ship}</p>
      </div>
    </div>
  </div>
</section>

<section class="cs-band">
  <div class="cs-w cs-cards4">
    <article class="cs-card cs-pink">
      ${sticker("stack", "sm")}
      <h3>Four shipped apps</h3>
      <p>Zero tutorial clones. Every project lives at a real URL with tests and a changelog.</p>
    </article>
    <article class="cs-card cs-yellow">
      ${sticker("splash", "sm")}
      <h3>Real code reviews</h3>
      <p>A working engineer reads your pull requests every week and asks why you chose that name.</p>
    </article>
    <article class="cs-card cs-green">
      ${sticker("wave", "sm")}
      <h3>Built for day jobs</h3>
      <p>Live sessions from 7 to 9 PM twice a week, plus a focused Saturday studio session.</p>
    </article>
    <article class="cs-card cs-blue">
      ${sticker("orbit", "sm")}
      <h3>Four bursary seats</h3>
      <p>Funded in full every cohort by short essay — same mentors, same cohort, zero cost.</p>
    </article>
  </div>
</section>

<section class="cs-w cs-gallery">
  <header>
    <p class="cs-mono">Inside a cohort</p>
    <h2>Stuck is part of the curriculum.</h2>
  </header>
  <div class="cs-photos">
    <figure class="cs-card">
      ${pic("screen", "Close-up of clean JavaScript code open in a desktop editor", 1600, 1067)}
      <figcaption><b>Pair debugging</b> — Mentors ask what you tried first, then walk the stack trace together.</figcaption>
    </figure>
    <figure class="cs-card">
      ${pic("book", "Laptop running code beside a design playbook on a wooden table", 1600, 1067)}
      <figcaption><b>Design meets engineering</b> — Clean typography, accessible forms and keyboard states from week one.</figcaption>
    </figure>
    <figure class="cs-card">
      ${pic("pine", "Laptop, black coffee and handwritten sticky notes on a pine desk", 1600, 1067)}
      <figcaption><b>Evening rhythm</b> — Two focused hours after work beats ten hours of passive video.</figcaption>
    </figure>
  </div>
</section>

<section class="cs-cta">
  <div class="cs-w cs-ctain">
    <div>
      <p class="cs-mono">Next cohort starts next month</p>
      <h2>Week one starts with hello.</h2>
      <p>The application takes ten minutes. No algorithm trivia, no entrance exam.</p>
    </div>
    <a class="cs-btn" href="${at("apply")}">Start my application</a>
  </div>
</section>`,
  },
  {
    path: "syllabus",
    title: "Syllabus",
    html: `
<section class="cs-w cs-top">
  <p class="cs-mono">16 weeks · 4 builds</p>
  <h1 data-in>Sixteen weeks, four real apps.</h1>
  <p class="cs-lead">Filter by phase to see the tools, weekly deliverables and what you leave with at each checkpoint.</p>
</section>

<section class="cs-w cs-syl" data-syl>
  <div class="cs-tabs" role="tablist" aria-label="Curriculum phase">
    <button type="button" role="tab" data-phase="all" aria-selected="true">All 16 weeks</button>
    ${commits
      .map((c) => `<button type="button" role="tab" data-phase="${c.id}" aria-selected="false">${c.tag}</button>`)
      .join("")}
  </div>
  <div class="cs-phaselist">
    ${commits
      .map(
        (c, i) => `<article class="cs-card" data-pitem="${c.id}">
          <div class="cs-phead">
            <span class="cs-mono">${c.tag}</span>
            <span class="cs-tagpill">${c.stack}</span>
          </div>
          <h2>0${i + 1}. ${c.title}</h2>
          <p>${c.body}</p>
          <p class="cs-ship">Deliverable: ${c.ship}</p>
        </article>`,
      )
      .join("")}
  </div>
</section>

<section class="cs-w cs-pair">
  <figure class="cs-card">${pic("desk", "Overhead desk with notebook, pencil, glasses and laptop", 1600, 1067)}</figure>
  <div class="cs-card cs-notes">
    <p class="cs-mono">Weekly timetable</p>
    <h2>Three touches a week.</h2>
    <dl>
      <div><dt>Tuesday · 7 to 9 PM</dt><dd>Live build &amp; architecture walkthrough (online)</dd></div>
      <div><dt>Thursday · 7 to 9 PM</dt><dd>Pair programming &amp; PR reviews (online)</dd></div>
      <div><dt>Saturday · 10 AM to 4 PM</dt><dd>Campus build day &amp; live demos</dd></div>
    </dl>
    <a class="cs-btn" href="${at("campus")}">See how mentoring works</a>
  </div>
</section>`,
  },
  {
    path: "campus",
    title: "Campus & Mentors",
    html: `
<section class="cs-w cs-top">
  <p class="cs-mono">Online + Saturday studio</p>
  <h1 data-in>Six learners to every mentor.</h1>
  <p class="cs-lead">Mentors answer within the hour on class nights and sit at the same long table on Saturday build days.</p>
</section>

<section class="cs-w cs-campus">
  <div class="cs-card cs-debug" data-debug>
    <p class="cs-mono">Our 15-minute rule</p>
    <h2>Before you ping a mentor, check off three things.</h2>
    <ul class="cs-checks">
      <li><label><input type="checkbox"><span>Read the actual error message from top to bottom</span></label></li>
      <li><label><input type="checkbox"><span>Checked the network tab or console output for the failing line</span></label></li>
      <li><label><input type="checkbox"><span>Written down what you expected to happen vs what happened</span></label></li>
    </ul>
    <p class="cs-ship" data-debugmsg role="status">Tick all three to unlock your crispest bug report.</p>
  </div>
  <figure class="cs-card">
    ${pic("book", "Coding desk by a sunny window", 1600, 1067)}
    <figcaption>Every pull request gets written feedback within 24 hours — naming, edge cases and accessibility included.</figcaption>
  </figure>
</section>

<section class="cs-w cs-stickers">
  <div class="cs-card cs-srow">
    ${sticker("branch", "lg")}
    <div><h3>Git from day one</h3><p>Branches, rebase, clean commit messages and resolving real merge conflicts together.</p></div>
  </div>
  <div class="cs-card cs-srow">
    ${sticker("loop", "lg")}
    <div><h3>Recorded sessions</h3><p>Missed a Tuesday for family or work? Full recordings and timestamped notes drop the same night.</p></div>
  </div>
</section>`,
  },
  {
    path: "fees",
    title: "Fees & Bursaries",
    html: `
<section class="cs-w cs-top">
  <p class="cs-mono">Fees &amp; bursaries</p>
  <h1 data-in>Pay how it suits you.</h1>
  <p class="cs-lead">One tuition price, zero hidden exam fees, and a full week-one refund if it is not for you.</p>
</section>

<section class="cs-w cs-plans" data-plans>
  <article class="cs-card" data-plan="upfront">
    <p class="cs-mono">Upfront</p>
    <p class="cs-price">₹68,000</p>
    <p class="cs-sub">Save ₹8,000 compared to monthly</p>
    <ul>
      <li>Full 16-week programme</li>
      <li>Laptop loan available if needed</li>
      <li>100% refund through end of week one</li>
    </ul>
    <a class="cs-btn" href="${at("apply")}?plan=upfront">Choose Upfront</a>
  </article>
  <article class="cs-card cs-pop" data-plan="monthly">
    <p class="cs-mono">Monthly</p>
    <p class="cs-price">₹19,000</p>
    <p class="cs-sub">per month for 4 months · 0% interest</p>
    <ul>
      <li>Full 16-week programme</li>
      <li>Stop before any month with zero penalty</li>
      <li>All campus days &amp; code reviews included</li>
    </ul>
    <a class="cs-btn" href="${at("apply")}?plan=monthly">Choose Monthly</a>
  </article>
  <article class="cs-card" data-plan="bursary">
    <p class="cs-mono">Bursary</p>
    <p class="cs-price">₹0</p>
    <p class="cs-sub">4 funded seats every cohort</p>
    <ul>
      <li>Selected by a 300-word written note</li>
      <li>Identical class, mentors and laptop loan</li>
      <li>Confirmed a full week before start</li>
    </ul>
    <a class="cs-btn cs-quiet" href="${at("apply")}?plan=bursary">Apply for bursary</a>
  </article>
</section>`,
  },
  {
    path: "apply",
    title: "Apply",
    html: `
<section class="cs-w cs-apply">
  <div>
    <p class="cs-mono">Cohort application</p>
    <h1 data-in>Ten minutes. No test.</h1>
    <p class="cs-lead">Tell us where you are starting from and whether you will join online or on campus. We reply within two days.</p>
    <figure class="cs-card cs-aphoto">
      ${pic("pine", "Notebook and laptop setup for evening classes", 1600, 1067)}
    </figure>
  </div>
  <form class="cs-card cs-form" data-apply>
    <label>Full name<input name="name" required autocomplete="name" placeholder="Aarav Mehta"></label>
    <label>Email address<input name="email" type="email" required autocomplete="email" placeholder="aarav@example.com"></label>
    <fieldset>
      <legend>I have coded before</legend>
      <div class="cs-opts">
        ${["Never", "A little", "Plenty"]
          .map((x, i) => `<label><input type="radio" name="exp" value="${x}"${i === 1 ? " checked" : ""}><span>${x}</span></label>`)
          .join("")}
      </div>
    </fieldset>
    <fieldset>
      <legend>I would join</legend>
      <div class="cs-opts">
        ${["Online", "On campus", "Both"]
          .map((x, i) => `<label><input type="radio" name="mode" value="${x}"${i === 2 ? " checked" : ""}><span>${x}</span></label>`)
          .join("")}
      </div>
    </fieldset>
    <label>What do you want to build first?<textarea name="goal" rows="3" placeholder="A neighbourhood tool, a small store, or something weird..."></textarea></label>
    <button class="cs-btn" type="submit">Send application</button>
    <p class="cs-ship" data-applymsg role="status" hidden></p>
  </form>
</section>`,
  },
];

const nav = [
  ["syllabus", "Syllabus"],
  ["campus", "Campus"],
  ["fees", "Fees"],
];

const logo = `<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="9" cy="7" r="3"/><circle cx="9" cy="21" r="3"/><circle cx="20" cy="14" r="3"/><path d="M9 10v8M9 14h8"/></svg>`;

export const commitSchool: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="cs" data-page="${path || "home"}">
  <script type="application/json" data-commits>${JSON.stringify(commits)}</script>
  <header class="cs-nav">
    <div class="cs-w cs-navin">
      <a class="cs-brand" href="${at()}">${logo}<span>Commit School</span></a>
      <nav aria-label="Commit School">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      <a class="cs-btn cs-navcta" href="${at("apply")}">Apply</a>
    </div>
  </header>
  ${html}
  <footer class="cs-foot">
    <div class="cs-w">
      <div>
        <a class="cs-brand" href="${at()}">${logo}<span>Commit School</span></a>
        <p class="cs-sub">Evening classes, online and on campus.</p>
      </div>
      <nav aria-label="Footer, Commit School">${[...nav, ["apply", "Apply"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      <p class="cs-fine">Concept design by Tevanza. Commit School is a fictional coding school and all cohorts, dates and fees are examples.</p>
    </div>
  </footer>
</div>`,
};
