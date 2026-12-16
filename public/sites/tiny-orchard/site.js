/* Tiny Orchard. Lines are drawn, stickers are stuck, and nothing hurries. */
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const crops = ["peas", "carrots", "tomatoes", "cucumbers", "mangoes", "mud", "beans", "okra", "pumpkins", "marigolds", "radishes", "spinach"];

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });

  // The name label: every name gets its own peg
  const label = $("[data-name]");
  const peg = () => { $("[data-peg]").textContent = ([...label.value.trim().toLowerCase()].reduce((n, c) => n + c.charCodeAt(0), 0) % 24) + 1; };
  if (label) { on(label, "input", peg); on(label, "focus", () => label.select()); peg(); }
  const growing = $("[data-nowgrow]");
  if (growing) growing.textContent = `This month it is ${crops[new Date().getMonth()]}. Ask anyone under five.`;

  // A day
  const hour = $("[data-hour]");
  on(hour, "input", () => all("[data-h]").forEach((a) => { a.hidden = a.dataset.h !== hour.value; }));
  on($("[data-bring]"), "change", () => {
    const left = all("[data-bring] input:not(:checked)").length;
    $("[data-packed]").textContent = left === 0 ? "you're packed! go go go" : left === 1 ? "one more..." : `${left} to go`;
  });

  // The wheel of months
  const wheel = $("[data-wheel]");
  if (wheel) {
    let turn = 0, start = 0, from = 0, held = false, shown = -1;
    const show = () => {
      const m = ((Math.round(-turn / 30) % 12) + 12) % 12;
      if (m === shown) return;
      shown = m;
      all("[data-m]").forEach((a) => { a.hidden = +a.dataset.m !== m; });
      wheel.setAttribute("aria-valuenow", m + 1);
      wheel.setAttribute("aria-valuetext", `${months[m]}, ${crops[m]}`);
    };
    const set = (t, ease) => { wheel.style.transition = ease ? "rotate .5s cubic-bezier(.3, 1.6, .5, 1)" : "none"; turn = t; wheel.style.setProperty("--t", t); show(); };
    const angle = (e) => { const r = wheel.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    on(wheel, "pointerdown", (e) => { held = true; start = angle(e); from = turn; wheel.setPointerCapture(e.pointerId); });
    on(wheel, "pointermove", (e) => { if (!held) return; let d = angle(e) - start; if (d > 180) d -= 360; if (d < -180) d += 360; from += d; start += d; set(from); });
    for (const t of ["pointerup", "pointercancel"]) on(wheel, t, () => { held = false; set(Math.round(turn / 30) * 30, true); });
    on(wheel, "keydown", (e) => { const d = { ArrowRight: -30, ArrowUp: -30, ArrowLeft: 30, ArrowDown: 30 }[e.key]; if (d) { e.preventDefault(); set(turn + d, true); } });
    set(new Date().getMonth() * -30);
  }
  let fed = 0;
  on($("[data-feed]"), "click", () => {
    const lines = ["biscuit is thinking about it", "biscuit is still thinking", "one foot moved!", "chomp.", "biscuit is full now, thank you"];
    $("[data-fed]").textContent = lines[Math.min(fed++, 4)];
    const t = $("[data-biscuit]");
    t.style.transition = "translate 1.6s ease-in-out";
    t.style.translate = `${Math.min(fed, 4) * 5}% 0`;
  });

  // Rooms
  for (const b of all("[data-age]")) on(b, "click", () => {
    all("[data-age]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    all("[data-room]").forEach((r) => { r.dataset.on = r.dataset.room === b.dataset.age; });
    $("[data-sroom]").selectedIndex = +b.dataset.age;
    sum();
  });
  const sum = () => { const n = Math.round(+$("[data-sroom]").value * ($("[data-sib]").checked ? 0.75 : 1)) + ($("[data-late]").checked ? 3000 : 0); $("[data-sum]").textContent = `₹${n.toLocaleString("en-IN")}`; };
  on($("[data-sums]"), "input", sum);
  on($("[data-sums]"), "submit", (e) => e.preventDefault());

  // The next four Thursdays, worked out from today
  if (page === "visit") {
    const d = new Date();
    d.setDate(d.getDate() + (((4 - d.getDay() + 7) % 7) || 7));
    $("[data-thursdays]").innerHTML = [0, 1, 2, 3].map((i) => { const t = new Date(d); t.setDate(d.getDate() + i * 7); const l = t.toLocaleDateString("en-IN", { day: "numeric", month: "long" }); return `<label><input type="radio" name="day" value="${l}" ${i ? "" : "checked"}><span>${l}</span></label>`; }).join("");
    on($("[data-visit]"), "submit", (e) => { e.preventDefault(); const f = new FormData(e.target); e.target.querySelector("[role=status]").textContent = `We would have saved a small pair of boots for ${f.get("child")} on ${f.get("day")}. This is a design concept, so nothing was sent.`; });
  }
}

export function motion({ root, page, gsap, SplitText }) {
  const all = (s) => [...root.querySelectorAll(s)];
  const h = root.querySelector("[data-in]");
  if (h) {
    const split = SplitText.create(h, { type: "words,chars", aria: "auto" });
    gsap.set(h, { visibility: "inherit" });
    gsap.from(split.chars, { yPercent: 40, rotation: () => gsap.utils.random(-16, 16), opacity: 0, duration: 0.45, stagger: 0.022, ease: "back.out(2)" });
  }
  // Every pen line draws itself when you reach it
  all("[data-draw]").forEach((p) => {
    const n = p.getTotalLength() * 1.2;
    gsap.fromTo(p, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: p.classList.contains("dash") ? 2.4 : 0.9, delay: 0.35, ease: "power1.inOut", clearProps: "strokeDasharray,strokeDashoffset", scrollTrigger: { trigger: p.closest("svg"), start: "top 88%" } });
  });
  all(".stk").forEach((s, i) => gsap.from(s, { scale: 1.9, opacity: 0, duration: 0.28, delay: page === "home" && i < 2 ? 0.7 + i * 0.2 : 0.1, ease: "power3.in", scrollTrigger: { trigger: s, start: "top 92%" } }));
  all(".pair figure, .trio figure, .grow figure, .lunch figure, .visit figure").forEach((f) => gsap.from(f, { rotation: "+=7", y: 50, opacity: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: f, start: "top 85%" } }));
}
