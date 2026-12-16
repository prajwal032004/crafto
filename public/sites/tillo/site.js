/* Tillo. Figures tick, dots travel, nothing bounces: this is somebody's money. */
const inr = (n) => `${n < 0 ? "-" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;
const now = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
const COLOURS = [[214, 86, 32], [159, 122, 238], [69, 117, 205], [113, 210, 240], [68, 180, 139], [244, 223, 105]];

/** The halftone world: real land, drawn as dots, coloured west to east. Payments hop between cities. */
async function map(canvas, signal, still) {
  const land = await (await fetch("/sites/tillo/land.json", { signal })).json();
  const dots = [];
  // Each row is a list of run lengths: sea, land, sea, land
  let x = 0, y = 0, dry = false;
  for (const run of land.r.flat()) {
    if (dry) for (let k = 0; k < run; k++) dots.push([x + k, y]);
    x += run;
    dry = !dry;
    if (x === land.w) { x = 0; y++; dry = false; }
  }
  const c = canvas.getContext("2d");
  const at = (lon, lat) => [(lon + 168) / 2.15, (78 - lat) / 2.15];
  const cities = [[73, 19], [77, 28], [88, 22], [103, 1], [55, 25], [0, 51], [-74, 40], [-46, -23], [139, 35], [151, -33], [36, -1], [-122, 37], [13, 52]].map(([a, b]) => at(a, b));
  let W, H, s, ox, oy, base, hops = [], frame, seen = true, last = 0;
  const tint = (x) => { const t = Math.min(4.999, Math.max(0, (x / land.w) * 5)); const k = Math.floor(t), f = t - k; return COLOURS[k].map((v, n) => Math.round(v + (COLOURS[k + 1][n] - v) * f)); };
  const size = () => {
    const r = canvas.getBoundingClientRect();
    const d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = W * d; canvas.height = H * d;
    s = Math.max(W / land.w, (H * 0.84) / land.h) * (W < 700 ? 1 : 1.04);
    ox = W < 700 ? W * 0.5 - at(60, 0)[0] * s : W - land.w * s + W * 0.03;
    oy = (H - land.h * s) * 0.5 + H * 0.02;
    base = document.createElement("canvas");
    base.width = canvas.width; base.height = canvas.height;
    const b = base.getContext("2d");
    b.scale(d, d);
    for (const [x, y] of dots) {
      const X = ox + x * s, Y = oy + y * s;
      if (X < -5 || X > W + 5) continue;
      const fade = Math.min(1, Math.max(0.1, (X / W - (W < 700 ? -0.6 : 0.1)) * 1.7));
      b.globalAlpha = 0.85 * fade;
      b.fillStyle = `rgb(${tint(x)})`;
      b.beginPath();
      b.arc(X, Y, s * (0.2 + 0.16 * Math.abs(Math.sin(x * 0.7 + y * 1.3))), 0, 7);
      b.fill();
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    paint();
  };
  const paint = () => { c.clearRect(0, 0, W, H); c.drawImage(base, 0, 0, W, H); };
  const tick = (t) => {
    if (signal.aborted || !seen) return;
    paint();
    if (t - last > 900) { last = t; const a = cities[Math.floor(Math.random() * 5)], b = cities[Math.floor(Math.random() * cities.length)]; if (a !== b) hops.push([a, b, t]); }
    hops = hops.filter(([a, b, t0]) => {
      const k = (t - t0) / 1900;
      if (k > 1.4) return false;
      const [x1, y1, x2, y2] = [ox + a[0] * s, oy + a[1] * s, ox + b[0] * s, oy + b[1] * s];
      const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.hypot(x2 - x1, y2 - y1) * 0.28;
      const p = (u) => [(1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2];
      c.strokeStyle = "#111a4a"; c.lineWidth = 1.4; c.globalAlpha = 0.75;
      c.beginPath();
      for (let u = Math.max(0, k - 0.4); u <= Math.min(1, k); u += 0.02) c.lineTo(...p(u));
      c.stroke();
      if (k > 1) { c.globalAlpha = (1.4 - k) * 2; c.beginPath(); c.arc(x2, y2, (k - 1) * 46, 0, 7); c.stroke(); }
      c.globalAlpha = 1;
      return true;
    });
    frame = requestAnimationFrame(tick);
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen && !still) frame = requestAnimationFrame(tick); });
  io.observe(canvas);
  signal.addEventListener("abort", () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(frame); });
}

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icon = (n) => $("[data-icons]").content.querySelector(`[data-n="${n}"]`).innerHTML;

  const nav = $("[data-nav]");
  const stuck = () => nav.classList.toggle("stuck", scrollY > 30);
  addEventListener("scroll", stuck, { signal, passive: true });
  stuck();

  if (page === "home") {
    map($("[data-map]"), signal, still).catch(() => {});
    const feed = JSON.parse($("[data-feedj]").textContent);
    const list = $("[data-wfeed]");
    let total = 18420, line = [10, 14, 12, 19, 23, 21, 30, 34, 33, 42, 48, 54], n = 4;
    const spark = () => { const hi = Math.max(...line), lo = Math.min(...line); $("[data-spark]").setAttribute("d", line.map((v, i) => `${i ? "L" : "M"}${(i / (line.length - 1)) * 300} ${64 - ((v - lo) / (hi - lo || 1)) * 58}`).join("")); };
    spark();
    $("[data-wtime]").textContent = now();
    if (!still) {
      const t = setInterval(() => {
        if (document.hidden) return;
        const [a, b, amount, i] = feed[n++ % feed.length];
        const li = document.createElement("li");
        li.innerHTML = `${icon(i)}<span><b>${a}</b>${b}</span><em class="${amount > 0 ? "in" : ""}">${amount > 0 ? "+" : "-"}${inr(Math.abs(amount))}</em>`;
        list.prepend(li);
        li.animate([{ height: 0, opacity: 0 }, { height: "4.05rem", opacity: 1 }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
        while (list.children.length > 5) list.lastElementChild.remove();
        total += amount;
        $("[data-wamt]").textContent = inr(total);
        $("[data-wtime]").textContent = now();
        line = [...line.slice(1), line.at(-1) + amount / 90];
        spark();
      }, 2600);
      signal.addEventListener("abort", () => clearInterval(t));
    }
    const day = $("[data-day]");
    const sum = () => {
      const v = (k) => Math.max(0, +day[k].value || 0);
      const sales = v("cash") + v("upi"), stock = v("stock"), bills = v("bills"), keep = sales - stock - bills;
      const whole = Math.max(sales, stock + bills, 1);
      $("[data-keep]").textContent = inr(keep);
      [["stock", stock], ["bills", bills], ["keep", Math.max(0, keep)]].forEach(([k, x]) => { $(`[data-b${k}]`).style.width = `${(x / whole) * 100}%`; $(`[data-p${k}]`).textContent = `${inr(k === "keep" ? keep : x)}, ${Math.round(((k === "keep" ? keep : x) / Math.max(1, sales)) * 100)}%`; });
      $("[data-say]").textContent = !sales ? "Nothing came in. Some days are like that." : keep < 0 ? "More went out than came in. Check whether the stock was really for one day." : keep / sales < 0.1 ? "A thin day. One less crate of something slow would help." : keep / sales < 0.3 ? "A normal, honest day. Lock up and go home." : "A very good day. Put some of it aside before Friday.";
    };
    on(day, "input", sum);
    on(day, "submit", (e) => e.preventDefault());
    sum();
  }

  if (page === "app") {
    let cents = 0, total = 0, count = 0;
    const show = () => { $("[data-disp]").textContent = inr(cents); };
    $("[data-ptime]").textContent = now();
    on($("[data-keys]"), "click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const k = b.textContent;
      cents = k === "⌫" ? Math.floor(cents / 10) : cents < 100000 ? +`${cents}${k}` : cents;
      $("[data-ps]").textContent = "";
      show();
    });
    on($("[data-quick]"), "click", (e) => { const b = e.target.closest("button"); if (b) { cents = Math.min(9999999, cents + +b.dataset.p); $("[data-ps]").textContent = ""; show(); } });
    on($("[data-charge]"), "click", () => {
      if (!cents) { $("[data-ps]").textContent = "Enter an amount first"; return; }
      const list = $("[data-book]");
      if (!count) list.replaceChildren();
      const ways = [["UPI", "qr"], ["Card", "card"], ["UPI", "qr"]][count % 3];
      const li = document.createElement("li");
      li.innerHTML = `${icon(ways[1])}<span><b>${ways[0]}, counter</b>${now()}</span><em class="in">+${inr(cents)}</em>`;
      list.prepend(li);
      if (!still) li.animate([{ height: 0, opacity: 0 }, { height: "4.05rem", opacity: 1 }], { duration: 400, easing: "ease-out" });
      while (list.children.length > 7) list.lastElementChild.remove();
      count++;
      total += cents;
      $("[data-total]").textContent = inr(total);
      $("[data-ps]").textContent = `Received, ${cents.toLocaleString("en-IN")} rupees.`;
      $("[data-ptime]").textContent = now();
      cents = 0;
      show();
    });
    on($("[data-reset]"), "click", () => { total = count = cents = 0; show(); $("[data-total]").textContent = "₹0"; $("[data-ps]").textContent = ""; $("[data-book]").innerHTML = `<li class="none">Nothing yet. Sell something.</li>`; });
  }

  const sales = $("[data-fsales]");
  if (sales) {
    const share = $("[data-fshare]");
    const fee = () => {
      const f = +sales.value * (share.value / 100) * 0.009;
      $("[data-fs]").textContent = inr(+sales.value);
      $("[data-fc]").textContent = `${share.value}%`;
      $("[data-fee]").textContent = inr(f);
      const paise = (f / +sales.value) * 10000;
      $("[data-feep]").textContent = f ? `a month, or ${Math.round(paise)} paise for every ₹100 sold` : "Not a rupee. Cash and UPI are free.";
      $("[data-fline]").setAttribute("d", `M0 78L300 ${(78 - (share.value / 100) * 74).toFixed(1)}`);
    };
    on(sales, "input", fee); on(share, "input", fee); fee();
  }

  const tabs = all("[role=tab]");
  const pick = (t, focus) => { tabs.forEach((x) => { const yes = x === t; x.setAttribute("aria-selected", yes); x.tabIndex = yes ? 0 : -1; $(`#${x.getAttribute("aria-controls")}`).hidden = !yes; }); if (focus) t.focus(); };
  tabs.forEach((t, i) => { on(t, "click", () => pick(t)); on(t, "keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) pick(tabs[(i + d + tabs.length) % tabs.length], true); }); });
  for (const b of all("[data-copy]")) on(b, "click", async () => { try { await navigator.clipboard.writeText(b.closest(".code").querySelector("code").textContent); b.textContent = "Copied"; } catch { b.textContent = "Select it"; } setTimeout(() => { b.textContent = "Copy"; }, 1600); });
  for (const b of all("[data-send]")) on(b, "click", () => {
    const card = b.closest(".code"), code = card.querySelector("[data-res]"), status = card.querySelector("[data-status]");
    code.dataset.full ??= code.innerHTML;
    status.textContent = "Sending";
    code.textContent = "";
    const lines = code.dataset.full.split("\n");
    setTimeout(() => {
      status.textContent = "200, an example answer";
      lines.forEach((l, i) => setTimeout(() => { code.insertAdjacentHTML("beforeend", (i ? "\n" : "") + l); }, still ? 0 : i * 70));
      b.disabled = true;
      setTimeout(() => { b.disabled = false; }, still ? 0 : lines.length * 70);
    }, still ? 0 : 420);
  });

  const form = $("[data-open]");
  if (form) {
    let step = 0;
    const steps = all("[data-step]");
    const next = $("[data-next]");
    const label = next.innerHTML;
    const show = (n) => {
      step = n;
      steps.forEach((s, i) => { s.hidden = i !== n; });
      all("[data-prog] li").forEach((li, i) => { li.classList.toggle("ok", i < n); if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
      $("[data-back]").hidden = !n;
      if (n === 2) next.textContent = "Finish"; else next.innerHTML = label;
      steps[n].querySelector("input")?.focus({ preventScroll: true });
    };
    on($("[data-back]"), "click", () => show(step - 1));
    on(form, "submit", (e) => {
      e.preventDefault();
      const bad = [...steps[step].querySelectorAll("input")].find((i) => !i.checkValidity());
      steps[step].querySelectorAll("input").forEach((i) => i.setAttribute("aria-invalid", !i.checkValidity()));
      if (bad) { bad.reportValidity(); return; }
      if (step < 2) return show(step + 1);
      const f = new FormData(form);
      const board = $("[data-board]");
      board.textContent = f.get("shop");
      const s = document.createElement("small");
      s.textContent = `${f.get("kind")}. Pay here with ${f.getAll("pay").join(", ").toLowerCase() || "a smile"}.`;
      board.append(s);
      steps[2].hidden = true;
      form.querySelector(".nx").hidden = true;
      form.querySelector(".nx").style.display = "none";
      all("[data-prog] li").forEach((li) => { li.classList.add("ok"); li.removeAttribute("aria-current"); });
      const done = $("[data-done]");
      done.hidden = false;
      done.focus();
    });
  }
}

export function motion({ root, gsap, SplitText }) {
  const all = (s) => [...root.querySelectorAll(s)];
  const h = root.querySelector("[data-in]");
  const split = SplitText.create(h, { type: "lines", mask: "lines", aria: "auto" });
  gsap.set(h, { visibility: "inherit" });
  gsap.from(split.lines, { yPercent: 105, duration: 0.9, stagger: 0.09, ease: "power4.out", onComplete: () => split.revert() });
  gsap.from("[data-widget]", { y: 60, opacity: 0, duration: 1, delay: 0.25, ease: "power3.out", clearProps: "transform,opacity" });
  // Stats count up to the figure already written in the page
  all(".stats b").forEach((b) => {
    const text = b.textContent, n = parseFloat(text.replace(/[^\d.]/g, ""));
    if (!n) return;
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.1, ease: "power2.out", onUpdate: () => { b.textContent = text.replace(/[\d.]+/, text.includes(".") ? o.v.toFixed(1) : Math.round(o.v)); }, scrollTrigger: { trigger: b, start: "top 95%" } });
  });
  all(".trio article, .list article, .rules li, .prod, .dev pre").forEach((a, i) => gsap.from(a, { y: 28, opacity: 0, duration: 0.7, delay: (i % 3) * 0.07, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: a, start: "top 92%" } }));
}
