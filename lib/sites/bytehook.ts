import type { Site, SitePage } from "./types";

const at = (page = "") => `/templates/bytehook/${page && `${page}/`}`;
const pic = (name: string, alt: string, w = 1600, h = 1000, extra = `loading="lazy"`) =>
  `<img src="/sites/bytehook/${name}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async" ${extra}>`;

const snippets: Record<string, { label: string; lang: string; code: string }> = {
  node: {
    label: "Node.js",
    lang: "npm i bytehook",
    code: `import { Bytehook } from "bytehook";

const bh = new Bytehook(process.env.BYTEHOOK_KEY);

await bh.send("order.paid", {
  order_id: "ord_94K2",
  amount: 184200,
  currency: "INR",
});`,
  },
  python: {
    label: "Python",
    lang: "pip install bytehook",
    code: `from bytehook import Bytehook

bh = Bytehook(os.environ["BYTEHOOK_KEY"])

bh.send("order.paid", {
    "order_id": "ord_94K2",
    "amount": 184200,
    "currency": "INR",
})`,
  },
  go: {
    label: "Go",
    lang: "go get go.bytehook.dev/sdk",
    code: `client := bytehook.New(os.Getenv("BYTEHOOK_KEY"))

err := client.Send(ctx, "order.paid", map[string]any{
    "order_id": "ord_94K2",
    "amount":   184200,
    "currency": "INR",
})`,
  },
  curl: {
    label: "cURL",
    lang: "Plain HTTP",
    code: `curl -X POST https://api.bytehook.example/v1/events \\
  -H "Authorization: Bearer bh_live_91f2" \\
  -H "Idempotency-Key: ord_94K2" \\
  -d '{"event":"order.paid","amount":184200}'`,
  },
};

const events = [
  {
    id: "evt_71c9",
    topic: "order.paid",
    endpoint: "mailer.example/hooks/orders",
    status: 503,
    latency: "412 ms",
    attempts: "2 / 6 (retrying in 25s)",
    payload: `{\n  "id": "evt_71c9",\n  "event": "order.paid",\n  "attempt": 2,\n  "data": { "order_id": "ord_94K2", "total": 184200 }\n}`,
  },
  {
    id: "evt_71c8",
    topic: "invoice.settled",
    endpoint: "ledger.example/webhooks",
    status: 200,
    latency: "38 ms",
    attempts: "1 / 6",
    payload: `{\n  "id": "evt_71c8",\n  "event": "invoice.settled",\n  "attempt": 1,\n  "data": { "invoice": "inv_204", "paid": true }\n}`,
  },
  {
    id: "evt_71c7",
    topic: "refund.created",
    endpoint: "shop.example/api/bytehook",
    status: 200,
    latency: "54 ms",
    attempts: "1 / 6",
    payload: `{\n  "id": "evt_71c7",\n  "event": "refund.created",\n  "attempt": 1,\n  "data": { "refund_id": "ref_88a1", "amount": 4900 }\n}`,
  },
  {
    id: "evt_71c6",
    topic: "user.exported",
    endpoint: "crm.example/ingest",
    status: 429,
    latency: "198 ms",
    attempts: "4 / 6 (backed off 4m)",
    payload: `{\n  "id": "evt_71c6",\n  "event": "user.exported",\n  "attempt": 4,\n  "data": { "account": "acc_310", "rows": 1420 }\n}`,
  },
];

