/* Darkfield. 2,061 real stars, drawn by hand on canvas. Everything moves at the speed of the sky. */
const RAD = Math.PI / 180;
const CAMP = { lat: 15.1, lon: 78.4 };
let cache;
const load = () => (cache ??= fetch("/sites/darkfield/stars.json").then((r) => r.json()).catch((e) => { cache = undefined; throw e; }));

/** Colour of a star from its blue-violet index, kept inside the brand's range. */
const tint = (bv) => (bv < 0 ? "#cbfffc" : bv < 5 ? "#edfffe" : bv < 10 ? "#fffdfa" : "#fad1ff");
const size = (m) => Math.max(0.55, 3.4 - m / 16);

/** A canvas that fits its box, redraws on resize and rests when it is off the screen. */
function stage(canvas, signal, draw, animate) {
  const c = canvas.getContext("2d");
  const s = { w: 0, h: 0 };
  let frame, seen = false;
  const paint = (t = 0) => { if (s.w < 60 || s.h < 60) return; c.clearRect(0, 0, s.w, s.h); draw(c, s.w, s.h, t); };
  const loop = (t) => { if (signal.aborted || !seen) return; paint(t); frame = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    s.w = r.width; s.h = r.height;
    canvas.width = r.width * d; canvas.height = r.height * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    paint(performance.now());
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen && animate) frame = requestAnimationFrame(loop); });
  io.observe(canvas);
  signal.addEventListener("abort", () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(frame); });
  return { paint, s };
}

