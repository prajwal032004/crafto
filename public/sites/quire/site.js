/* Quire. A laptop on a desk that opens as you scroll, a screen you can use, the parts it is made of, and a build of your own. */
const BOOK = "/sites/quire/book.js", LAB = "/sites/quire/lab.js", OS = "/sites/quire/os.js", KIT = "/lib/three-kit.js", BUILD = "quire-build";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k, swing = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }), inr = (n) => rupees.format(n), emi = (n) => inr(Math.ceil(n / 12));
const fonts = () => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
const codeOf = (ch) => (ch === " " ? "Space" : /[a-z]/i.test(ch) ? `Key${ch.toUpperCase()}` : /\d/.test(ch) ? `Digit${ch}` : { ".": "Period", ",": "Comma", "-": "Minus" }[ch]);

/** A camera that orbits a point: turn, tilt, distance, and where the subject sits in the frame. */
function aim(THREE, camera, s, wide) {
  const tall = Math.max(1, 1.3 / wide) ** 0.92, dist = s.dist * tall, cp = Math.cos(s.pitch), t = new THREE.Vector3(s.tx, s.ty, s.tz);
  const pos = new THREE.Vector3(Math.sin(s.yaw) * cp, Math.sin(s.pitch), Math.cos(s.yaw) * cp).multiplyScalar(dist).add(t);
  camera.up.set(0, 1, 0); camera.position.copy(pos); camera.lookAt(t);
  const half = Math.tan((camera.fov * Math.PI) / 360) * dist, right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const ox = wide > 1.05 ? s.ox ?? 0 : 0, oy = wide > 1.05 ? 0 : s.oy ?? 0.2;
  camera.position.addScaledVector(right, -ox * half * wide).addScaledVector(up, -oy * half); camera.updateMatrixWorld();
}

/** The desk and the lighting every page shares. Resolves to null without WebGL. */
async function scene(box, { signal, progress, props = true }) {
  performance.mark("q-in"); const B = await import(BOOK); performance.mark("q-mods"); const S = B.stage(box, { signal, progress, fov: 30, tone: B.THREE.NeutralToneMapping, exposure: 1.02 }); if (!S) return null;
  S.camera.near = 0.01; S.camera.far = 14; S.camera.updateProjectionMatrix(); S.least = 0.6;
  const [, room] = await Promise.all([fonts(), B.desk(S, { props })]); performance.mark("q-desk"); if (signal.aborted) return null; return { B, S, room, THREE: B.THREE };
}

import { tour } from "../tour.js";

