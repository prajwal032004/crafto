/* Sevrin. One watch, drawn in code and set to the visitor's own clock. The page turns it, opens it, and takes it apart. */
const LIB = "/sites/sevrin/watch.js", KIT = "/lib/three-kit.js", key = "sevrin-build";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = (x) => x * x * (3 - 2 * x);
const two = (n) => String(n).padStart(2, "0"), hm = (d) => `${two(d.h)}:${two(d.m)}`, chf = (n) => n.toLocaleString("en-CH").replace(/[’']/g, ",");
const DEF = { model: "meridian", metal: "steel", dial: "slate", strap: "ink", words: "" };

/** Camera shots for the home story. Angles are the watch's turn; t* is the point looked at, in the watch's own space; sx shifts it across the screen. */
const SHOTS = {
  hero: { yaw: -0.55, pitch: 0.05, dist: 25, elev: 0.1, swing: 0, tx: 0, ty: -0.2, tz: -1.7, sx: 0.2 },
  dial: { yaw: -0.2, pitch: 0.03, dist: 6.6, elev: 0.07, swing: 0.12, tx: 0.3, ty: 0.25, tz: 0.1, sx: 0.2 },
  crown: { yaw: -1.25, pitch: 0.08, dist: 5.6, elev: 0.1, swing: 0.1, tx: 1.85, ty: 0, tz: -0.12, sx: 0.2 },
  gmt: { yaw: -0.06, pitch: 0.0, dist: 10.2, elev: 0.03, swing: 0, tx: 0, ty: 0, tz: 0, sx: 0.2 },
  back: { yaw: Math.PI - 0.32, pitch: 0.06, dist: 10, elev: 0.06, swing: 0, tx: 0, ty: 0, tz: -0.4, sx: 0.2, open: 1 },
  apart: { yaw: -0.98, pitch: 0.28, dist: 19, elev: 0.16, swing: 0, tx: 0, ty: 0, tz: 0, sx: 0.12, open: 1, bare: 1, explode: 1 },
  lume: { yaw: -0.1, pitch: 0.02, dist: 11.5, elev: 0.04, swing: 0, tx: 0, ty: 0, tz: 0, sx: 0.2, night: 1 },
  end: { yaw: 0.62, pitch: 0.06, dist: 25, elev: 0.1, swing: 0, tx: 0, ty: -0.2, tz: -1.7, sx: 0.2 },
};
const VIEWS = {
  front: { yaw: -0.04, pitch: 0, dist: 11, elev: 0.03, swing: 0, tx: 0, ty: 0, tz: 0, sx: 0, open: 0 },
  three: { yaw: -0.55, pitch: 0.06, dist: 24, elev: 0.1, swing: 0, tx: 0, ty: -0.2, tz: -1.7, sx: 0, open: 0 },
  side: { yaw: -1.3, pitch: 0.08, dist: 9, elev: 0.1, swing: 0, tx: 1.2, ty: 0, tz: -0.12, sx: 0, open: 0 },
  back: { yaw: Math.PI - 0.25, pitch: 0.05, dist: 11.5, elev: 0.05, swing: 0, tx: 0, ty: 0, tz: -0.4, sx: 0, open: 1 },
};
const NOTES = {
  metal: { steel: "Steel, brushed on top and polished on the sides. It will collect scratches. They are yours.", rose: "Eighteen-carat rose gold, with a little copper in it for the colour. Heavy enough to notice when you take it off.", ti: "Bare grade 5 titanium. Grey, warm to the touch, and about half the weight of steel.", titan: "Grade 5 titanium with a carbon coating. Lighter than steel and harder too. It does not reflect much, by design." },
  dial: { alpine: "A green sunburst. Emerald under a lamp, nearly black when you tilt it away.", fume: "Light in the middle and dark at the edge, like smoked glass. It takes eleven coats.", graphite: "Grey, matte and calm. Made for the titanium case, works with anything.", slate: "Grey at the centre, nearly black at the edge. The one we would pick.", glacier: "Silvered, matte from most angles. It reads best in bad light.", forest: "Green, like the bottle, not the forest.", tide: "A blue that changes between morning and evening. We cannot explain it. Physics can.", salmon: "Pink, but the kind of pink that has read a book.", ink: "Black. It looks expensive in photographs, and it is." },
  strap: { ink: "Black calf, stitched in black. Formal, until it gets wet.", cognac: "Tan calf with cream stitching. Darker every year.", smoke: "Grey suede. Soft from the first day, which is rare in a strap.", olive: "Green calf. Goes with the forest dial and with corduroy.", bracelet: "Three links, brushed outer and polished centre, with a clasp that adjusts without tools." },
};

import { tour } from "../tour.js";

export function controls({ root, page, signal }) {
  if (page === "home") tour(root.querySelector("[data-story]"), ["Meridian","Dial","Crown","GMT","Case back","Movement","Lume","Collection"], signal);
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, t, f, o) => el?.addEventListener(t, f, { signal, ...o });
  const sv = $(".sv"), box = $("[data-stage]"), load = $("[data-load]"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = (k) => { const n = Math.round(k * 100); if (load && n > +load.textContent) load.textContent = n; }, fail = (e) => { if (e) console.warn(e); if (box) box.dataset.three = "none"; };
  const read = () => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(key)) }; } catch { return { ...DEF }; } }, save = (v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private window */ } };
  const tall = () => innerWidth < 760 || innerHeight > innerWidth * 1.05;

  // Menu, for narrow screens.
  const burger = $("[data-menu]"), menu = $("#sv-menu"), open = (y) => { sv.classList.toggle("menu", y); burger.setAttribute("aria-expanded", y); burger.lastElementChild.textContent = y ? "Close" : "Menu"; document.documentElement.style.overflow = y ? "hidden" : ""; };
  on(burger, "click", () => open(!sv.classList.contains("menu"))); on(root, "keydown", (e) => { if (e.key === "Escape" && sv.classList.contains("menu")) { open(false); burger.focus(); } }); on(menu, "click", (e) => { if (e.target.closest("a")) open(false); }); signal.addEventListener("abort", () => { document.documentElement.style.overflow = ""; });

  // The clock in the menu bar, and the hairline under it that sweeps once a minute.
  // Looked up on every tick, not kept: if the page's markup is ever put back (a hot reload, a re-render), the clock keeps going.
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* old browser */ }
  const place = tz ? tz.split("/").pop().replace(/_/g, " ") : "Local time";
  const ticks = []; let raf = 0, lastS = -1, sweep = null;
  const loop = () => { const d = new Date(), s = d.getSeconds(); if (s !== lastS) { lastS = s; const t = `${two(d.getHours())}:${two(d.getMinutes())}:${two(s)}`; const nowEl = $("[data-now]"), hms = $("[data-hms]"), zl = $(".sv-now [data-zone]"); if (nowEl) nowEl.textContent = t; if (zl && zl.textContent !== place) zl.textContent = place; if (hms) hms.textContent = t; sweep = $("[data-sweep]"); ticks.forEach((f) => f(d)); } if (sweep) sweep.style.transform = `scaleX(${(s + Math.floor(d.getMilliseconds() / 125) / 8) / 60})`; frames.forEach((f) => f()); raf = requestAnimationFrame(loop); };
  const frames = []; raf = requestAnimationFrame(loop); signal.addEventListener("abort", () => cancelAnimationFrame(raf));

  const begin = (opts) => Promise.all([import(LIB), import(KIT)]).then(async ([lib, kit]) => { const w = await lib.watch(box, { signal, progress, ...opts }); if (!w) { fail(); return null; } const hand = kit.turn(box, { signal, low: -0.7, high: 0.7, ease: 6 }); box.setAttribute("tabindex", "0"); let ly = 0; const step = (d) => { const m = hand.step(d); w.drag.yaw = hand.yaw; w.drag.pitch = hand.pitch; w.kick = (hand.yaw - ly) * 1.6; ly = hand.yaw; return m; }; return { w, lib, hand, step }; });
  const look = (w, v, far = 1) => { const t = tall(); Object.assign(w.view, { ...v, dist: v.dist * (t ? far * (innerWidth < 500 ? 1.12 : 1) : 1), sx: t ? 0 : v.sx ?? 0, sy: t ? v.sy ?? 0.17 : 0 }); for (const n of ["open", "explode", "night", "bare"]) w.want[n] = v[n] || 0; };

  /** The model buttons on the home and collection pages. */
  const models = (w, then) => all("[data-model]").forEach((b) => on(b, "click", () => { const id = b.dataset.model; w.setModel(id); all("[data-model]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.model === id)); const m = w.MODELS[id]; all("[data-model-name]").forEach((n) => (n.textContent = m.name)); then?.(id); }));

  if (page === "collection") begin({}).then((r) => {
    if (!r) return; const { w, step } = r, ids = Object.keys(w.MODELS); let at = 0;
    const shot = { yaw: -0.5, pitch: 0.06, dist: 27.5, elev: 0.1, swing: 0, tx: 0, ty: -0.2, tz: -1.7, sx: 0 };
    const show = (id) => { at = ids.indexOf(id); all("[data-card]").forEach((c) => (c.hidden = c.dataset.card !== id)); };
    look(w, shot, 1.3); w.jump(); w.each = (t, d) => step(d);
    models(w, show);
    all("[data-step]").forEach((b) => on(b, "click", () => root.querySelector(`.list [data-model="${ids[(at + +b.dataset.step + ids.length) % ids.length]}"]`).click()));
    on(window, "resize", () => look(w, shot, 1.3));
  }).catch(fail);

  if (page === "home") begin({ bloom: true }).then((r) => {
    if (!r) return; const { w, hand, step } = r, story = $("[data-story]"), chs = all("[data-ch]"), names = chs.map((c) => c.dataset.ch), tags = all("[data-tag]"); let lastP = -2;
    story.classList.add("live");
    const shot = () => { const rc = story.getBoundingClientRect(), p = clamp(-rc.top / (rc.height - innerHeight)) * (names.length - 1); if (Math.abs(p - lastP) < 1e-4 && !w._resized) return false; w._resized = false; if (Math.abs(p - lastP) > 0.003 && !hand.held) { hand.toYaw *= 0.92; hand.toPitch *= 0.92; } lastP = p;
      const i = Math.min(names.length - 2, Math.floor(p)), k = ease(clamp((p - i - 0.12) / 0.76)), a = SHOTS[names[i]], b = SHOTS[names[i + 1]], v = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) v[n] = lerp(a[n] ?? 0, b[n] ?? 0, k);
      // Give the crown clearance and let the case turn before the back releases.
      if (names[i] === "gmt") {
        v.dist += 4 * Math.sin(k * Math.PI);
        v.open = ease(clamp((k - 0.62) / 0.38));
      }
      if (names[i] === "back") v.explode = ease(clamp((k - 0.25) / 0.75));
      if (names[i] === "apart") {
        v.explode = 1 - ease(clamp(k / 0.62));
        v.night = ease(clamp((k - 0.55) / 0.45));
      }
      look(w, v, names[i] === "apart" || names[i + 1] === "apart" ? 1.5 : 1.35); return true; };
    w.each = (t, d) => { const m = step(d), s = shot(), e = w.now.explode; tags.forEach((tg) => { const id = tg.dataset.tag, [x, y, ok] = w.where(id, [id === "case" ? 2.4 : 1.75, 0.3, 0]); tg.style.opacity = ok ? clamp((e - 0.55) * 3) : 0; tg.style.transform = `translate(${x}px, ${y}px)`; }); return m || s; };
    on(window, "resize", () => { w._resized = true; }); shot(); w.jump();
    all("button[data-zone]").forEach((b) => on(b, "click", () => { w.setZone(b.dataset.zone); all("button[data-zone]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    w.setZone("Europe/London");
    models(w);
    void hand;
  }).catch(fail);

  if (page === "configure") {
    const f = $("[data-build]"), got = read(), q = new URLSearchParams(location.search).get("model"); let model = got.model || "meridian"; for (const n of ["metal", "dial", "strap"]) { const r = f.querySelector(`[name=${n}][value="${CSS.escape(got[n])}"]`); if (r) r.checked = true; } f.words.value = got.words || "";
    const val = (n) => f.querySelector(`[name=${n}]:checked`).value, say = (n) => f.querySelector(`[name=${n}]:checked + i + span`).textContent, note = $("[data-note]");
    let W = null, LIBR = null;
    const price = (lib) => { const md = lib.MODELS[model], m = lib.METALS[val("metal")]; return md.price - lib.METALS[md.metal].price + m.price + (val("strap") === "bracelet" ? m.bracelet : 0); };
    const setModel = (id, lib, quick) => { const md = lib.MODELS[id]; if (!md) return; model = id; for (const n of ["metal", "dial", "strap"]) { const r = f.querySelector(`[name=${n}][value="${md[n]}"]`); if (r) r.checked = true; } all("[data-model]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.model === id)); all("[data-model-name]").forEach((n) => (n.textContent = md.name)); $("[data-say=model]").textContent = md.name; if (W) W.w.setModel(id, quick); tell(); };
    const tell = (changed) => { for (const n of ["metal", "dial", "strap"]) $(`[data-say=${n}]`).textContent = say(n); $("[data-left]").textContent = 26 - f.words.value.length; const words = f.words.value.trim(); $("[data-sum]").innerHTML = [["Case", say("metal")], ["Dial", say("dial")], ["Strap", say("strap")], ["Back", words ? `“${words}”` : "Left plain"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(""); if (LIBR) $("[data-price]").textContent = chf(price(LIBR)); if (changed && NOTES[changed]) note.textContent = NOTES[changed][val(changed)]; save({ model, metal: val("metal"), dial: val("dial"), strap: val("strap"), words: f.words.value }); };
    note.textContent = NOTES.metal[val("metal")]; tell();
    const view = (id) => { all("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === id)); if (W) { look(W.w, VIEWS[id], 1.25); W.hand.toYaw = W.hand.toPitch = 0; } };
    all("[data-model]").forEach((b) => on(b, "click", () => { if (LIBR) setModel(b.dataset.model, LIBR); }));
    on(f, "change", (e) => { const n = e.target.name; if (!W) return tell(n); if (n === "metal") W.w.setMetal(val(n)); if (n === "dial") W.w.setDial(val(n)); if (n === "strap") W.w.setStrap(val(n)); tell(n); });
    on(f.words, "input", () => { tell(); W?.w.setWords(f.words.value); }); on(f.words, "focus", () => view("back"));
    on(f, "submit", (e) => { e.preventDefault(); tell(); f.querySelector("[role=status]").textContent = `Kept on this device: ${say("metal").toLowerCase()}, ${say("dial").toLowerCase()} dial, ${say("strap").toLowerCase()}, CHF ${$("[data-price]").textContent}. This is a concept site, so nothing was ordered and nobody will call.`; });
    on($("[data-reset]"), "click", () => { f.reset(); for (const [n, v] of Object.entries(DEF)) { if (n === "words") f.words.value = ""; else f.querySelector(`[name=${n}][value=${v}]`).checked = true; } if (W) { W.w.setModel("meridian", true); W.w.setMetal(DEF.metal); W.w.setDial(DEF.dial); W.w.setStrap(DEF.strap); W.w.setWords(""); } model = "meridian"; all("[data-model]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.model === model)); all("[data-model-name]").forEach((n) => (n.textContent = "Meridian 39 GMT")); note.textContent = NOTES.metal.steel; tell(); f.querySelector("[role=status]").textContent = ""; view("three"); });
    all("[data-view]").forEach((b) => on(b, "click", () => view(b.dataset.view)));
    import(LIB).then((lib) => { if (q && lib.MODELS[q]) setModel(q, lib); else if (lib.MODELS[model]) { all("[data-model]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.model === model)); all("[data-model-name]").forEach((n) => (n.textContent = lib.MODELS[model].name)); $("[data-say=model]").textContent = lib.MODELS[model].name; } LIBR = lib; tell(); return begin({ model, metal: val("metal"), dial: val("dial"), strap: val("strap"), engraving: f.words.value }); }).then((r) => { if (!r) return; W = r; LIBR = r.lib; r.w.each = (t, d) => r.step(d); view("three"); r.w.jump(); tell(); on(window, "resize", () => view(all("[data-view]").find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.view || "three")); }).catch(fail);
  }

  if (page === "calibre") begin({ bare: true }).then((r) => {
    if (!r) return; const { w, lib, hand, step } = r, card = $("[data-card]"), slide = $("[data-apart]"), tip = $("[data-tip]"), btns = all("[data-part]"), push = $("[data-push]"), out = $("[data-read]"), stateEl = $("[data-state]"); let side = "back";
    const frame = () => { const e = +slide.value / 100; $("[data-apart-out]").textContent = `${slide.value}%`; const v = side === "back" ? { yaw: Math.PI - 0.3 - 0.75 * e, pitch: 0.1 + 0.14 * e, dist: 12.5 + 8 * e, elev: 0.06 + 0.06 * e, swing: 0, tx: 0, ty: 0, tz: -0.4 + 0.4 * e, sx: 0, open: 1, bare: 1, explode: e } : { yaw: -0.05 - 0.9 * e, pitch: 0.02 + 0.2 * e, dist: 12.5 + 8 * e, elev: 0.03 + 0.08 * e, swing: 0, tx: 0, ty: 0, tz: 0, sx: 0, open: 1, bare: 1, explode: e }; look(w, v, 1.3); };
    const choose = (id) => { w.picked = id; w.want.lift = id ? 1 : 0; btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.part === id)); if (!id) return; const [n, line] = lib.PARTS[id]; card.innerHTML = `<h2>${n}</h2><p>${line}</p>`; if (["crystal", "bezel", "hands", "dial"].includes(id) && side === "back" && +slide.value < 30) turnTo("front"); if (["rotor", "bridges", "balance", "escapement", "train", "plate", "caseback"].includes(id) && side === "front" && +slide.value < 30) turnTo("back"); };
    const turnTo = (s) => { side = s; all("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === s)); hand.toYaw = hand.toPitch = 0; frame(); };
    all("[data-view]").forEach((b) => on(b, "click", () => turnTo(b.dataset.view))); on(slide, "input", frame); on($("[data-slow]"), "change", (e) => { w.speed = e.target.checked ? 0.05 : 1; });
    btns.forEach((b) => on(b, "click", () => choose(b.getAttribute("aria-pressed") === "true" ? null : b.dataset.part)));
    const fmt = (ms) => `${two(Math.floor(ms / 60000))}:${two(Math.floor(ms / 1000) % 60)}.${two(Math.floor(ms / 10) % 100)}`;
    const press = () => { if (side !== "front") turnTo("front"); const s = w.press(); push.textContent = s === "run" ? "Press to stop" : s === "stop" ? "Press to fly back" : "Press the crown"; stateEl.textContent = s === "run" ? "Timing. The seconds hand is a stopwatch now." : s === "stop" ? "Stopped. The hour and minute hands carried on regardless." : "Showing the time."; };
    on(push, "click", press); frames.push(() => { out.textContent = fmt(w.elapsed()); });
    // Click a part to bring it forward; hover to name it. A drag is not a click.
    let down = null, hov = 0; const xy = (e) => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    on(box, "pointerdown", (e) => { down = xy(e); }); on(box, "pointerup", (e) => { if (!down) return; const [x, y] = xy(e), moved = Math.hypot(x - down[0], y - down[1]); down = null; if (moved > 6) return; const id = w.pick(x, y); if (id === "crown") press(); else choose(id); });
    on(box, "pointermove", (e) => { if (e.pointerType !== "mouse" || hov) return; hov = requestAnimationFrame(() => { hov = 0; const [x, y] = xy(e), id = w.pick(x, y); tip.textContent = id === "crown" ? "The crown. Press it." : id ? lib.PARTS[id][0] : ""; tip.style.transform = `translate(${x + 16}px, ${y + 14}px)`; tip.classList.toggle("on", !!id); box.style.cursor = id ? "pointer" : "grab"; }); });
    on(box, "pointerleave", () => tip.classList.remove("on"));
    on(box, "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); } });
    w.each = (t, d) => step(d); frame(); w.jump(); on(window, "resize", frame);
  }).catch(fail);

  if (page === "world") import(LIB).then(async (lib) => {
    const f = $(".cities"), pick = () => f.querySelector("[name=zone]:checked"), say = $("[data-say]"); let r = null;
    const rows = all("[data-ct]"), offs = all("[data-co]"), diff = (mins) => { if (!mins) return "Same time"; const s = mins > 0 ? "+" : "−", a = Math.abs(mins); return `${s}${Math.floor(a / 60)} h${a % 60 ? ` ${a % 60} min` : ""}`; };
    const tick = (d) => { const here = lib.zoneOffset("", d), z = pick().value, there = lib.zoneParts(z, d); $("[data-here]").textContent = `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; $("[data-herez]").textContent = tz.replace(/_/g, " "); $("[data-there]").textContent = `${hm(there)}:${two(there.s)}`; $("[data-tname]").textContent = pick().nextElementSibling.textContent; $("[data-diff]").textContent = z ? `${diff(lib.zoneOffset(z, d) - here)} from you` : "The red hand and the hour hand agree"; rows.forEach((el) => (el.textContent = hm(lib.zoneParts(el.dataset.ct, d)))); offs.forEach((el) => (el.textContent = el.dataset.co ? diff(lib.zoneOffset(el.dataset.co, d) - here) : "")); };
    const set = () => { say.textContent = pick().dataset.line; r?.w.setZone(pick().value); tick(new Date()); };
    ticks.push(tick); on(f, "change", set); set();
    const res = await begin({ dial: read().dial, metal: read().metal, strap: read().strap, engraving: read().words }); if (!res) return; r = res; const v = { yaw: -0.06, pitch: 0, dist: 12.5, elev: 0.03, swing: 0, tx: 0.1, ty: 0, tz: 0, sx: 0 }; const go = () => look(r.w, v, 1.15); go(); r.w.jump(); r.w.each = (t, d) => r.step(d); set(); on(window, "resize", go);
  }).catch(fail);

  if (page === "atelier") {
    const f = $("[data-book]"), d = new Date(), days = []; for (let i = 1; days.length < 8 && i < 30; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() > 1) days.push(x); }
    $("[data-days]").innerHTML = days.map((x, i) => `<label><input type="radio" name="day" value="${x.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}"${i ? "" : " checked"}><span><small>${x.toLocaleDateString("en-GB", { weekday: "short" })}</small><b>${x.getDate()}</b><small>${x.toLocaleDateString("en-GB", { month: "short" })}</small></span></label>`).join("");
    on(f, "submit", (e) => { e.preventDefault(); const g = (n) => f.querySelector(`[name=${n}]:checked`).value; f.querySelector("[role=status]").textContent = `${g("why")} on ${g("day")} at ${g("when")}, ${f.name.value.trim().split(" ")[0]}. This is a concept site, so nothing was sent and the bench is not really kept.`; });
  }
  void still;
}

export function motion({ root, page, gsap, SplitText }) {
  const all = (s) => gsap.utils.toArray(s, root);
  if (page !== "home") { const h = root.querySelector("h1"); if (h) { const s = SplitText.create(h, { type: "words,lines", mask: "lines" }); gsap.from(s.words, { yPercent: 110, duration: 1.1, stagger: 0.06, ease: "expo.out", delay: 0.1, onComplete: () => s.revert() }); } }
  else gsap.from(".ch-hero > div > *", { y: 30, opacity: 0, duration: 1.2, stagger: 0.1, ease: "expo.out", delay: 0.25, clearProps: "all" });
  all(".specs dl > div").forEach((el, i) => gsap.from(el, { y: 40, opacity: 0, duration: 1, delay: (i % 3) * 0.08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%" } }));
  all(".doors a img, .pics img").forEach((el) => gsap.from(el, { clipPath: "inset(14% 10% 14% 10%)", scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top 96%", end: "top 40%", scrub: 0.6 } }));
  all(".care article").forEach((el, i) => gsap.from(el, { y: 30, opacity: 0, duration: 0.9, delay: (i % 3) * 0.07, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%" } }));
  gsap.from(".bye", { yPercent: 40, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".sv-foot", start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
}