/** The hero: the whole sky as a glass ball, seen from outside. */
function sphere(canvas, data, signal, still) {
  const stars = [];
  for (let i = 0; i < data.stars.length; i += 4) {
    const [ra, dec, mag, bv] = data.stars.slice(i, i + 4);
    stars.push([Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.sin(dec * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), size(mag), tint(bv)]);
  }
  const segs = data.lines.flatMap(([, , ls]) => ls.map((l) => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([Math.cos(l[i + 1] * RAD) * Math.cos(l[i] * RAD), Math.sin(l[i + 1] * RAD), Math.cos(l[i + 1] * RAD) * Math.sin(l[i] * RAD)]); return p; }));
  let yaw = 0.4, pitch = -0.35, vel = 0, held = false, px = 0, py = 0;
  const draw = (c, w, h) => {
    const R = Math.min(w * (w < 700 ? 0.62 : 0.36), h * 0.45), cx = w / 2, cy = h / 2 + 12;
    if (!held) yaw += still ? 0 : 0.0011 + vel;
    vel *= 0.95;
    const [sy, cyw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
    const turn = ([x, y, z]) => { const X = x * cyw - z * sy, Z = x * sy + z * cyw; return [X, y * cp - Z * sp, y * sp + Z * cp]; };
    c.lineWidth = 0.8;
    for (const p of segs) {
      let prev = null;
      for (const q of p) {
        const t = turn(q);
        if (prev && t[2] > -0.1 && prev[2] > -0.1) { c.strokeStyle = `rgba(187,199,198,${0.1 + 0.28 * Math.max(0, Math.min(t[2], prev[2]))})`; c.beginPath(); c.moveTo(cx + prev[0] * R, cy - prev[1] * R); c.lineTo(cx + t[0] * R, cy - t[1] * R); c.stroke(); }
        prev = t;
      }
    }
    for (const s of stars) {
      const t = turn(s);
      const depth = (t[2] + 1) / 2;
      c.globalAlpha = 0.14 + depth * 0.86;
      c.fillStyle = s[4];
      const r = s[3] * (0.5 + depth * 0.75) * (w < 700 ? 0.8 : 1);
      c.beginPath(); c.arc(cx + t[0] * R, cy - t[1] * R, r, 0, 7); c.fill();
      if (s[3] > 2.5 && t[2] > 0) { c.globalAlpha = 0.13; c.beginPath(); c.arc(cx + t[0] * R, cy - t[1] * R, r * 3.6, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1;
  };
  const st = stage(canvas, signal, draw, !still);
  const on = (t, f) => canvas.addEventListener(t, f, { signal });
  on("pointerdown", (e) => { held = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
  on("pointermove", (e) => { if (!held) return; const dx = (e.clientX - px) * 0.005; yaw += dx; vel = dx * 0.5; pitch = Math.max(-1.2, Math.min(1.2, pitch - (e.clientY - py) * 0.004)); px = e.clientX; py = e.clientY; if (still) st.paint(); });
  for (const t of ["pointerup", "pointercancel"]) on(t, () => { held = false; });
}

/** Local sidereal time in degrees, good to a fraction of a degree. */
const sidereal = (date) => (((280.46061837 + 360.98564736629 * (date / 864e5 + 2440587.5 - 2451545) + CAMP.lon) % 360) + 360) % 360;
const horizon = (ra, dec, lst) => {
  const H = (lst - ra) * RAD, d = dec * RAD, f = CAMP.lat * RAD;
  const alt = Math.asin(Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(f) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(d), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H));
  return [alt, az];
};

/** The moon: share of the disc that is lit, from the mean length of a month. Right to within a day. */
const age = (date) => ((((date / 864e5 + 2440587.5 - 2451550.1) / 29.530588853) % 1) + 1) % 1;
const lit = (p) => (1 - Math.cos(p * 2 * Math.PI)) / 2;
const moonSvg = (p) => {
  const k = Math.cos(p * 2 * Math.PI), wax = p < 0.5;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="drk" cx="20" cy="20" r="17"/><path class="lit" d="M20 3A17 17 0 0 ${wax ? 1 : 0} 20 37A${(Math.abs(k) * 17).toFixed(2)} 17 0 0 ${(k > 0) === wax ? 0 : 1} 20 3Z"/></svg>`;
};

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s);
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Red light, as used at a real observatory
  const skin = root.querySelector(".df");
  const red = $("[data-red]");
  const light = (yes) => { skin.classList.toggle("redon", yes); red.setAttribute("aria-pressed", yes); red.textContent = yes ? "White light" : "Red light"; };
  try { light(sessionStorage.getItem("darkfield-red") === "1"); } catch { /* private window */ }
  on(red, "click", () => { const yes = !skin.classList.contains("redon"); light(yes); try { sessionStorage.setItem("darkfield-red", yes ? "1" : "0"); } catch { /* private window */ } });

  if (page === "home") load().then((data) => {
    if (signal.aborted) return;
    sphere($("[data-sphere]"), data, signal, still);
    const all = [];
    for (let i = 0; i < data.stars.length; i += 4) { const [a, d] = horizon(data.stars[i], data.stars[i + 1], 95); if (a > 0.02) all.push([a, d, data.stars[i + 2], tint(data.stars[i + 3])]); }
    let limit = 18;
    const mins = $("[data-mins]");
    const st = stage($("[data-dark]"), signal, (c, w, h) => {
      const glow = Math.max(0, 1 - (limit - 18) / 34);
      if (glow > 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(0,55,52,${glow * 0.6})`); g.addColorStop(1, `rgba(7,99,92,${glow * 0.75})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      for (const [a, z, m, col] of all) {
        const over = (limit - m) / 8;
        if (over <= 0) continue;
        const r = (Math.PI / 2 - a) / (Math.PI / 2) * Math.max(w, h) * 0.62;
        c.globalAlpha = Math.min(1, over);
        c.fillStyle = col;
        c.beginPath(); c.arc(w * 0.6 - Math.sin(z) * r, h * 0.4 - Math.cos(z) * r, size(m) * 0.85, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    }, false);
    const words = ["You have just walked out of a lit room. The sky looks empty.", "Five minutes. The bright ones have company now.", "Ten minutes. You stop counting and start looking.", "Fifteen. There is a faint band across the middle. That is not cloud.", "Twenty. This is what the sky has looked like every night of your life."];
    const see = () => {
      const t = +mins.value / 20;
      limit = 18 + 34 * (1 - (1 - t) ** 1.8);
      $("[data-mag]").textContent = all.filter(([, , m]) => m < limit).length.toLocaleString("en-IN");
      $("[data-adaptt]").textContent = words[Math.min(4, Math.floor(t * 4.01))];
      st.paint();
    };
    on(mins, "input", see);
    see();
  }).catch(() => {});

  if (page === "sky") load().then((data) => {
    if (signal.aborted) return;
    const hr = $("[data-hr]"), doy = $("[data-doy]");
    const year = new Date().getFullYear();
    const today = Math.floor((Date.now() - new Date(year, 0, 1)) / 864e5);
    doy.value = today;
    const names = new Map(data.names);
    const show = { lines: true, names: true };
    let pins = [], chosen = null, lst = 0;
    const draw = (c, w, h) => {
      const R = Math.min(w, h) / 2 - 24, cx = w / 2, cy = h / 2;
      const put = ([a, z]) => { const r = R * Math.tan((Math.PI / 2 - a) / 2); return [cx - Math.sin(z) * r, cy - Math.cos(z) * r]; };
      c.fillStyle = "#011d1c"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      c.strokeStyle = "rgba(187,199,198,.35)"; c.lineWidth = 1; c.stroke();
      c.save(); c.clip();
      pins = [];
      if (show.lines) data.lines.forEach(([name, hi, ls]) => {
        const hot = chosen === name;
        c.strokeStyle = hot ? "#fde9ff" : "rgba(187,199,198,.3)"; c.lineWidth = hot ? 1.8 : 1;
        let sx = 0, sy = 0, n = 0;
        for (const l of ls) {
          let prev = null;
          for (let i = 0; i < l.length; i += 2) {
            const q = horizon(l[i], l[i + 1], lst);
            const p = q[0] > -0.02 ? put(q) : null;
            if (p) { sx += p[0]; sy += p[1]; n++; pins.push([p[0], p[1], name, hi]); }
            if (p && prev) { c.beginPath(); c.moveTo(...prev); c.lineTo(...p); c.stroke(); }
            prev = p;
          }
        }
        if (n && (hot || (show.names && n > 7 && w > 560))) { c.fillStyle = hot ? "#fde9ff" : "rgba(187,199,198,.62)"; c.font = `500 ${hot ? 15 : 12}px ${getComputedStyle(skin).fontFamily}`; c.textAlign = "center"; c.fillText(name, sx / n, sy / n); }
      });
      const high = [];
      for (let i = 0; i < data.stars.length; i += 4) {
        const q = horizon(data.stars[i], data.stars[i + 1], lst);
        if (q[0] < 0) continue;
        const [x, y] = put(q), n = names.get(i / 4);
        c.fillStyle = tint(data.stars[i + 3]);
        c.beginPath(); c.arc(x, y, size(data.stars[i + 2]) * (R / 420 + 0.3), 0, 7); c.fill();
        if (n && high.length < 40) high.push([n, q[0], x, y, i / 4]);
      }
      if (show.names) { c.fillStyle = "#edfffe"; c.font = `500 13px ${getComputedStyle(skin).fontFamily}`; c.textAlign = "left"; high.filter((s) => s[4] < (w > 560 ? 24 : 12)).forEach(([n, , x, y]) => c.fillText(n, x + 8, y + 4)); }
      c.restore();
      c.fillStyle = "#bbc7c6"; c.font = `500 14px ${getComputedStyle(skin).fontFamily}`; c.textAlign = "center";
      [["N", 0, -1], ["E", -1, 0], ["S", 0, 1], ["W", 1, 0]].forEach(([t, x, y]) => c.fillText(t, cx + x * (R + 13), cy + y * (R + 13) + 5));
      $("[data-high]").replaceChildren(...high.sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, a]) => { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = n; li.append(b, `${Math.round(a / RAD)}° up`); return li; }));
    };
    const canvas = $("[data-sky]");
    const st = stage(canvas, signal, draw, false);
    const set = () => {
      // Camp time is five and a half hours ahead of universal time
      const h = +hr.value;
      const t = Date.UTC(year, 0, 1 + +doy.value) + (h - 5.5) * 36e5;
      lst = sidereal(t);
      const clock = `${Math.floor(h) % 12 || 12}:${String(Math.round((h % 1) * 60)).padStart(2, "0")} ${h >= 24 ? "AM" : "PM"}`;
      $("[data-when]").textContent = `${new Date(year, 0, 1 + +doy.value).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}, ${clock}`;
      hr.setAttribute("aria-valuetext", clock);
      st.paint();
    };
    on(hr, "input", set); on(doy, "input", set);
    on($("[data-tonight]"), "click", () => { hr.value = 21; doy.value = today; set(); });
    for (const k of ["lines", "names"]) on($(`[data-${k}]`), "click", (e) => { show[k] = !show[k]; e.currentTarget.setAttribute("aria-pressed", show[k]); st.paint(); });
    const point = (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = null, d = 46;
      for (const p of pins) { const n = Math.hypot(p[0] - x, p[1] - y); if (n < d) { d = n; best = p; } }
      if ((best?.[2] ?? null) === chosen) return;
      chosen = best?.[2] ?? null;
      $("[data-found]").textContent = best ? `${best[2]}${best[3] && best[3] !== best[2] ? `, ${best[3]} in Hindi` : ""}` : "Point at a figure to learn its name.";
      st.paint();
    };
    on(canvas, "pointermove", point); on(canvas, "pointerdown", point);
    set();
  }).catch(() => { $("[data-found]").textContent = "The star list did not load. Please refresh the page."; });

  if (page === "nights") {
    const price = { Vega: 14500, Altair: 16800, Deneb: 24500 };
    const form = $("[data-book]");
    const base = new Date(); base.setHours(0, 0, 0, 0);
    let shift = 0, pick = null;
    const total = () => { $("[data-total]").textContent = `₹${(price[form.dome.value] * +form.n.value).toLocaleString("en-IN")}`; };
    const choose = (d) => {
      pick = d;
      const p = age(d.getTime() + 15.5 * 36e5);
      $("[data-chosen]").textContent = d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
      const pc = Math.round(lit(p) * 100);
      $("[data-moon]").textContent = pc < 4 ? "No moon at all. This is as dark as it gets." : p < 0.5 ? `A ${pc}% moon that sets in the evening. Dark for the rest of the night.` : `A ${pc}% moon that only rises after midnight. The evening is yours.`;
    };
    const draw = () => {
      const first = new Date(base.getFullYear(), base.getMonth() + shift, 1);
      $("[data-month]").textContent = first.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      $("[data-prev]").disabled = shift === 0;
      $("[data-nextm]").disabled = shift === 8;
      const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      const out = Array.from({ length: (first.getDay() + 6) % 7 }, () => document.createElement("span"));
      for (let i = 1; i <= n; i++) {
        const d = new Date(first.getFullYear(), first.getMonth(), i);
        const p = age(d.getTime() + 15.5 * 36e5);
        const b = document.createElement("button");
        b.type = "button"; b.className = "day";
        b.disabled = d < base || lit(p) > 0.42;
        b.innerHTML = `${i}${moonSvg(p)}`;
        b.setAttribute("aria-label", `${d.toLocaleDateString("en-IN", { day: "numeric", month: "long" })}, moon ${Math.round(lit(p) * 100)}% lit${b.disabled ? ", closed" : ""}`);
        b.setAttribute("aria-pressed", pick?.getTime() === d.getTime());
        b.addEventListener("click", () => { choose(d); root.querySelectorAll(".day").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
        out.push(b);
      }
      $("[data-days]").replaceChildren(...out);
    };
    on($("[data-prev]"), "click", () => { shift--; draw(); });
    on($("[data-nextm]"), "click", () => { shift++; draw(); });
    on(form, "change", total);
    on(form, "submit", (e) => { e.preventDefault(); form.querySelector("[role=status]").textContent = pick ? `${form.dome.value} would be yours from ${pick.toLocaleDateString("en-IN", { day: "numeric", month: "long" })}. This is a design concept, so nothing was booked.` : "Pick a night in the calendar first."; });
    draw(); total();
    // Open on the first month that still has a dark night
    if (!root.querySelector(".day:not(:disabled)")) { shift = 1; draw(); }
  }
  on($("[data-ask]"), "submit", (e) => { e.preventDefault(); e.target.querySelector("[role=status]").textContent = "Lovely question. This is a design concept, so nothing was sent."; });
}

export function motion({ root, page, gsap, SplitText }) {
  const all = (s) => [...root.querySelectorAll(s)];
  const h = root.querySelector("[data-in]");
  const split = SplitText.create(h, { type: "words,chars", aria: "auto" });
  gsap.set(h, { visibility: "inherit" });
  // Letters come out the way stars do: at random, and slowly
  gsap.from(split.chars, { opacity: 0, duration: 1.4, stagger: { each: 0.07, from: "random" }, ease: "power1.inOut" });
  all("[data-link]").forEach((p) => { const n = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: 3, ease: "power1.inOut", scrollTrigger: { trigger: p, start: "top 85%" } }); });
  all(".mol circle, .domes circle").forEach((c, i) => gsap.from(c, { opacity: 0, duration: 1.2, delay: (i % 10) * 0.16, scrollTrigger: { trigger: c, start: "top 90%" } }));
  if (page === "home") {
    const m = root.querySelector("[data-mins]"), o = { v: 0 };
    let touched = false;
    m.addEventListener("pointerdown", () => { touched = true; }, { once: true });
    gsap.to(o, { v: 20, ease: "none", onUpdate: () => { if (!touched) { m.value = o.v; m.dispatchEvent(new Event("input")); } }, scrollTrigger: { trigger: "[data-adapt]", start: "top 55%", end: "bottom 85%", scrub: 0.6 } });
  }
  gsap.from(".kin", { xPercent: 22, ease: "none", scrollTrigger: { trigger: ".df-foot", start: "top bottom", end: "bottom bottom", scrub: true } });
  all(".night3 li, .kelp, .fcard, .rules li").forEach((e) => gsap.from(e, { opacity: 0, duration: 1.6, ease: "power1.out", clearProps: "opacity", scrollTrigger: { trigger: e, start: "top 90%" } }));
}