export function controls({ root, page, signal }) {
  if (page === "home") tour(root.querySelector("[data-story]"), ["Book 14","Hinge","Keyboard","Ports","Profile","Colour","Desktop"], signal);
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, t, f, o = {}) => el?.addEventListener(t, f, { signal, ...o });
  const box = $("[data-stage]"), load = $("[data-load]"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progress = (k) => { const n = Math.round(k * 100); if (load && n > +load.textContent) load.textContent = n; }, fail = (e) => { if (e) console.warn(e); if (box) box.dataset.three = "none"; };

  /* The bar goes solid once the page under it is writing, not the desk. */
  { const top = $(".qr-top"), first = $("[data-story]"), bar = () => top.classList.toggle("solid", first ? first.getBoundingClientRect().bottom < 110 : scrollY > 8); on(window, "scroll", bar, { passive: true }); bar(); }
  const lab = page === "home" ? import(LAB) : null; lab?.then((m) => { if (!signal.aborted) m.labs({ root, signal, calm }); }).catch(console.warn);

  /* ---------------- Home: the story, then the laptop in your hands ---------------- */
  if (page === "home") (async () => {
    const R = await scene(box, { signal, progress }); if (!R) return fail(); const { B, S, room, THREE } = R, [{ os, wallpaper }, { turn }] = await Promise.all([import(OS), import(KIT)]);
    const saved = read(BUILD, {}), b = B.book({ finish: saved.finish || "paper", layout: saved.layout || "us" }); S.scene.add(b.group); if (saved.engrave) b.engrave(saved.engrave);
    const under = B.patch(0.46, 0.36, 0.6, "30,20,10"); under.position.y = 0.0006; S.scene.add(under);
    const qr = $(".qr") || root.firstElementChild, sec = $("[data-story]"), arts = all("[data-ch]"), wrap = document.createElement("div"), inner = document.createElement("div"); wrap.className = "q-screen"; wrap.append(inner);
    let keysLevel = 0.5, using = 0, goal = 0, phone = null;
    const sys = os(inner, { signal, onkey: (c, d) => { b.press(c, d); S.dirty = true; }, onset: (k, v) => { if (k === "paper") b.paper(wallpaper(v, 1024, 643)); if (k === "bright") b.screenMat.color.setScalar(0.86 * v); if (k === "keys") keysLevel = v; S.dirty = true; } });
    const glass = B.glassLayer(S, b, wrap, { signal }); performance.mark("q-book");
    on(wrap, "pointerdown", (e) => e.stopPropagation());
    /* A click (not a drag) on the screen goes in. */
    const ray = new THREE.Raycaster(), tap = new THREE.Vector2(); let down = null;
    on(box, "pointerdown", (e) => { down = [e.clientX, e.clientY]; }); on(box, "pointerup", (e) => { if (!down || goal || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = box.getBoundingClientRect(); tap.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(tap, S.camera); if (b.angle > 1.2 && ray.intersectObject(b.face, false).length) use(true); down = null; });

    /* Seven shots, one per chapter. Lid in radians, distances in metres. */
    const SHOTS = [
      { lid: 0, tx: 0, ty: 0.008, tz: 0.0, yaw: 0.58, pitch: 0.5, dist: 1.02, ox: 0.32, oy: 0.22 },
      { lid: 1.93, tx: 0, ty: 0.08, tz: -0.03, yaw: 0.42, pitch: 0.22, dist: 0.98, ox: 0.3, oy: 0.25 },
      { lid: 1.93, tx: 0.035, ty: 0.004, tz: -0.035, yaw: 0.2, pitch: 0.66, dist: 0.3, ox: 0.25, oy: 0.25 },
      { lid: 1.72, tx: -0.156, ty: 0.007, tz: -0.06, yaw: -1.2, pitch: 0.17, dist: 0.27, ox: 0.22, oy: 0.2 },
      { lid: 0, tx: 0.02, ty: 0.008, tz: 0.11, yaw: 0.06, pitch: 0.055, dist: 0.6, ox: 0.26, oy: 0.12 },
      { lid: 0, tx: 0, ty: 0.01, tz: 0.0, yaw: 0.34, pitch: 0.98, dist: 0.72, ox: 0.34, oy: 0.3 },
      { lid: 1.9, tx: 0, ty: 0.1, tz: -0.05, yaw: -0.12, pitch: 0.12, dist: 0.95, ox: 0.28, oy: 0.25 },
    ];
    const hand = turn(box, { signal, low: -0.3, high: 0.55, left: -1.1, right: 1.1, onhold: () => $("[data-drag]")?.classList.add("gone") });
    let p = 0, last = -1, idle = 0, typed = "", demo = 0, dk = 0; const typedEl = $("[data-typed]"), dim = $("[data-dim]");
    /* Evening falls when the story reaches the keys, so their light can be seen. The lamp switch overrules it. */
    let byLamp = false; const dusk = (y) => { lamp.setAttribute("aria-pressed", y); room.day.want = y ? 0 : 1; qr.classList.toggle("q-eve", y); S.dirty = true; }, lamp = $("[data-lamp]"), mood = () => { if (!byLamp) dusk(last === 2); };
    let keepY = 0; const place = () => { if (goal) return; const r = sec.getBoundingClientRect(); p = clamp(-r.top / Math.max(1, r.height - innerHeight)) * (arts.length - 1); const n = Math.round(p); if (n !== last) { last = n; hand.toYaw = hand.toPitch = 0; mood(); } S.dirty = true; };
    on(window, "scroll", place, { passive: true }); on(window, "resize", place); place();
    const cur = { ...SHOTS[0], yaw: SHOTS[0].yaw + (calm ? 0 : 0.5), dist: SHOTS[0].dist * (calm ? 1 : 1.25) }, want = {}, story = new THREE.PerspectiveCamera(S.camera.fov), from = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, n = new THREE.Vector3(), c = new THREE.Vector3(), v = new THREE.Vector3();

    /** Into the screen and out again. On a phone the screen then takes over the whole page. */
    const small = () => S.wide < 0.95 || S.w < 640;
    function use(yes) {
      if (!!goal === yes) return; goal = yes ? 1 : 0; if (yes) keepY = scrollY; qr.classList.toggle("q-in", yes); document.documentElement.classList.toggle("q-lock", yes); if (!yes) scrollTo(0, keepY); $("[data-using]").hidden = !yes; wrap.classList.toggle("live", yes);
      if (yes) { sys.unlock(); sys.sleep(false); setTimeout(() => { if (goal && small()) phoneOn(); else if (goal) sys.focus(); }, calm ? 0 : 1100); } else { phoneOff(); $("[data-use]")?.focus({ preventScroll: true }); }
      S.dirty = true;
    }
    const phoneOn = () => { if (phone) return; phone = document.createElement("div"); phone.className = "q-phone"; const back = document.createElement("button"); back.type = "button"; back.className = "q-go"; back.innerHTML = "<span>Step back</span>"; back.onclick = () => use(false); phone.append(back, inner); inner.classList.add("qo-phone"); qr.append(phone); requestAnimationFrame(() => phone.classList.add("on")); sys.focus(); };
    const phoneOff = () => { if (!phone) return; inner.classList.remove("qo-phone"); wrap.append(inner); phone.remove(); phone = null; };
    all("[data-use]").forEach((x) => on(x, "click", () => use(true))); on($("[data-leave]"), "click", () => use(false));
    on(window, "keydown", (e) => { if (e.key === "Escape" && goal) { use(false); return; } if (e.repeat) return; if (b.press(e.code, true)) { idle = 0; S.dirty = true; } if (!mine(e)) return; if (e.key === " " && !e.target.closest?.("button,a")) e.preventDefault(); typed = (typed + e.key).slice(-28); typedEl.textContent = typed; tap2?.(rowX[e.key.toLowerCase()] ?? 0.5); const now = performance.now(); if (now - (beats.at(-1) ?? now) > 4000) beats = []; beats.push(now); if (beats.length > 60) beats.shift(); if (beats.length > 7) wpm.textContent = `${Math.round(((beats.length - 1) / 5) / ((now - beats[0]) / 60000))} words a minute`; });
    on(window, "keyup", (e) => { b.press(e.code, false); if (tap2 && mine(e)) tap2(rowX[e.key.toLowerCase()] ?? 0.5, true); S.dirty = true; });
    const paints = all("[data-paint]"), paintTo = (id) => { b.paint(id); paints.forEach((x) => x.setAttribute("aria-checked", x.dataset.paint === id)); S.dirty = true; };
    paints.forEach((x) => on(x, "click", () => { paintTo(x.dataset.paint); save(BUILD, { ...read(BUILD, {}), finish: x.dataset.paint }); }));
    on(lamp, "click", () => { byLamp = true; dusk(lamp.getAttribute("aria-pressed") !== "true"); });
    const cut = $("[data-cut]"); if (saved.engrave) cut.value = saved.engrave; on(cut, "input", () => { b.engrave(cut.value.trim()); save(BUILD, { ...read(BUILD, {}), engrave: cut.value.trim() }); S.dirty = true; });
    /* Key sounds and a word count, both yours to ignore. */
    const clackBtn = $("[data-clack]"), wpm = $("[data-wpm]"), rowX = {}; "qwertyuiop".split("").forEach((c, i) => (rowX[c] = i / 9)); "asdfghjkl".split("").forEach((c, i) => (rowX[c] = i / 8)); "zxcvbnm".split("").forEach((c, i) => (rowX[c] = (i + 1) / 9)); let tap2 = null, beats = [];
    on(clackBtn, "click", async () => { const y = clackBtn.getAttribute("aria-pressed") !== "true"; clackBtn.setAttribute("aria-pressed", y); tap2 = y ? (await lab).clack : null; tap2?.(0.5); });
    const mine = (e) => last === 2 && !goal && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.("input,textarea,select") && sec.getBoundingClientRect().bottom > innerHeight;
    /* The desk leans a little towards the pointer. */
    const lean = { x: 0, y: 0, tx: 0, ty: 0 }; if (!calm && matchMedia("(pointer: fine)").matches) on(window, "pointermove", (e) => { lean.tx = e.clientX / innerWidth - 0.5; lean.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    on(document, "visibilitychange", () => sys.sleep(document.hidden && !goal));

    S.frame = (t, d) => {
      let moved = room.day.step(d) | b.step(d) | hand.step(d);
      const i = Math.min(SHOTS.length - 2, Math.floor(p)), k = ease(clamp((p - i - 0.12) / 0.76)), A = SHOTS[i], Z = SHOTS[i + 1];
      for (const f in A) want[f] = lerp(A[f], Z[f], k);
      // Keep the lens clear of the hinge while the lid rises, then settle into the keys.
      const arc = Math.sin(Math.PI * k);
      if (i === 0 || i === 5) {
        want.pitch += arc * 0.13;
        want.dist += arc * 0.09;
        want.lid = lerp(A.lid, Z.lid, 1 - (1 - k) ** 2);
      }
      if (goal) want.lid = Math.max(want.lid, 1.9); want.yaw += hand.yaw; want.pitch += hand.pitch;
      if (!goal) { const lq = 1 - Math.exp(-3 * d); lean.x += (lean.tx - lean.x) * lq; lean.y += (lean.ty - lean.y) * lq; want.yaw -= lean.x * 0.07; want.pitch += lean.y * 0.035; if (Math.abs(lean.tx - lean.x) > 1e-3) moved = true; }
      const q = calm ? 1 : 1 - Math.exp(-4.2 * d); for (const f in want) { const s = want[f] - cur[f]; if (Math.abs(s) > 1e-5) { cur[f] += s * q; moved = true; } }
      b.open(cur.lid); story.fov = S.camera.fov; aim(THREE, story, cur, S.wide);
      const u0 = using; using = calm ? goal : clamp(using + (goal ? d : -d) / 1.15); if (using !== u0) moved = true;
      if (using > 0) {
        b.group.updateMatrixWorld(true); b.anchor.getWorldPosition(c); n.set(0, 0, 1).transformDirection(b.anchor.matrixWorld); v.set(0, 1, 0).transformDirection(b.anchor.matrixWorld);
        const half = Math.tan((S.camera.fov * Math.PI) / 360), fit = Math.max(b.sh / 2 / half, b.sw / 2 / (half * S.wide)) * 1.012, e = swing(using);
        from.p.copy(c).addScaledVector(n, fit); S.camera.up.copy(v); S.camera.position.copy(from.p); S.camera.lookAt(c); from.q.copy(S.camera.quaternion);
        S.camera.position.lerpVectors(story.position, from.p, e); S.camera.quaternion.slerpQuaternions(story.quaternion, from.q, e);
      } else { S.camera.position.copy(story.position); S.camera.quaternion.copy(story.quaternion); }
      S.camera.updateMatrixWorld();
      const seen = glass.check(); wrap.style.setProperty("--sheen", `${(cur.yaw * 40 + 50).toFixed(1)}%`);
      if (seen > 0.01 && b.angle > 1.2) sys.sleep(false); else if (seen < 0.01 && !goal) sys.sleep(true);
      const open = clamp((b.angle - 0.6) / 0.6); b.light(keysLevel * (0.12 + 0.88 * (1 - room.day.k)) * open * (last === 2 ? 1.7 : 1) + (last === 2 ? 0.05 : 0));
      /* The keyboard types by itself in its own chapter, until you take over. */
      idle += d; if (last === 2 && !goal && idle > 1.6 && !calm) { demo += d; if (demo > 0.16) { demo = 0; const s = "quire is listening ", ch = s[dk++ % s.length]; b.tap(codeOf(ch)); moved = true; } }
      /* The measurement in the profile chapter. */
      const wt = clamp(1 - Math.abs(p - 4) * 1.6); if (wt > 0.01) { const a = new THREE.Vector3(b.w / 2 + 0.008, 0, b.d / 2).project(S.camera), z = new THREE.Vector3(b.w / 2 + 0.008, b.dims.H, b.d / 2).project(S.camera); const x = ((a.x + 1) / 2) * S.w, y1 = ((1 - a.y) / 2) * S.h, y2 = ((1 - z.y) / 2) * S.h; dim.style.transform = `translate(${x}px, ${y2}px)`; dim.style.height = `${Math.max(2, y1 - y2)}px`; } dim.style.opacity = wt;
      return moved;
    };
    performance.mark("q-go"); await S.go(); performance.mark("q-ready"); box.classList.add("live");
  })().catch(fail);

  /* ---------------- Inside: taken apart, one layer at a time ---------------- */
  if (page === "inside") (async () => {
    const R = await scene(box, { signal, progress }); if (!R) return fail(); const { B, S, THREE } = R, { turn } = await import(KIT);
    const saved = read(BUILD, {}), b = B.book({ finish: saved.finish || "paper", layout: saved.layout || "us" }); S.scene.add(b.group); const under = B.patch(0.5, 0.4, 0.5, "30,20,10"); under.position.y = 0.0006; S.scene.add(under);
    const arts = all("[data-part]"), slide = $("[data-explode]"), tags = new Map(all("[data-tag]").map((t) => [t.dataset.tag, t])), hand = turn(box, { signal, yaw: 0, pitch: 0, low: -0.35, high: 0.4, left: -1.2, right: 1.2 });
    const ui = $("[data-tear-ui]"), openBtn = $("[data-tear]"), marks = $("[data-marks]"), leads = $("[data-leads]"), qr = $(".qr") || root.firstElementChild;
    let e = 0, want = 0, focus = "", byHand = false, T = null, loading = null, mode = false, zoom = 1, pick = "", hover = "";
    const P = b.parts, at = {}; for (const k of Object.keys(P)) at[k] = P[k].position.clone();
    const lift = { bottom: -0.05, top: 0.098, deck: 0.135 };
    /* The detailed insides arrive on first need: a scroll into the list, or the button. */
    const need = () => loading ??= import("/sites/quire/teardown.js").then((m) => { T = m.teardown(b, { sans: getComputedStyle(qr).getPropertyValue("--sans") || "system-ui", mono: "ui-monospace, monospace" }); P.board = T.groups.board; P.battery = T.groups.battery; for (const k of Object.keys(T.groups)) at[k] ??= T.groups[k].position.clone(); S.dirty = true; return S.renderer.compileAsync(S.scene, S.camera).catch(() => {}).then(() => T); });
    const go = () => { if (byHand || mode) return; const top = arts[0].getBoundingClientRect().top, end = arts.at(-1).getBoundingClientRect().bottom; want = clamp((innerHeight * 0.6 - top) / Math.max(1, end - top - innerHeight * 0.3)); if (want > 0.01) need(); let pick2 = ""; for (const a of arts) { const r = a.getBoundingClientRect(); if (r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.3) pick2 = a.dataset.part; } if (pick2 !== focus) { focus = pick2; arts.forEach((a) => a.classList.toggle("on", a.dataset.part === pick2)); tags.forEach((t, k) => t.classList.toggle("on", k === pick2)); } slide.value = want; S.dirty = true; };
    on(window, "scroll", go, { passive: true }); on(window, "resize", go); on(slide, "input", () => { byHand = true; need(); want = +slide.value; S.dirty = true; }); on(slide, "change", () => setTimeout(() => (byHand = false), 1200)); go();
    if ("requestIdleCallback" in window) requestIdleCallback(() => setTimeout(need, 2500), { timeout: 6000 });

    /* Open it up: a full-screen bench, free to turn and zoom, every part labelled and clickable. */
    const picker = $("[data-picker]"), card = $("[data-about]"), toolbar = $(".q-tbar");
    const title = $("[data-about-name]"), spec = $("[data-about-spec]"), description = $("[data-about-text]");
    const labels = new Map();
    const choose = (id) => {
      pick = id;
      hover = "";
      const info = T.info[id];
      picker.value = id;
      spec.textContent = info?.spec ?? "Pick a part";
      title.textContent = info?.name ?? "Twenty parts, one screwdriver.";
      description.textContent = info?.text ?? "Select a part to see what it does.";
      labels.forEach((button, key) => button.setAttribute("aria-pressed", String(key === id)));
      S.dirty = true;
    };
    const buildIndex = () => {
      if (labels.size) return;
      const banks = [0, 1].map(() => {
        const bank = document.createElement("div");
        bank.className = "q-bank";
        marks.append(bank);
        return bank;
      });
      picker.add(new Option("Choose a part", ""));
      T.order.forEach((id, i) => {
        const number = String(i + 1).padStart(2, "0");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "q-mark";
        const index = document.createElement("span");
        index.textContent = number;
        button.append(index, T.info[id].name);
        banks[Math.floor(i / Math.ceil(T.order.length / 2))].append(button);
        labels.set(id, button);
        picker.add(new Option(number + " · " + T.info[id].name, id));
        on(button, "click", () => choose(id));
        on(button, "pointerenter", () => { hover = id; S.dirty = true; });
        on(button, "pointerleave", () => { hover = ""; S.dirty = true; });
      });
      on(picker, "change", () => choose(picker.value));
    };
    const pin = box.parentElement;
    const lock = (active) => {
      qr.classList.toggle("q-tearing", active);
      document.documentElement.classList.toggle("q-lock", active);
      pin.toggleAttribute("data-lenis-prevent", active);
      openBtn.setAttribute("aria-expanded", String(active));
      openBtn.hidden = active;
      ui.hidden = !active;
    };
    const enter = async () => {
      if (mode || openBtn.disabled) return;
      openBtn.disabled = true;
      openBtn.querySelector("span").textContent = "Opening…";
      try {
        await need();
        if (signal.aborted) return;
        buildIndex();
        mode = byHand = true;
        want = zoom = 1;
        hand.toYaw = hand.toPitch = 0;
        choose("");
        lock(true);
        S.fresh?.();
        $("[data-tear-close]").focus({ preventScroll: true });
      } catch (error) {
        loading = null;
        openBtn.querySelector("span").textContent = "Retry";
        console.warn(error);
      } finally {
        openBtn.disabled = false;
        if (mode) openBtn.querySelector("span").textContent = "Open it up";
      }
    };
    const leave = () => {
      if (!mode) return;
      mode = byHand = false;
      pick = hover = "";
      hand.toYaw = hand.toPitch = 0;
      S.camera.clearViewOffset();
      lock(false);
      openBtn.focus({ preventScroll: true });
      go();
    };
    signal.addEventListener("abort", () => { if (mode) lock(false); });
    on(openBtn, "click", enter);
    on($("[data-tear-close]"), "click", leave);
    on(window, "keydown", (event) => { if (event.key === "Escape") leave(); });
    const resize = new ResizeObserver(() => { S.dirty = true; });
    resize.observe(card);
    resize.observe(toolbar);
    signal.addEventListener("abort", () => resize.disconnect());
    all("[data-zoom]").forEach((z) => on(z, "click", () => {
      const n = +z.dataset.zoom;
      zoom = n ? clamp(zoom * (n > 0 ? 0.8 : 1.25), 0.35, 1.6) : 1;
      if (!n) { hand.toYaw = hand.toPitch = 0; choose(""); }
      S.dirty = true;
    }));
    on(box, "wheel", (w) => { if (!mode) return; w.preventDefault(); zoom = clamp(zoom * Math.exp(w.deltaY * 0.0012), 0.35, 1.6); S.dirty = true; }, { passive: false });
    let pinch = 0; on(box, "touchmove", (t) => { if (!mode || t.touches.length !== 2) return; const dd = Math.hypot(t.touches[0].clientX - t.touches[1].clientX, t.touches[0].clientY - t.touches[1].clientY); if (pinch) zoom = clamp(zoom * (pinch / dd), 0.35, 1.6); pinch = dd; S.dirty = true; }, { passive: true }); on(box, "touchend", () => (pinch = 0));
    /* Picking: the ray finds a mesh, the mesh knows which part it belongs to. */
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
    const partAt = (x, y) => { if (!T) return ""; const r = box.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, S.camera); const hits = ray.intersectObject(b.base, true); for (const h of hits) { const id = h.object.userData.part; if (id && T.info[id]) return id; } return ""; };
    on(box, "pointermove", (p) => { if (!mode || p.buttons) return; const id = partAt(p.clientX, p.clientY); if (id !== hover) { hover = id; box.style.cursor = id ? "pointer" : ""; S.dirty = true; } });
    on(box, "pointerleave", () => { hover = ""; S.dirty = true; });
    on(box, "pointerdown", (p) => (downAt = [p.clientX, p.clientY])); on(box, "pointerup", (p) => { if (!mode || !downAt || Math.hypot(p.clientX - downAt[0], p.clientY - downAt[1]) > 6) return; choose(partAt(p.clientX, p.clientY)); });
    /* A thin outline box around whatever is picked or hovered. */
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: "#e2572b", transparent: true, opacity: 0.95, depthTest: false })); edge.renderOrder = 9; edge.visible = false; S.scene.add(edge);
    const bb = new THREE.Box3(), cv = new THREE.Vector3(), sz = new THREE.Vector3();

    const cam = { yaw: 0.62, pitch: 0.42, dist: 0.95, tx: 0, ty: 0.03, tz: 0, ox: -0.18, oy: 0.2 }, s = { ...cam }, w3 = new THREE.Vector3(), probe = { display: [0, 1, 0.9], lid: [0.5, 1, 0.6], deck: [0.45, 0, 0.3], top: [0.5, 0, -0.2], board: [0.1, 0, -0.3], battery: [-0.35, 0, 0.3], bottom: [-0.45, 0, 0.35] };
    // Project each layer separately so empty corners of the exploded assembly
    // don't shrink the laptop. Reserve the actual space taken by the controls.
    const place = () => {
      const camera = S.camera;
      camera.clearViewOffset();
      const bounds = new THREE.Box2();
      for (const group of [b.lid, ...Object.values(T.groups)]) {
        bb.setFromObject(group);
        if (bb.isEmpty()) continue;
        for (let corner = 0; corner < 8; corner++) {
          w3.set(corner & 1 ? bb.max.x : bb.min.x, corner & 2 ? bb.max.y : bb.min.y,
            corner & 4 ? bb.max.z : bb.min.z).project(camera);
          bounds.expandByPoint(ndc.set((w3.x + 1) * S.w / 2, (1 - w3.y) * S.h / 2));
        }
      }
      const bank = marks.firstElementChild;
      const side = bank.offsetWidth ? bank.offsetLeft + bank.offsetWidth + 12 : 12;
      const horizontal = card.offsetLeft > S.w * .55 && card.offsetWidth < S.w * .45;
      const top = toolbar.offsetTop + toolbar.offsetHeight + 10;
      const bottom = (horizontal ? S.h : card.offsetTop) - 10;
      const right = horizontal ? card.offsetLeft - 10 : S.w - side;
      const scale = Math.max(.01, Math.min(
        (right - side) / (bounds.max.x - bounds.min.x),
        (bottom - top) / (bounds.max.y - bounds.min.y)
      ) * .96 / zoom);
      camera.setViewOffset(S.w, S.h,
        (bounds.max.x + bounds.min.x - (side + right) / scale) / 2,
        (bounds.max.y + bounds.min.y - (top + bottom) / scale) / 2,
        S.w / scale, S.h / scale);
      const id = hover || pick;
      labels.forEach((el, key) => el.classList.toggle("on", key === id));
      const button = labels.get(id);
      const visible = !!button && !!bank.offsetWidth;
      leads.toggleAttribute("hidden", !visible);
      if (!visible) return;
      const bar = button.parentElement.getBoundingClientRect(), origin = ui.getBoundingClientRect();
      const row = button.getBoundingClientRect();
      const left = button.parentElement === bank;
      const x = (left ? bar.right : bar.left) - origin.left;
      const y = row.top - origin.top + row.height / 2;
      bb.setFromObject(T.groups[id]).getCenter(cv);
      cv.y = bb.max.y;
      cv.project(camera);
      const px = (cv.x + 1) * S.w / 2, py = (1 - cv.y) * S.h / 2;
      leads.setAttribute("viewBox", `0 0 ${S.w} ${S.h}`);
      leads.firstElementChild.setAttribute("points", `${x},${y} ${x + (left ? 20 : -20)},${y} ${px},${py}`);
      leads.lastElementChild.setAttribute("cx", px);
      leads.lastElementChild.setAttribute("cy", py);
    };
    S.frame = (t, d) => {
      let moved = hand.step(d) | b.step(d); const q = calm ? 1 : 1 - Math.exp(-(mode ? 2.2 : 4) * d);
      if (mode) { if (Math.abs(want - e) > 1e-4) { e += Math.sign(want - e) * Math.min(Math.abs(want - e), calm ? 1 : d / 2.6); moved = true; } } else if (Math.abs(want - e) > 1e-4) { e += (want - e) * q; moved = true; }
      const k = T ? (mode ? T.apart(e) : (T.apart(e), ease(e))) : ease(e);
      if (!T) for (const [name, y] of Object.entries(lift)) P[name] && (P[name].position.y = at[name].y + y * k);
      const kg = T ? ease(clamp(e / 0.12)) : 0; b.group.position.y = 0.065 * kg; b.open(lerp(1.92, T ? 1.75 : 1.62, k)); b.hingeAt.position.y = b.dims.F + b.dims.TOP / 2 - b.dims.F / 2 + (T ? 0.17 : 0.2) * k; b.hingeAt.position.z = -b.d / 2 + 0.0044 - (T ? 0.2 : 0.06) * k; b.panel.position.y = -0.03 * k;
      const goal = mode ? { yaw: 0.72 + hand.yaw, pitch: 0.42 + hand.pitch, dist: 1.35, tx: 0, ty: 0.2, tz: -0.1, ox: 0, oy: 0 } : { ...cam, dist: cam.dist + 0.32 * k, ty: 0.03 + 0.12 * k, tz: -0.06 * k, yaw: cam.yaw + hand.yaw, pitch: cam.pitch + hand.pitch };
      for (const f in goal) { const x = goal[f] - s[f]; if (Math.abs(x) > 1e-5) { s[f] += x * q; moved = true; } } aim(THREE, S.camera, s, S.wide); b.light(0.35 * k);
      b.group.updateMatrixWorld(true);
      const lit = mode && (hover || pick) && T?.groups[hover || pick]; edge.visible = !!lit; if (lit) { bb.setFromObject(lit); bb.getCenter(cv); bb.getSize(sz); edge.position.copy(cv); edge.scale.copy(sz).addScalar(0.003); }
      if (!mode) for (const [name, el] of tags) { const g = name === "display" ? b.panel : name === "lid" ? b.lid : P[name]; if (!g) continue; const box3 = new THREE.Box3().setFromObject(g); if (box3.isEmpty()) continue; const [fx, fy, fz] = probe[name]; w3.set(lerp(box3.min.x, box3.max.x, (fx + 1) / 2), lerp(box3.min.y, box3.max.y, fy), lerp(box3.min.z, box3.max.z, (fz + 1) / 2)).project(S.camera); el.style.transform = `translate(${((w3.x + 1) / 2) * S.w}px, ${((1 - w3.y) / 2) * S.h}px)`; el.style.opacity = clamp((k - 0.35) * 3); }
      else tags.forEach((el) => (el.style.opacity = 0));
      if (mode && (moved || S.dirty)) place();
      return moved;
    };
    performance.mark("q-go"); window.__q = { S, b, get T() { return T; }, hand }; await S.go(); performance.mark("q-ready"); box.classList.add("live");
  })().catch(fail);

  /* ---------------- Make yours: colour, size, keyboard, engraving ---------------- */
  if (page === "make") {
    const f = $("[data-build]"), sum = $("[data-sum]"); let saved = read(BUILD, null);
    /* A shared link carries the whole build. It wins over the one kept in this browser. */
    { const q = new URLSearchParams(location.search), sent = {}; for (const k of ["finish", "size", "chip", "memory", "storage", "layout", "engrave"]) if (q.has(k)) sent[k] = q.get(k).slice(0, 22); if (q.has("acc")) sent.acc = q.get("acc").split("."); if (Object.keys(sent).length) { saved = sent; history.replaceState(history.state, "", location.pathname); } }
    if (saved) for (const [k, v] of Object.entries(saved)) { const el = f.elements[k]; if (!el) continue; if (el.length) { const r = [...el].find((x) => x.value === v); if (r) r.checked = true; } else el.value = v; }
    const val = (k) => f.elements[k].value, opt = (k) => f.querySelector(`[name=${k}]:checked`), names = { paper: "Paper", pencil: "Pencil", ink: "Ink", sage: "Sage", clay: "Clay" };
    const accs = all("[name=acc]"), label = (k) => opt(k).parentElement.querySelector("b").textContent;
    for (const a of accs) a.checked = (saved?.acc || []).includes(a.value);
    let lines = [], sumAll = 0, at = 0, rollId = 0;
    /* The price counts to its new value, in the summary and in the bar that stays in view. */
    const roll = (to) => { const from = at, t0 = performance.now(), els = all("[data-total]"); cancelAnimationFrame(rollId); const step = (t) => { const k = calm || !from ? 1 : clamp((t - t0) / 450); at = Math.round(lerp(from, to, 1 - (1 - k) ** 3)); els.forEach((x) => (x.textContent = inr(at))); if (k < 1 && !signal.aborted) rollId = requestAnimationFrame(step); }; step(t0); };
    const total = () => {
      lines = [["Quire Book " + val("size"), +opt("size").dataset.price], [`${names[val("finish")]} aluminium`, 0], [label("chip"), +opt("chip").dataset.price], [`${label("memory")} memory`, +opt("memory").dataset.price], [`${label("storage")} storage`, +opt("storage").dataset.price], [`${label("layout")} keyboard`, 0]];
      if (val("engrave").trim()) lines.push([`Engraved “${val("engrave").trim()}”`, 0]);
      for (const a of accs) if (a.checked) lines.push([a.parentElement.querySelector("b").textContent, +a.dataset.price]);
      sumAll = lines.reduce((a, [, p]) => a + p, 0);
      sum.innerHTML = lines.map(([l, p]) => `<li><span>${l.replace(/</g, "&lt;")}</span><b>${p ? inr(p) : "Included"}</b></li>`).join(""); roll(sumAll); $("[data-emi] b").textContent = emi(sumAll); $("[data-finish-name]").textContent = names[val("finish")];
      save(BUILD, { finish: val("finish"), size: val("size"), chip: val("chip"), memory: val("memory"), storage: val("storage"), layout: val("layout"), engrave: val("engrave").trim(), acc: accs.filter((a) => a.checked).map((a) => a.value) });
    };
    total(); on(f, "input", total); accs.forEach((a) => on(a, "change", total));
    const bar = $("[data-stick]"), said = $("[data-share-status]"), watch = new IntersectionObserver(([e]) => { bar.classList.toggle("away", e.isIntersecting); bar.inert = e.isIntersecting; }, { threshold: 0.35 }); watch.observe($(".q-sum")); signal.addEventListener("abort", () => watch.disconnect());
    on($("[data-share]"), "click", async () => { const b = read(BUILD, {}), q = new URLSearchParams(); for (const [k, v] of Object.entries(b)) if (v && v.length) q.set(k, Array.isArray(v) ? v.join(".") : v); const url = `${location.origin}${location.pathname}?${q}`; try { await navigator.clipboard.writeText(url); said.textContent = "Link copied. It opens with this exact build."; } catch { said.textContent = url; } });
    /* The bag: four steps, a total in rupees, and a last button that is honest about what it does. */
    const bag = $("[data-bag]"), flow = $("[data-flow]"); let step = 0;
    const extra = () => +(flow.querySelector("[name=ship]:checked")?.dataset.price || 0);
    const paint = () => {
      all("[data-step]").forEach((x) => (x.hidden = +x.dataset.step !== step)); all("[data-step-dot]").forEach((x) => { x.classList.toggle("on", +x.dataset.stepDot === step); x.classList.toggle("done", +x.dataset.stepDot < step); });
      const rows = [...lines, ...(extra() ? [["Next-day delivery", extra()]] : [])], all2 = sumAll + extra(), li = ([l, p]) => `<li><span>${String(l).replace(/</g, "&lt;")}</span><b>${p ? inr(p) : "Included"}</b></li>`;
      $("[data-bag-lines]").innerHTML = lines.map(li).join(""); $("[data-bag-review]").innerHTML = rows.map(li).join("") + `<li><span>Delivery</span><b>${flow.querySelector("[name=ship]:checked + span b").textContent}</b></li><li><span>Payment</span><b>${flow.querySelector("[name=pay]:checked + span b").textContent}</b></li>`;
      $("[data-bag-total]").textContent = inr(all2); $("[data-bag-emi]").textContent = flow.elements.pay.value === "emi" ? `${emi(all2)} a month for 12 months, no interest. Fictional bank, fictional months.` : `Or ${emi(all2)} a month on no-cost EMI.`;
      $("[data-bag-back]").hidden = step === 0; $("[data-bag-next] span").textContent = step === 3 ? "Place the order" : "Continue"; $("[data-bag-status]").textContent = "";
    };
    on(f, "submit", (e) => { e.preventDefault(); step = 0; paint(); bag.showModal(); });
    on(flow, "change", paint); on($("[data-bag-back]"), "click", () => { step = Math.max(0, step - 1); paint(); }); on($("[data-bag-close]"), "click", () => bag.close());
    on($("[data-bag-next]"), "click", () => { if (step < 3) { step++; paint(); return; } $("[data-bag-status]").textContent = `Nothing was ordered. Quire is a concept by Tevanza, so your ${names[val("finish")]} Book ${val("size")} at ${$("[data-bag-total]").textContent} lives only in this browser.`; });
    on(bag, "click", (e) => { if (e.target === bag) bag.close(); });
    (async () => {
      const R = await scene(box, { signal, progress }); if (!R) return fail(); const { B, S, THREE } = R, { turn } = await import(KIT);
      const hand = turn(box, { signal, low: -0.4, high: 0.6, left: -Math.PI, right: Math.PI }); let b, size = "", lid = 1.9;
      const build = () => { if (b) { S.scene.remove(b.group); b.group.traverse((o) => { o.geometry?.dispose(); }); } size = val("size"); b = B.book({ size, finish: val("finish"), layout: val("layout") }); b.engrave(val("engrave").trim()); b.open(lid); S.scene.add(b.group); S.dirty = true; };
      build(); const under = B.patch(0.5, 0.4, 0.55, "30,20,10"); under.position.y = 0.0006; S.scene.add(under);
      const VIEWS = { front: { lid: 1.9, yaw: 0.38, pitch: 0.2, dist: 0.85, ty: 0.07, tz: -0.03 }, lid: { lid: 0, yaw: 0.25, pitch: 0.95, dist: 0.66, ty: 0, tz: 0 }, keys: { lid: 1.9, yaw: 0.12, pitch: 0.72, dist: 0.42, ty: 0, tz: -0.03 }, side: { lid: 1.65, yaw: -1.22, pitch: 0.16, dist: 0.5, ty: 0.01, tz: -0.04 } };
      let view = "front"; const s = { ...VIEWS.front, tx: 0, ox: -0.02, oy: 0.18 }; s.yaw += calm ? 0 : 0.6;
      const look = (v) => { view = v; all("[data-look]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.look === v)); hand.toYaw = hand.toPitch = 0; S.dirty = true; };
      all("[data-look]").forEach((x) => on(x, "click", () => look(x.dataset.look)));
      on(f, "input", (e) => { const n = e.target.name; if (n === "size" && val("size") !== size) build(); else if (n === "finish") b.paint(val("finish")); else if (n === "layout") { b.layout(val("layout")); look("keys"); } else if (n === "engrave") { b.engrave(val("engrave").trim()); if (view !== "lid") look("lid"); } S.dirty = true; });
      on(window, "keydown", (e) => { if (b.press(e.code, true)) S.dirty = true; }); on(window, "keyup", (e) => { b.press(e.code, false); S.dirty = true; });
      S.frame = (t, d) => {
        let moved = hand.step(d) | b.step(d); const g = VIEWS[view], q = calm ? 1 : 1 - Math.exp(-4 * d), goal = { ...g, yaw: g.yaw + hand.yaw, pitch: g.pitch + hand.pitch, dist: g.dist * (size === "16" ? 1.12 : size === "13" ? 0.95 : 1) };
        for (const k in goal) { const x = goal[k] - s[k]; if (Math.abs(x) > 1e-5) { s[k] += x * q; moved = true; } } lid = s.lid; b.open(lid); aim(THREE, S.camera, s, S.wide); b.light(view === "keys" ? 0.35 : 0.08); return moved;
      };
      await S.go(); box.classList.add("live");
      const snap = $("[data-snap]"); snap.hidden = false;
      on(snap, "click", () => { S.draw(); S.canvas.toBlob((p) => { if (!p) return; const a = document.createElement("a"), u = URL.createObjectURL(p); a.href = u; a.download = `quire-book-${val("size")}-${val("finish")}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); said.textContent = "Picture saved to your downloads."; }, "image/png"); });
    })().catch(fail);
  }

  /* ---------------- Compare: three sizes on one desk ---------------- */
  if (page === "compare") {
    const pick = (id) => { all("[data-pick]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.pick === id)); all("[data-col]").forEach((x) => x.classList.toggle("on", x.dataset.col === id)); chosen = id; if (S3) S3.dirty = true; };
    let chosen = "14", S3 = null; all("[data-pick]").forEach((x) => on(x, "click", () => pick(x.dataset.pick))); all("[data-col]").forEach((x) => on(x, "click", () => pick(x.dataset.col))); pick("14");
    /* Three questions, one size. Every answer nudges the three scores. */
    const find = $("[data-find]"), SAY = { 13: "It is the lightest, and the keyboard is the same one.", 14: "It has the better screen and eighteen hours in it, and still fits the bag.", 16: "It has the room, the faster chip and the longest battery." }, NUDGE = { lives: { bag: [3, 1, 0], both: [1, 3, 1], desk: [0, 1, 3] }, work: { write: [2, 2, 0], pictures: [0, 3, 2], film: [0, 1, 4] }, spend: { low: [4, 0, -4], mid: [1, 2, -3], open: [0, 1, 2] } };
    const answer = () => { const s = [0, 0, 0]; let n = 0; for (const [q, set] of Object.entries(NUDGE)) { const v = find.elements[q].value; if (v) { n++; set[v].forEach((x, i) => (s[i] += x)); } } if (n < 3) { $("[data-found]").hidden = true; return; } const id = ["13", "14", "16"][s.indexOf(Math.max(...s))]; $("[data-found]").hidden = false; $("[data-found-name]").textContent = `The ${id} inch.`; $("[data-found-why]").textContent = SAY[id]; $("[data-found-go]").dataset.size = id; pick(id); };
    on(find, "change", answer); on(find, "submit", (e) => e.preventDefault()); on($("[data-found-go]"), "click", (e) => save(BUILD, { ...read(BUILD, {}), size: e.currentTarget.dataset.size }));
    on($("[data-diff]"), "change", (e) => root.querySelector("table").classList.toggle("diff", e.target.checked));
    (async () => {
      const R = await scene(box, { signal, progress, props: false }); if (!R) return fail(); const { B, S, THREE } = R, { wallpaper } = await import(OS), { turn } = await import(KIT); S3 = S;
      const hand = turn(box, { signal, low: -0.3, high: 0.5, left: -1.4, right: 1.4 }), trio = [["13", -0.385, "paper", "paper"], ["14", 0, "pencil", "dune"], ["16", 0.425, "ink", "ink"]].map(([size, x, finish, paper]) => { const b = B.book({ size, finish }); b.paper(wallpaper(paper, 1024, 643)); b.open(1.9); b.group.position.x = x; S.scene.add(b.group); const sh = B.patch(b.w * 1.5, b.d * 1.6, 0.55, "30,20,10"); sh.position.set(x, 0.0006, 0); S.scene.add(sh); return { size, b, x, lift: 0 }; });
      const s = { yaw: 0, pitch: 0.3, dist: 1.5, tx: 0.02, ty: 0.07, tz: -0.04, ox: 0, oy: 0.12 }, goal = { ...s }; s.dist *= calm ? 1 : 1.3;
      S.frame = (t, d) => {
        let moved = hand.step(d); const q = calm ? 1 : 1 - Math.exp(-4 * d);
        for (const one of trio) { const w = one.size === chosen ? 1 : 0, x = w - one.lift; if (Math.abs(x) > 1e-4) { one.lift += x * q; moved = true; } one.b.group.rotation.y = hand.yaw * 0.9; one.b.group.position.z = 0.05 * ease(one.lift); one.b.light(0.25 * one.lift); }
        const narrow = S.wide < 1.1; Object.assign(goal, { yaw: hand.yaw * 0.25, pitch: 0.3 + hand.pitch, dist: narrow ? 0.62 : 1.5, tx: narrow ? trio.find((o) => o.size === chosen).x : 0.02 });
        for (const k in goal) { const x = goal[k] - s[k]; if (Math.abs(x) > 1e-5) { s[k] += x * q; moved = true; } } aim(THREE, S.camera, s, S.wide); return moved;
      };
      await S.go(); box.classList.add("live");
    })().catch(fail);
  }

  /* ---------------- Visit ---------------- */
  if (page === "visit") {
    const f = $("[data-visit]"), d = new Date(); let n = 0; const days = [];
    while (days.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() >= 2) days.push(new Date(d)); if (++n > 20) break; }
    $("[data-days]").innerHTML = days.map((x, i) => `<label><input type="radio" name="day" value="${x.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}"${i ? "" : " checked"}><span><i>${x.toLocaleDateString("en-GB", { weekday: "short" })}</i><b>${x.getDate()}</b>${x.toLocaleDateString("en-GB", { month: "short" })}</span></label>`).join("");
    on(f, "submit", (e) => {
      e.preventDefault(); const st = $("[data-status]"), name = f.elements.name.value.trim(), mail = f.elements.email;
      if (!name || !mail.value || !mail.checkValidity()) { st.textContent = !name ? "We need a name to put on the desk." : "That email address does not look finished."; (!name ? f.elements.name : mail).focus(); return; }
      st.textContent = `A desk is yours on ${f.querySelector("[name=day]:checked").value} at ${f.querySelector("[name=time]:checked").value}, ${name.split(" ")[0]}. This is a concept website, so nothing was sent and nobody is expecting you.`;
    });
  }
}

export function motion({ root, page, gsap, ScrollTrigger, SplitText, signal }) {
  const all = (s) => gsap.utils.toArray(s, root), one = (s) => root.querySelector(s);
  const words = (el) => SplitText.create(el, { type: "words", mask: "words", wordsClass: "q-w" });
  if (page === "home") {
    /* Chapters: the headline climbs out of its line, the rest follows. */
    const arts = all("[data-ch]"), sec = one("[data-story]"); sec.classList.add("cued");
    const cues = arts.map((a) => { const s = words(a.querySelector("h1,h2")), rest = [...a.firstElementChild.children].filter((x) => !/^H[12]$/.test(x.tagName)); return gsap.timeline({ paused: true }).fromTo(s.words, { yPercent: 112, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.07, ease: "expo.out" }, 0.26).fromTo(rest, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.07, ease: "power3.out" }, 0.44); });
    let now = -1; const cue = () => { const i = arts.findIndex((a) => a.classList.contains("on")); if (i === now) return; now = i; cues[i]?.restart(); };
    const watch = new MutationObserver(cue); arts.forEach((a) => watch.observe(a, { attributes: true, attributeFilter: ["class"] })); signal.addEventListener("abort", () => watch.disconnect()); cue();
    /* The desk shrinks to a picture as the page moves on. */
    gsap.fromTo(one("[data-story] .q-pin"), { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: "inset(0% 4% 9% 4% round 28px)", ease: "none", scrollTrigger: { trigger: sec, start: "bottom bottom", end: "bottom 35%", scrub: true } });
    all("[data-count]").forEach((el) => { const to = +el.dataset.count, dp = (el.dataset.count.split(".")[1] || "").length, o = { v: to ? 0 : 9 }; gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", onUpdate: () => (el.textContent = o.v.toFixed(dp)), scrollTrigger: { trigger: el, start: "top 88%", once: true } }); });
    gsap.fromTo(one("[data-glass]"), { scale: 0.72, y: 90 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: one("[data-lab]"), start: "top 85%", end: "top 8%", scrub: 0.5 } });
    all(".q-door").forEach((el) => gsap.fromTo(el.querySelector("img"), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    gsap.fromTo(all(".q-door"), { clipPath: "inset(14% 6% 14% 6% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: one(".q-doors"), start: "top 85%", end: "top 25%", scrub: 0.5 } });
    const say = one(".q-last h2"); if (say) { const s = SplitText.create(say, { type: "words" }); gsap.fromTo(s.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: say, start: "top 82%", end: "bottom 52%", scrub: 0.4 } }); }
  } else { const h = one("h1"); if (h) gsap.from(words(h).words, { yPercent: 112, rotate: 4, duration: 1.05, stagger: 0.07, ease: "expo.out", delay: 0.1 }); }
  /* Headlines further down arrive the same way, once. */
  all("[data-rise]").forEach((el) => gsap.from(words(el).words, { yPercent: 112, rotate: 3, duration: 1, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } }));
  all(".q-parts article, .q-where > div").forEach((el) => gsap.from(el, { y: 50, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
}
