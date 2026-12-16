/* Fluxboard. Motion is data: numbers count, lines redraw, boxes travel. Springs, never fades. */
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const regions = { All: 1, North: 0.42, South: 0.35, West: 0.23 };
const steps = ["Pick", "Check", "Pack", "Label"];

/** One repeatable year of made-up orders: a weekly rhythm, a slow rise and some noise. */
const history = Array.from({ length: 180 }, (_, i) => {
  const noise = Math.sin(i * 12.9898) * 43758.5453;
  return 215 + i * 0.35 + [10, 34, 48, 40, 62, -38, -88][i % 7] + (noise - Math.floor(noise) - 0.5) * 70;
});

function dashboard(app, signal) {
  const $ = (s) => app.querySelector(s);
  const all = (s) => [...app.querySelectorAll(s)];
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let days = 30;
  let region = "All";
  let goal = 250;
  let shown = null;
  let frame;
  const top = 500;
  const y = (v) => 300 - (v / top) * 300;

  const slice = (from, to) => history.slice(from, to).map((v, i) => v * regions[region] * (region === "All" ? 1 : 1 + Math.sin(i * 1.7 + region.length) * 0.1));
  const paint = (line) => {
    const x = (i) => (i / (line.length - 1)) * 800;
    const d = line.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    $("[data-line]").setAttribute("d", d);
    $("[data-area]").setAttribute("d", `${d}L800 300L0 300Z`);
  };
  // Resample the old line to the new length, so one shape bends into the next
  const bend = (to) => {
    cancelAnimationFrame(frame);
    const from = shown ? to.map((_, i) => shown[Math.round((i / (to.length - 1)) * (shown.length - 1))]) : to.map(() => 0);
    shown = to;
    if (still) return paint(to);
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / 750);
      const k = 1 - (1 - t) ** 4;
      paint(to.map((v, i) => from[i] + (v - from[i]) * k));
      if (t < 1 && !signal.aborted) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const setGoal = (v) => {
    goal = Math.round(Math.min(500, Math.max(50, v)) / 5) * 5;
    const line = $("[data-goal]");
    line.style.top = `${(y(goal) / 300) * $("[data-chart]").clientHeight}px`;
    line.setAttribute("aria-valuenow", goal);
    $("[data-goalt]").textContent = `Goal ${goal}`;
    const met = shown.filter((n) => n >= goal).length;
    $("[data-ask]").textContent = met === 0 ? `No day reached ${goal} orders. That is a goal for next year.`
      : met === shown.length ? `Every one of these ${shown.length} days passed ${goal}. Aim higher.`
      : `${met} of ${shown.length} days reached ${goal} orders. ${met / shown.length > 0.6 ? "A fair goal." : "Ambitious, but not silly."}`;
  };
  const draw = () => {
    const now = slice(180 - days, 180);
    const before = slice(Math.max(0, 180 - days * 2), 180 - days);
    const sum = (a) => a.reduce((n, v) => n + v, 0);
    const total = sum(now);
    const change = (total / sum(before) - 1) * 100;
    const late = 3.1 + ({ All: 0.6, North: 2.4, South: -0.9, West: 0.2 })[region] - days / 90;
    $('[data-kpi="orders"]').textContent = Math.round(total).toLocaleString("en-IN");
    $('[data-kpi="sales"]').textContent = `₹${(total * 1140 / 1e5).toFixed(1)}L`;
    $('[data-kpi="late"]').textContent = `${late.toFixed(1)}%`;
    $('[data-delta="orders"]').textContent = `${change >= 0 ? "Up" : "Down"} ${Math.abs(change).toFixed(1)}%`;
    $('[data-delta="sales"]').textContent = `${inr(1140)} an order`;
    $('[data-delta="late"]').textContent = late > 4 ? "Above your limit of 4%" : "Within your limit of 4%";
    const date = (back) => new Date(Date.now() - back * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    $("[data-axis]").innerHTML = [1, 0.75, 0.5, 0.25, 0].map((f) => `<span>${date(Math.round(f * (days - 1)))}</span>`).join("");
    bend(now);
    setGoal(goal);
    if ($("[data-bars]")) {
      const wait = { All: [12, 18, 47, 8], North: [9, 12, 58, 6], South: [14, 31, 22, 9], West: [26, 11, 19, 12] }[region];
      const worst = Math.max(...wait);
      if (!$("[data-bars]").children.length) $("[data-bars]").innerHTML = steps.map((s) => `<div><span>${s}</span><i></i><b></b></div>`).join("");
      [...$("[data-bars]").children].forEach((row, i) => {
        row.className = wait[i] === worst ? "hot" : "";
        row.style.setProperty("--w", `${(wait[i] / 60) * 100}%`);
        row.lastElementChild.textContent = `${wait[i]} min`;
      });
      const cities = { North: ["Delhi", "Jaipur"], South: ["Kochi", "Chennai"], West: ["Surat", "Pune"] };
      const from = region === "All" ? Object.values(cities).flat() : cities[region];
      $("[data-rows]").innerHTML = Array.from({ length: 5 }, (_, i) => `<tr><td>#${48210 - i * 37 - region.length}</td><td>${from[i % from.length]}</td><td>${steps[[2, 1, 2, 0, 2][i]]}</td><td>${(7.5 - i * 1.1).toFixed(1)}</td></tr>`).join("");
    }
  };

  $("[data-gridl]").innerHTML = [0, 75, 150, 225, 300].map((g) => `<path d="M0 ${g}H800"/>`).join("");
  const group = (name, set) => all(`[data-${name}]`).forEach((b) => b.addEventListener("click", () => {
    all(`[data-${name}]`).forEach((o) => o.setAttribute("aria-pressed", o === b));
    set(b.dataset[name]);
    draw();
  }, { signal }));
  group("days", (v) => (days = +v));
  group("region", (v) => {
    region = v;
    goal = Math.max(50, 250 * regions[v]);
  });

  const chart = $("[data-chart]");
  const line = $("[data-goal]");
  const tip = $("[data-tip]");
  line.addEventListener("pointerdown", (e) => {
    line.setPointerCapture(e.pointerId);
    const move = (m) => {
      const b = chart.getBoundingClientRect();
      setGoal(((b.bottom - m.clientY) / b.height) * top);
    };
    const stop = new AbortController();
    line.addEventListener("pointermove", move, { signal: stop.signal });
    ["pointerup", "pointercancel"].forEach((t) => line.addEventListener(t, () => stop.abort(), { signal: stop.signal }));
  }, { signal });
  line.addEventListener("keydown", (e) => {
    const by = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 50, PageDown: -50 }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    setGoal(goal + by);
  }, { signal });
  chart.addEventListener("pointermove", (e) => {
    const b = chart.getBoundingClientRect();
    const i = Math.max(0, Math.min(shown.length - 1, Math.round(((e.clientX - b.left) / b.width) * (shown.length - 1))));
    tip.hidden = false;
    tip.style.left = `${Math.min(b.width - 70, Math.max(70, (i / (shown.length - 1)) * b.width))}px`;
    tip.style.top = `${(y(shown[i]) / 300) * b.height}px`;
    tip.textContent = `${new Date(Date.now() - (shown.length - 1 - i) * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}: ${Math.round(shown[i])} orders`;
  }, { signal });
  chart.addEventListener("pointerleave", () => (tip.hidden = true), { signal });
  window.addEventListener("resize", () => setGoal(goal), { signal });
  draw();
}

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  all("[data-app]").forEach((a) => dashboard(a, signal));

  if (page === "product") {
    const tabs = all("[data-tab]");
    const pick = (tab, focus) => {
      tabs.forEach((t) => {
        t.setAttribute("aria-selected", t === tab);
        t.tabIndex = t === tab ? 0 : -1;
        $(`#${t.getAttribute("aria-controls")}`).hidden = t !== tab;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      on(t, "click", () => pick(t));
      on(t, "keydown", (e) => {
        const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        pick(tabs[(i + by + tabs.length) % tabs.length], true);
      });
    });
  }

  if (page === "pricing") {
    let yearly = false;
    const draw = () => {
      const n = +$("[data-seat]").value;
      $("[data-seats]").textContent = n;
      all("[data-plan]").forEach((p) => {
        const month = +p.dataset.plan * n;
        p.querySelector("[data-amt]").textContent = inr(yearly ? month * 10 : month);
        p.querySelector("[data-per]").textContent = month ? (yearly ? "a year" : "a month") : "always";
      });
      $("[data-rec]").textContent = n === 1 ? "Just you? Counter is free and probably enough." : n <= 25 ? "For a team your size, most people would pick Floor." : "With this many people you likely have more than five locations. Look at Network.";
    };
    on($("[data-seat]"), "input", draw);
    all("[data-bill]").forEach((b) => on(b, "click", () => {
      yearly = b.dataset.bill === "y";
      all("[data-bill]").forEach((o) => o.setAttribute("aria-pressed", o === b));
      draw();
    }));
    draw();
  }

  all("[data-log]").forEach((b) => on(b, "click", () => {
    all("[data-log]").forEach((o) => o.setAttribute("aria-pressed", o === b));
    all("[data-type]").forEach((l) => (l.hidden = b.dataset.log !== "All" && l.dataset.type !== b.dataset.log));
  }));

  if (page === "start") {
    const form = $("[data-setup]");
    const draw = () => {
      const orders = +form.orders.value;
      const end = parseInt(form.van.value, 10) + 12;
      const hours = end - 8;
      $("[data-o]").textContent = orders;
      $("[data-mname]").textContent = form.shop.value || "Your shop";
      $("[data-mper]").textContent = Math.round(orders / hours);
      $("[data-mvan]").textContent = form.van.value;
      $("[data-mline]").setAttribute("d", Array.from({ length: hours + 1 }, (_, i) => {
        const v = Math.sin((i / hours) * Math.PI) * 0.7 + Math.sin(i * 2.1) * 0.08 + 0.2;
        return `${i ? "L" : "M"}${((i / hours) * 400).toFixed(1)} ${(215 - v * (orders / 450) * 205).toFixed(1)}`;
      }).join(""));
    };
    on(form, "input", draw);
    draw();
    on(form, "submit", (e) => {
      e.preventDefault();
      form.querySelector("[role=status]").textContent = "Your board is ready on the side. This is a concept website, so no account was made.";
    });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = gsap.utils.selector(root);
  all("h1").forEach((h) => {
    const s = SplitText.create(h, { type: "words", mask: "words" });
    gsap.from(s.words, { yPercent: 110, duration: 0.8, stagger: 0.06, ease: "back.out(1.4)", onComplete: () => s.revert() });
  });
  gsap.from(all(".by"), { y: 24, opacity: 0, duration: 0.6, delay: 0.35, ease: "back.out(1.4)", clearProps: "all" });

  if (page === "home") {
    gsap.from(all("[data-stage] .app"), { y: 140, duration: 1, delay: 0.25, ease: "back.out(1.1)", clearProps: "all" });
    gsap.from(all(".hintl"), { scale: 0, transformOrigin: "100% 100%", duration: 0.6, delay: 1.5, ease: "back.out(2.5)" });
    // One parcel walks the pipeline and gets held up at packing
    const pipe = all("[data-pipe]")[0];
    const boxes = [...pipe.querySelectorAll("div")];
    const ball = all("[data-ball]")[0];
    const trip = gsap.timeline({ repeat: -1, repeatDelay: 0.8, scrollTrigger: { trigger: pipe, toggleActions: "play pause resume pause" } });
    boxes.forEach((b, i) => {
      if (i) trip.to(ball, { x: () => b.offsetLeft - boxes[0].offsetLeft, duration: 0.6, ease: "power3.inOut" });
      if (i === 2) trip.to(ball, { x: `+=${b.offsetWidth - 64}`, rotation: 360, duration: 3.2, ease: "none" });
      else trip.to(ball, { scale: 0.82, duration: 0.18, yoyo: true, repeat: 1 });
    });
  }
  if (page === "product") gsap.from(all(".panes > div:first-child path"), { strokeDasharray: 900, strokeDashoffset: 900, duration: 1.6, ease: "power2.inOut", clearProps: "all" });
  if (page === "pricing") gsap.from(all(".cols article"), { y: 120, duration: 0.8, stagger: 0.1, ease: "back.out(1.3)", clearProps: "all" });
  if (page === "changelog") all(".log li").forEach((l) => gsap.from(l, { x: 80, opacity: 0, duration: 0.6, ease: "back.out(1.2)", clearProps: "all", scrollTrigger: { trigger: l, start: "top 92%" } }));
}
