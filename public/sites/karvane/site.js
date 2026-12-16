/* Karvane. The page is one morning long: scroll position is the time, and the time lights the car. */
const key = "karvane-build";
const CITY = { one: "Karvane One", aperta: "Karvane Aperta", corsa: "Karvane Corsa" };
const smooth = (x) => x * x * (3 - 2 * x), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** Camera, time, and what is open, for every chapter. Phones look from further away and higher in the frame. */
const SHOTS = {
  hero: { v: "hero", t: 0.04, s: [0.2, 0.03] }, side: { v: "side", t: 0.27, s: [0, 0.02] }, wheel: { v: "wheel", t: 0.43, s: [0.29, 0.02] }, open: { v: "open", t: 0.56, s: [0.2, 0.06], doors: 1 }, rear: { v: "rear", t: 0.5, s: [0.2, 0.02] }, choose: { v: [0.75, 0.09, 8.4, 0, 0.62, 0], t: 0.6, s: [0, -0.08] },
  whole: { v: [0.7, 0.2, 8.8, 0, 0.6, 0], t: 0.3, s: [0.22, 0.02] }, apart1: { v: [0.85, 0.3, 10.2, 0, 0.9, 0], t: 0.36, s: [0.2, 0], apart: 1 }, apart2: { v: [1.28, 0.14, 11.4, 0, 0.8, 0], t: 0.42, s: [0.2, 0], apart: 1 }, apart3: { v: [0.5, 0.72, 10, 0, 0.9, 0], t: 0.5, s: [0.2, 0], apart: 1 }, whole2: { v: [2.5, 0.16, 8, 0, 0.6, 0], t: 0.62, s: [0.2, 0.02] },
};