const pages: SitePage[] = [
  {
    path: "",
    title: "Home",
    html: `
<section class="bh-hero bh-w">
  <div class="bh-copy">
    <p class="bh-kick"><span aria-hidden="true"></span>Webhook delivery for developers</p>
    <h1 data-in>Send it once.<br>It <em>arrives.</em></h1>
    <p class="bh-lead">Retries, HMAC signatures, 30-day logs and one-click replay for every event you emit. One API call, no queue to babysit at 3 AM.</p>
    <div class="bh-acts">
      <a class="bh-btn" href="${at("start")}">Create an API key</a>
      <a class="bh-btn bh-quiet" href="${at("docs")}">Read quickstart</a>
    </div>
    <ul class="bh-meta">
      <li>5,000 events free / mo</li>
      <li>18 ms median dispatch</li>
      <li>Zero external brokers</li>
    </ul>
  </div>
  <div class="bh-term" data-sim>
    <div class="bh-tbar">
      <i></i><i></i><i></i>
      <span>bytehook-cli — live dispatch</span>
      <button type="button" data-fire>Send test event</button>
    </div>
    <div class="bh-tout" data-out aria-live="polite">
      <p><span class="m">$</span> bytehook send order.paid --endpoints 3</p>
      <p><span class="g">queued</span>  evt_71c9  3 endpoints signed (HMAC-SHA256)</p>
      <p><span class="g">200</span>     42 ms    shop.example/hooks</p>
      <p><span class="g">200</span>     61 ms    ledger.example/events</p>
      <p><span class="r">503</span>     --       mailer.example/hooks (retry in 5s)</p>
      <p><span class="a">retry</span>   attempt 2 → mailer.example/hooks</p>
      <p><span class="g">200</span>     88 ms    mailer.example/hooks (3 / 3 delivered)</p>
    </div>
    <div class="bh-pulse" aria-hidden="true">
      <svg viewBox="0 0 600 68" preserveAspectRatio="none">
        <path d="M0 52h110l18-32 24 44 18-36 14 24h160l14-22 18 32 16-24 12 14h196"/>
      </svg>
    </div>
  </div>
</section>

<section class="bh-stats">
  <div class="bh-w">
    ${[
      ["99.99%", "delivery within backoff window"],
      ["30 days", "full request & response retention"],
      ["HMAC", "timestamped SHA-256 on every call"],
      ["1 click", "replay any event, hour or outage"],
    ]
      .map(([n, t]) => `<p><b>${n}</b><span>${t}</span></p>`)
      .join("")}
  </div>
</section>

<section class="bh-w bh-feats">
  <header>
    <p class="bh-tag">The parts you'd rather not write</p>
    <h2>Built by developers who got paged too often.</h2>
  </header>
  <div class="bh-grid3">
    <article class="bh-card">
      <span class="bh-idx">01</span>
      <h3>Retries with patience</h3>
      <p>Exponential backoff with jitter for up to 72 hours. Slow endpoints get breathing room instead of a retry storm.</p>
      <p class="bh-sub">Configurable per endpoint</p>
    </article>
    <article class="bh-card">
      <span class="bh-idx">02</span>
      <h3>Signed by default</h3>
      <p>Every payload carries a timestamped <code>X-Bytehook-Signature</code> header so receivers reject tampering and replays.</p>
      <p class="bh-sub">Dual-key rotation, zero downtime</p>
    </article>
    <article class="bh-card">
      <span class="bh-idx">03</span>
      <h3>Replay anything</h3>
      <p>Pick one failed event, a broken hour or an entire Tuesday deploy. Bytehook re-drives the exact payloads in order.</p>
      <p class="bh-sub">Interactive log inspector included</p>
    </article>
  </div>
</section>

<section class="bh-alt">
  <div class="bh-w bh-split">
    <figure class="bh-shot">
      ${pic("keys", "Backlit mechanical keyboard on a dark developer desk", 1600, 1000, `fetchpriority="high"`)}
      <figcaption>Zero-config local tunnel and signature verification from your terminal.</figcaption>
    </figure>
    <div class="bh-codebox">
      <p class="bh-tag">Four lines, honestly</p>
      <h2>Drop it in before lunch.</h2>
      <div class="bh-tabs" role="tablist" aria-label="SDK language">
        ${Object.entries(snippets)
          .map(
            ([k, s], i) =>
              `<button type="button" role="tab" data-lang="${k}" aria-selected="${!i}">${s.label}</button>`,
          )
          .join("")}
      </div>
      <div class="bh-pre">
        <div class="bh-prehead"><span data-install>${snippets.node.lang}</span><button type="button" data-copy>Copy</button></div>
        <pre tabindex="0"><code data-code>${snippets.node.code}</code></pre>
      </div>
      <p><a class="bh-link" href="${at("logs")}">Inspect live delivery logs →</a></p>
    </div>
  </div>
</section>

<section class="bh-w bh-quote">
  <blockquote>“Every team writes a webhook queue once. Every team regrets it around their second customer outage.”</blockquote>
  <a class="bh-btn" href="${at("start")}">Get your first 200 OK</a>
</section>`,
  },
  {
    path: "docs",
    title: "Quickstart",
    html: `
<section class="bh-w bh-top">
  <p class="bh-tag">Quickstart</p>
  <h1 data-in>Four steps from install to verified delivery.</h1>
  <p class="bh-lead">Bytehook speaks standard HTTP and signs every request with your endpoint secret. No proprietary daemon required.</p>
</section>

<section class="bh-w bh-steps">
  ${[
    ["01", "Install an SDK", "Pick Node, Python, Go or plain HTTP. Every SDK is zero-dependency and typed."],
    ["02", "Register an endpoint", "Give Bytehook a destination URL and subscribe it to the event topics you emit."],
    ["03", "Emit an event", "Send a topic name, a JSON body and an optional idempotency key. Bytehook takes it from there."],
    ["04", "Verify the signature", "Check the timestamp and HMAC digest in 3 lines before trusting the payload."],
  ]
    .map(
      ([n, h, p]) =>
        `<article class="bh-card"><span>${n}</span><h3>${h}</h3><p>${p}</p></article>`,
    )
    .join("")}
</section>

<section class="bh-alt">
  <div class="bh-w bh-verify">
    <div>
      <p class="bh-tag">Interactive verifier</p>
      <h2>Test signature generation locally.</h2>
      <p>Edit the payload below to compute a live SHA-256 HMAC header using Web Crypto right in your browser.</p>
      <form data-verify class="bh-vform">
        <label>Signing secret<input name="secret" value="whsec_9a4f2c8d1e7b" maxlength="64"></label>
        <label>Event payload<textarea name="body" rows="4">{"event":"order.paid","order_id":"ord_94K2","amount":184200}</textarea></label>
      </form>
    </div>
    <div class="bh-pre">
      <div class="bh-prehead"><span>Computed headers</span><button type="button" data-copy-sig>Copy header</button></div>
      <pre tabindex="0"><code data-sigout>X-Bytehook-Timestamp: 1797507329
X-Bytehook-Signature: v1=computing...</code></pre>
    </div>
  </div>
</section>`,
  },
  {
    path: "logs",
    title: "Logs & Replay",
    html: `
<section class="bh-w bh-top">
  <p class="bh-tag">Delivery inspector</p>
  <h1 data-in>See every attempt, header and retry.</h1>
  <p class="bh-lead">Click any event below to inspect its payload or trigger a simulated replay on a failed delivery.</p>
</section>

<section class="bh-w bh-logs" data-logs>
  <div class="bh-filters" role="group" aria-label="Filter by status">
    <button type="button" data-filter="all" aria-pressed="true">All events</button>
    <button type="button" data-filter="200" aria-pressed="false">200 OK</button>
    <button type="button" data-filter="retry" aria-pressed="false">Retrying / Failed</button>
  </div>
  <div class="bh-loggrid">
    <ul class="bh-loglist" data-loglist>
      ${events
        .map(
          (e, i) => `<li>
            <button type="button" data-ev="${e.id}" aria-current="${!i}">
              <span class="bh-code-pill ${e.status === 200 ? "ok" : e.status === 503 ? "err" : "warn"}" data-st>${e.status}</span>
              <b>${e.topic}</b>
              <small>${e.endpoint}</small>
              <em data-att>${e.attempts}</em>
            </button>
          </li>`,
        )
        .join("")}
    </ul>
    <div class="bh-card bh-detail" aria-live="polite">
      <div class="bh-dhead">
        <div>
          <p class="bh-tag" data-did>${events[0].id}</p>
          <h2 data-dtopic>${events[0].topic}</h2>
          <p class="bh-sub" data-dend>${events[0].endpoint} · ${events[0].latency}</p>
        </div>
        <button type="button" class="bh-btn" data-replay>Replay event</button>
      </div>
      <div class="bh-pre">
        <div class="bh-prehead"><span data-dstat>Status ${events[0].status} — ${events[0].attempts}</span></div>
        <pre tabindex="0"><code data-dpay>${events[0].payload}</code></pre>
      </div>
      <p class="bh-sub" data-dmsg></p>
    </div>
  </div>
</section>`,
  },
  {
    path: "pricing",
    title: "Pricing",
    html: `
<section class="bh-w bh-top">
  <p class="bh-tag">Pricing</p>
  <h1 data-in>Numbers, not adjectives.</h1>
  <p class="bh-lead">Start free with 5,000 monthly events. Scale predictably with zero per-seat charges.</p>
</section>

<section class="bh-w bh-calc">
  <div class="bh-card">
    <label for="bh-vol">Monthly events</label>
    <output for="bh-vol" data-vol-out>250,000</output>
    <input id="bh-vol" type="range" min="5000" max="2000000" step="5000" value="250000" data-vol>
    <p class="bh-sub">Includes unlimited endpoints, 30-day replay retention and HMAC signing.</p>
  </div>
  <div class="bh-card bh-pricecard" aria-live="polite">
    <p class="bh-tag" data-plan-name>Pro Plan</p>
    <p class="bh-big" data-plan-cost>₹1,900</p>
    <p class="bh-sub" data-plan-note>per month · up to 500,000 events</p>
    <a class="bh-btn" href="${at("start")}">Start with this plan</a>
  </div>
</section>

<section class="bh-w bh-tblwrap">
  <div class="bh-scroll" tabindex="0" role="region" aria-label="Plan comparison">
    <table class="bh-tbl">
      <thead><tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col">Pro</th><th scope="col">Scale</th></tr></thead>
      <tbody>
        <tr><th scope="row">Events / month</th><td>5,000</td><td>500,000</td><td>Custom</td></tr>
        <tr><th scope="row">Endpoints</th><td>3</td><td>Unlimited</td><td>Unlimited</td></tr>
        <tr><th scope="row">Log retention</th><td>3 days</td><td>30 days</td><td>1 year</td></tr>
        <tr><th scope="row">Replay &amp; CLI tunnel</th><td>Included</td><td>Included</td><td>Included</td></tr>
        <tr><th scope="row">Price</th><td>₹0</td><td class="a">₹1,900 / mo</td><td>Talk to us</td></tr>
      </tbody>
    </table>
  </div>
</section>`,
  },
  {
    path: "start",
    title: "Create API key",
    html: `
<section class="bh-w bh-start">
  <div>
    <p class="bh-tag">Sandbox</p>
    <h1 data-in>Create a test key in ten seconds.</h1>
    <p class="bh-lead">No card, no sales call. Generates a concept sandbox key and signing secret locally in your browser.</p>
    <figure class="bh-shot bh-smallshot">
      ${pic("keys", "Backlit developer keyboard", 1600, 1000)}
    </figure>
  </div>
  <form class="bh-card bh-form" data-keygen>
    <label>Project name<input name="project" required placeholder="orders-prod" maxlength="40"></label>
    <label>Webhook endpoint URL<input name="url" type="url" required placeholder="https://api.yourapp.com/hooks"></label>
    <label>Developer email<input name="email" type="email" required placeholder="you@company.com"></label>
    <button class="bh-btn" type="submit">Generate sandbox key</button>
    <div class="bh-keyout" data-keyout hidden aria-live="polite">
      <p><b>API Key:</b> <code data-kval></code></p>
      <p><b>Signing Secret:</b> <code data-sval></code></p>
      <p class="bh-sub">Concept preview only — no real server or account was provisioned.</p>
    </div>
  </form>
</section>`,
  },
];