export function controls({ root, page, signal }) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, t, f, o) => el?.addEventListener(t, f, { signal, ...o });
  const kv = $(".kv"), menu = $("[data-menu]"), list = $("#kv-menu"), open = (y) => { kv.classList.toggle("menu", y); menu.setAttribute("aria-expanded", y); list.inert = !y; menu.lastElementChild.textContent = y ? "Close" : "Menu"; document.documentElement.style.overflow = y ? "hidden" : ""; };
  on(menu, "click", () => open(!kv.classList.contains("menu"))); on(root, "keydown", (e) => { if (e.key === "Escape" && kv.classList.contains("menu")) { open(false); menu.focus(); } }); signal.addEventListener("abort", () => { document.documentElement.style.overflow = ""; });
  const now = $("[data-now]"); const wall = () => { now.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };
  const tint = (id) => { const c = $(`.paints [value="${id}"]`)?.parentElement.style.getPropertyValue("--c"); if (c) kv.style.setProperty("--paint", c); };
  const read = () => { try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; } }, save = (v) => { try { sessionStorage.setItem(key, JSON.stringify({ ...read(), ...v })); } catch { /* private window */ } };
  const bar = $(".kv-nav"), lightly = all(".roads, .quiet, .line"); let y0 = scrollY; const top = () => { const y = scrollY, st = $(".story, .line, .build"), inside = st && st.getBoundingClientRect().bottom > innerHeight * 0.4; bar.classList.toggle("up", !inside && y > y0 && y > 120); bar.classList.toggle("dark", lightly.some((s) => { const r = s.getBoundingClientRect(); return r.top < 90 && r.bottom > 90; })); y0 = y; }; on(window, "scroll", top, { passive: true }); top();
  const box = $("[data-stage]"), load = $("[data-load]"), lib = box && import("/sites/karvane/car.js");
  const progress = (k) => { const n = Math.round(k * 100); if (n > +load.textContent) load.textContent = n; };
  const fail = () => { box.dataset.three = "none"; };
  if (!box || page === "car") wall();

  if (page === "home" || page === "technology") lib.then(async ({ garage, VIEWS, PAINTS, clock }) => {
    const story = $("[data-story]"), blocks = all("[data-shot]"), shots = blocks.map((b) => { const s = SHOTS[b.dataset.shot]; return { ...s, v: Array.isArray(s.v) ? s.v : VIEWS[s.v] }; });
    const car = await garage(box, { signal, t: shots[0].t, view: shots[0].v, progress }); if (!car) return fail();
    const { turn } = await import("/lib/three-kit.js"), hand = turn(box, { signal, low: -0.08, high: 0.5 }); let last = -1, width = 0;
    car.each = (time, d) => {
      const moved = hand.step(d); car.spin.yaw = hand.yaw; car.spin.pitch = hand.pitch; const r = story.getBoundingClientRect(), span = r.height - innerHeight, p = clamp(-r.top / span) * (shots.length - 1);
      if (p !== last || car.S.w !== width) { if (Math.abs(p - last) > 0.002 && !hand.held && page === "home" && p < shots.length - 1.15) { hand.toYaw *= 0.9; hand.toPitch *= 0.9; } last = p; width = car.S.w; const i = Math.min(shots.length - 2, Math.floor(p)), k = smooth(clamp((p - i - 0.18) / 0.64)), a = shots[i], b = shots[i + 1], tall = car.S.wide < 0.9; const v = a.v.map((x, n) => lerp(x, b.v[n], k));
        car.view(v); car.want.t = lerp(a.t, b.t, k); car.want.doors = lerp(a.doors || 0, b.doors || 0, k); car.want.apart = lerp(a.apart || 0, b.apart || 0, k); tall ? car.shift(0, lerp(i || page === "technology" ? -0.17 : -0.12, page === "home" && i === shots.length - 2 ? -0.16 : -0.17, k)) : car.shift(lerp(a.s[0], b.s[0], k), lerp(a.s[1], b.s[1], k)); now.textContent = clock(car.want.t); blocks.forEach((x, n) => x.classList.toggle("on", Math.abs(p - n) < 0.5)); }
      return moved;
    };
    all(".paints input").forEach((i) => on(i, "change", () => { car.paint(i.value); tint(i.value); save({ p: i.value }); })); box.parentElement.parentElement.classList.add("live");
  }).catch(fail);

  if (page === "car") {
    const f = $("[data-build]"), asked = Object.fromEntries(new URLSearchParams(location.search)), was = { ...read(), ...asked };
    for (const n of ["m", "p", "f", "w", "b", "c"]) { const r = was[n] && f.querySelector(`[name="${n}"][value="${CSS.escape(was[n])}"]`); if (r) r.checked = true; }
    const say = (n) => f.querySelector(`[name="${n}"]:checked + span`).textContent, val = (n) => f.querySelector(`[name="${n}"]:checked`).value;
    const tell = () => { $("[data-paintname]").textContent = say("p"); tint(val("p")); $("[data-mine]").textContent = `${CITY[val("m")]} in ${say("p")}, ${say("f").toLowerCase()}. ${say("w")} wheels, ${val("b") === "paint" ? "brakes to match the paint" : `${say("b").toLowerCase()} brakes`}, ${say("c").toLowerCase()} cabin.`; save(Object.fromEntries(["m", "p", "f", "w", "b", "c"].map((n) => [n, val(n)]))); }; tell(); on(f, "change", tell);
    on(f, "submit", (e) => { e.preventDefault(); location.href = "/templates/karvane/contact/"; });
    on($("[data-copy]"), "click", async () => { const u = new URL(location.href.split("?")[0]); for (const n of ["m", "p", "f", "w", "b", "c"]) u.searchParams.set(n, val(n)); const st = f.querySelector("[role=status]"); try { await navigator.clipboard.writeText(u); st.textContent = "Copied. Whoever opens it will see this car."; } catch { st.textContent = u; } });
    lib.then(async ({ garage, clock }) => {
      const car = await garage(box, { signal, t: 0.24, view: "hero", progress }); if (!car) return fail(); const { turn } = await import("/lib/three-kit.js"), hand = turn(box, { signal, low: -0.1, high: 0.8 });
      const look = (id) => { all("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === id)); hand.toYaw = hand.yaw = ((hand.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; hand.toYaw = hand.toPitch = 0; car.view(id); if (id === "cabin" && !f.doors.checked) { f.doors.checked = true; car.want.doors = 1; } };
      car.shift(0, 0.02); car.each = (t, d) => { const m = hand.step(d); car.spin.yaw = hand.yaw; car.spin.pitch = hand.pitch; return m; };
      const apply = () => { car.build(val("m")); car.paint(val("p")); car.finish(val("f")); car.wheels(val("w")); car.calipers(val("b")); car.cabin(val("c")); car.want.doors = +f.doors.checked; car.want.hood = +f.hood.checked; car.want.glow = f.lamps.checked ? 0.7 : 0; car.want.t = f.t.value / 100; $("[data-clock]").textContent = clock(car.want.t); }; apply(); on(f, "input", apply);
      on(f, "change", (e) => { const to = { w: "wheel", b: "wheel", c: "cabin", m: "hero" }[e.target.name]; if (to) look(to); if (e.target.name === "hood" && e.target.checked) look("hero"); }); all("[data-view]").forEach((b) => on(b, "click", () => look(b.dataset.view)));
    }).catch(fail);
  }

  if (page === "technology") {
    const f = $("[data-far]"), K = { one: [0.21, 1640], aperta: [0.25, 1655], corsa: [0.31, 1540] };
    const use = (v, c, m) => { const [cd, kg] = K[m], s = v / 3.6, air = 1.225 * 288 / (273 + c), drag = 0.5 * air * cd * 2.05 * s * s / 3.6, roll = (kg + 90) * 9.81 * (0.0085 + Math.max(0, 15 - c) * 0.00009) / 3.6, cabin = (300 + Math.max(0, 19 - c) * 62 + Math.max(0, c - 24) * 90) / v, loss = 1 / 0.84, cell = 92000 * (c < 15 ? 1 - (15 - c) * 0.0055 : 1); const parts = [drag * loss, roll * loss, cabin]; return { km: cell / parts.reduce((a, b) => a + b), parts }; };
    const run = () => { const v = +f.v.value, c = +f.c.value, m = f.querySelector("[name=m]:checked").value, u = use(v, c, m), max = use(50, 20, "one").km * 1.05, X = (x) => (x - 50) / 150 * 600, Y = (k) => 240 - k / max * 225; $("[data-o=v]").textContent = `${v} km/h`; $("[data-o=c]").textContent = `${c} °C`; $("[data-km]").textContent = Math.round(u.km); $("[data-curve]").setAttribute("d", "M" + Array.from({ length: 51 }, (_, i) => { const x = 50 + i * 3; return `${X(x).toFixed(1)} ${Y(use(x, c, m).km).toFixed(1)}`; }).join("L")); const p = $("[data-pt]"); p.setAttribute("cx", X(v)); p.setAttribute("cy", Y(u.km)); const sum = u.parts.reduce((a, b) => a + b); $("[data-split]").innerHTML = ["Pushing air", "Rolling tyres", "Keeping you warm"].map((n, i) => `<div style="flex-grow:${(u.parts[i] / sum).toFixed(3)}"><i></i><span>${i === 2 && c > 24 ? "Keeping you cool" : n}</span><b>${Math.round(u.parts[i] / sum * 100)}%</b></div>`).join(""); }; on(f, "input", run); on(f, "submit", (e) => e.preventDefault()); run();
  }

  if (page === "heritage") {
    // Every outline has the same number of points, so any car can turn into the next one.
    const CARS = [
      { y: 1958, n: "The bread car", t: "Ilse Karvan puts shelves in a hill-climb car. The bakery round drops from two hours to fifty minutes.", w: [270, 900], r: 48, p: [110, 250, 120, 190, 200, 168, 360, 160, 420, 150, 470, 92, 520, 84, 640, 76, 720, 80, 800, 108, 900, 150, 1010, 178, 1060, 205, 1070, 250, 1050, 290, 600, 300, 150, 292] },
      { y: 1967, n: "The doctor's car", t: "Built low so that Dr Haas could get out of it in a hurry. The long nose is there because the engine was borrowed from a boat.", w: [260, 930], r: 47, p: [80, 248, 95, 205, 190, 180, 380, 168, 500, 160, 570, 112, 630, 98, 720, 96, 800, 108, 900, 138, 1000, 158, 1080, 182, 1110, 210, 1112, 248, 1090, 290, 600, 298, 120, 290] },
      { y: 1981, n: "The wedge", t: "Drawn with a ruler in one evening, after an argument. It leaked. Everyone who owned one will tell you that, and then show you a photograph.", w: [275, 915], r: 46, p: [60, 268, 80, 246, 200, 212, 360, 178, 440, 160, 560, 104, 600, 94, 700, 90, 760, 94, 880, 124, 1000, 146, 1100, 156, 1112, 190, 1112, 240, 1095, 290, 600, 298, 95, 292] },
      { y: 1996, n: "The quiet one", t: "The first with an electric motor, fitted to silence the cold start. It managed four kilometres, which was exactly enough to leave the street.", w: [265, 910], r: 49, p: [85, 255, 92, 214, 170, 186, 330, 168, 420, 156, 520, 100, 580, 84, 690, 78, 770, 88, 880, 124, 980, 150, 1070, 172, 1102, 202, 1108, 246, 1090, 290, 600, 300, 115, 292] },
      { y: new Date().getFullYear(), n: "The one you can drive", t: "The old outline, turned up at the tail. No engine at all now. The loaf of bread is still in there.", w: [262, 928], r: 52, p: [66, 262, 78, 226, 170, 194, 320, 166, 420, 148, 540, 98, 620, 80, 720, 78, 800, 90, 920, 126, 1020, 142, 1096, 152, 1124, 186, 1112, 244, 1088, 292, 600, 300, 92, 292] }];
    const sec = $("[data-line]"), body = $("[data-body]"), wh = [...$("[data-wh]").children], said = $("[data-said]"), yr = $("[data-year]"); let shown = -1;
    const path = (p) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); let d = `M${q[0]}`; const n = q.length; for (let i = 0; i < n; i++) { const a = q[(i - 1 + n) % n], b = q[i], c = q[(i + 1) % n], e = q[(i + 2) % n], k = i > 12 ? 0.08 : 0.17; d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } return d + "Z"; };
    const draw = () => { const r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)) * (CARS.length - 1), i = Math.min(CARS.length - 2, Math.floor(p)), k = smooth(clamp((p - i - 0.2) / 0.6)), a = CARS[i], b = CARS[i + 1]; body.setAttribute("d", path(a.p.map((v, n) => lerp(v, b.p[n], k)))); const R = lerp(a.r, b.r, k); wh.forEach((c, n) => { c.setAttribute("cx", lerp(a.w[n % 2], b.w[n % 2], k)); c.setAttribute("cy", 312 - R); c.setAttribute("r", n > 1 ? R * 0.36 : R); }); yr.textContent = Math.round(lerp(a.y, b.y, k)); const at = k > 0.5 ? i + 1 : i; if (at !== shown) { shown = at; said.innerHTML = `<h2>${CARS[at].n}</h2><p>${CARS[at].t}</p>`; } };
    on(window, "scroll", draw, { passive: true }); on(window, "resize", draw); draw();
  }

  if (page === "contact") {
    const f = $("[data-dawn]"), mine = read(), P = { dawn: "Dawn Red", night: "Last Night", fog: "Sea Fog", salt: "Salt", pine: "Wet Pine", ember: "Ember", slate: "Blue Hour", brass: "First Light" }; $("[data-carry]").textContent = `We will bring a ${CITY[mine.m] || CITY.one} in ${P[mine.p] || P.dawn}${mine.m || mine.p ? ", the one you built" : ""}.`;
    const iso = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); f.day.min = iso(2); f.day.value = iso(9);
    /** Sunrise by the usual almanac formula, good to a minute or two. */
    const rise = (day, la, lo) => { const r = Math.PI / 180, n = Math.floor((Date.parse(day) - Date.UTC(2000, 0, 1, 12)) / 864e5) + 1, j = n - lo / 360, M = (357.5291 + 0.98560028 * j) % 360, C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r), L = (M + C + 282.9372) % 360, noon = 2451545 + j + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r), dec = Math.asin(Math.sin(L * r) * Math.sin(23.4397 * r)), w = Math.acos((Math.sin(-0.833 * r) - Math.sin(la * r) * Math.sin(dec)) / (Math.cos(la * r) * Math.cos(dec))) / r; return new Date((noon - w / 360 - 2440587.5) * 864e5); };
    const plan = () => { if (!f.day.value) return; const [la, lo, z] = f.city.value.split(","), s = rise(f.day.value, +la, +lo), h = (m) => new Date(+s + m * 6e4).toLocaleTimeString("en-GB", { timeZone: z, hour: "2-digit", minute: "2-digit" }); $("[data-plan]").innerHTML = [["At your door", h(-40)], ["Sunrise", h(0)], ["Home for breakfast", h(75)]].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join(""); }; on(f, "input", plan); plan();
    on(f, "submit", (e) => { e.preventDefault(); f.querySelector("[role=status]").textContent = `Set your alarm, ${f.name.value.trim().split(" ")[0]}. This is a concept website, so nothing was sent.`; });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText }) {
  const all = (s) => gsap.utils.toArray(s, root);
  if (page === "home") { gsap.from(".ch.hero h1 span", { yPercent: 60, opacity: 0, filter: "blur(14px)", duration: 1.8, stagger: 0.16, ease: "power3.out", clearProps: "filter" }); gsap.from(".ch.hero p, .ch.hero .kv-go", { opacity: 0, duration: 1.4, delay: 0.9 }); }
  else if (!root.querySelector("[data-story], [data-line]")) gsap.from("h1", { opacity: 0, y: 40, filter: "blur(10px)", duration: 1.4, ease: "power3.out", clearProps: "all" });
  all("[data-lines]").forEach((p) => { const s = SplitText.create(p, { type: "words" }); gsap.fromTo(s.words, { color: "#4a4743" }, { color: "#efeae2", stagger: 0.06, ease: "none", scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 50%", scrub: true } }); });
  all(".three figure, .range figure, .tale > img, .lampshot > img").forEach((f) => { const i = f.matches("img") ? f : f.querySelector("img"); gsap.fromTo(i, { scale: 1.16, filter: "brightness(.25)" }, { scale: 1, filter: "brightness(1)", ease: "none", scrollTrigger: { trigger: f, start: "top 95%", end: "top 30%", scrub: 0.4 } }); });
  all(".roads li, .quiet li, .versus tr, .asks details").forEach((l) => gsap.from(l, { opacity: 0, y: 30, duration: 0.9, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: l, start: "top 94%" } }));
  all(".quiet i").forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: b, start: "top 92%" } }));
  gsap.from(".bigw", { yPercent: 45, opacity: 0, ease: "none", scrollTrigger: { trigger: ".kv-foot", start: "top bottom", end: "bottom bottom", scrub: 0.4 } });
  ScrollTrigger.refresh();
}