const nav = [
  ["docs", "Quickstart"],
  ["logs", "Logs & Replay"],
  ["pricing", "Pricing"],
];

const logo = `<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24" rx="5"/><path d="M9 10l4 4-4 4M15 18h5"/></svg>`;

export const bytehook: Site = {
  pages,
  shell: ({ path, html }) => `
<div class="bh" data-page="${path || "home"}">
  <script type="application/json" data-snippets>${JSON.stringify(snippets)}</script>
  <script type="application/json" data-events>${JSON.stringify(events)}</script>
  <header class="bh-nav">
    <div class="bh-w bh-navin">
      <a class="bh-brand" href="${at()}">${logo}<span>bytehook</span></a>
      <nav aria-label="bytehook">${nav.map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      <a class="bh-btn bh-navcta" href="${at("start")}">Get API key</a>
    </div>
  </header>
  ${html}
  <footer class="bh-foot">
    <div class="bh-w">
      <div>
        <a class="bh-brand" href="${at()}">${logo}<span>bytehook</span></a>
        <p class="bh-sub">Send it once. It arrives.</p>
      </div>
      <nav aria-label="Footer, bytehook">${[...nav, ["start", "Create key"]].map(([p, l]) => `<a href="${at(p)}">${l}</a>`).join("")}</nav>
      <p class="bh-fine">Concept design by Tevanza. Bytehook is a fictional webhook service and all endpoints, keys and figures are demonstrations.</p>
    </div>
  </footer>
</div>`,
};
