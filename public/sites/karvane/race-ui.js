/* The race page: menu, instruments, hands on the wheel, and the result sheet. */
import { circuit, MAPS } from "./physics.js";

const PAINT = { dawn: "Dawn Red", night: "Last Night", fog: "Sea Fog", salt: "Salt", pine: "Wet Pine", ember: "Ember", slate: "Blue Hour", brass: "First Light" }, CAR = { one: "Karvane One", aperta: "Karvane Aperta", corsa: "Karvane Corsa" };
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th"], clock = (t) => (t ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}` : "–"), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const KEYS = { ArrowUp: "gas", KeyW: "gas", ArrowDown: "brake", KeyS: "brake", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "hand" };

/** The road as a line, seen from above, fitted into a square of 100. */
function outline(id) {
  const T = circuit(id), xs = [...T.x], zs = [...T.z], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), k = 88 / Math.max(x1 - x0, z1 - z0), ox = 50 - ((x0 + x1) / 2) * k, oz = 50 - ((z0 + z1) / 2) * k;
  // Seen from above with left on the left, so the map turns the way the wheel does
  const at = (x, z) => [100 - (x * k + ox), 100 - (z * k + oz)]; let d = ""; for (let i = 0; i < T.N; i += 3) { const [a, b] = at(T.x[i], T.z[i]); d += `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`; }
  return { T, at, d: `${d}Z` };
}

/** The city seen from above, north at the top. On the menu all of it, in the corner of the screen only the streets around you. */
async function plan() {
  const J = await (await fetch("/sites/karvane/city.json")).json(), all = J.roads.flatMap((r) => r.p), x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), z0 = Math.min(...all.map((p) => p[1])), z1 = Math.max(...all.map((p) => p[1])), k = 96 / Math.max(x1 - x0, z1 - z0), ox = 50 - ((x0 + x1) / 2) * k, oz = 50 - ((z0 + z1) / 2) * k, draw = (f, n) => J.roads.map((r) => r.p.map(([a, b], i) => `${i ? "L" : "M"}${f(a, 0).toFixed(n)} ${f(b, 1).toFixed(n)}`).join("")).join("");
  return { free: true, d: draw((v, z) => v * k + (z ? oz : ox), 1), near: draw((v) => v, 0), places: J.places };
}

export function raceUI({ root, box, read, progress, fail, signal }) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], on = (el, t, f, o) => el?.addEventListener(t, f, { signal, ...o });
  const area = $("[data-race]"), kv = $(".kv"), f = $("[data-grid]"), build = read(), maps = { hill: outline("hill"), harbour: outline("harbour"), city: { free: true, d: "", near: "" } }, coarse = matchMedia("(pointer: coarse)").matches;
  const bests = () => { try { return JSON.parse(localStorage.getItem("karvane-best")) || {}; } catch { return {}; } }, val = (n) => f.querySelector(`[name="${n}"]:checked`)?.value;
  for (const id of Object.keys(maps)) all(`[data-road="${id}"]`).forEach((p) => p.setAttribute("d", maps[id].d));
  plan().then((m) => { maps.city = m; all('[data-road="city"]').forEach((p) => { p.removeAttribute("pathLength"); p.setAttribute("d", m.d); }); if (api?.map === "city") paint(); }).catch(() => {});
  $("[data-car]").textContent = `${CAR[build.m] || CAR.one} in ${PAINT[build.p] || PAINT.dawn}${build.f && build.f !== "gloss" ? `, ${build.f}` : ""}`;
  const roaming = () => Boolean(MAPS[val("map")]?.free), suit = () => { const y = roaming(); area.classList.toggle("free", y); for (const n of ["laps", "level", "aid", "guide"]) all(`[data-grid] [name="${n}"]`).forEach((i) => (i.disabled = y)); $("[data-grid] h1").textContent = y ? "The city" : "The race"; $(".hud dt").textContent = y ? "Out for" : "Race"; all(".hud dt")[1].textContent = y ? "Fuel" : "This lap"; $(".place span").textContent = y ? "places found" : "of 5"; $(".halt p").textContent = y ? "Take your time. The streets are not going anywhere." : "Take your time. They are waiting too."; };
  const asked = new URLSearchParams(location.search).get("map"); if (MAPS[asked]) f.querySelector(`[name="map"][value="${asked}"]`).checked = true; suit();
  const showBest = () => all("[data-best]").forEach((e) => { const b = bests()[e.dataset.best]; e.textContent = e.dataset.best === "city" ? "No laps, no clock" : b ? `Your best lap ${clock(b)}` : "No lap yet"; }); showBest();

  const word = $("[data-stageword]"), STAGES = [[0, "Opening the garage"], [0.2, "Rolling your car out"], [0.42, "Laying the road"], [0.55, "Planting the trees"], [0.7, "Warming the tyres"], [0.9, "Waking the other four"]]; let queued = false, at = 0;
  const loading = (k) => { at = Math.max(at, k); area.style.setProperty("--load", at.toFixed(3)); const n = Math.round(at * 100); word.textContent = at >= 1 ? "" : `${STAGES.filter((s) => at >= s[0]).at(-1)[1]}, ${n}%`; if (queued) $("[data-startword]").textContent = `Starting at 100. Now ${n}`; progress(k); };
  let api = null, mode = "wait", dots = [], last = {}, raceBest = 0, newBest = false, noteAt = 0;
  const set = (key, el, v) => { if (last[key] !== v) { last[key] = v; el.textContent = v; } };
  const go = (m) => { mode = m; area.classList.remove("looking"); if (m !== "race") area.classList.remove("crossed"); area.dataset.mode = m; const busy = m === "count" || m === "race"; kv.classList.toggle("racing", m !== "menu" && m !== "wait"); document.documentElement.style.overflow = busy || m === "pause" ? "hidden" : ""; $(".grid-menu").inert = m !== "menu"; $(".halt").inert = m !== "pause"; $(".sheet").inert = m !== "done"; };
  signal.addEventListener("abort", () => { document.documentElement.style.overflow = ""; });
  const note = (t, ms = 1800) => { const n = $("[data-say]"); n.textContent = t; n.classList.add("on"); noteAt = performance.now() + ms; };

  const H = { pos: $("[data-pos]"), of: $("[data-lap]"), time: $("[data-time]"), lapT: $("[data-laptime]"), v: $("[data-v]"), gap: $("[data-gap]"), bar: $("[data-bar]"), count: $("[data-count]"), mini: $("[data-mini]") };
  const hud = {
    get map() { return val("map"); }, get time() { return val("time"); },
    count(n) { all("[data-count] i").forEach((l, i) => l.classList.toggle("lit", n > i && n < 6)); if (n === 6) { go("race"); note(api.R.free ? "Keep left" : "Go", api.R.free ? 2000 : 1000); } },
    place(name, n, of) { note(name, 2600); set("pos", H.pos, n); if (n === of) setTimeout(() => note("That is all of it", 3200), 2900); }, splash() { note("Out of the water", 2200); }, fuel(w) { note({ start: "Filling up", full: "Full tank", stop: "Nozzle back" }[w], w === "start" ? 4600 : 1800); },
    lap(c, t) { const first = !raceBest, better = first || t < raceBest; if (better) raceBest = t; const b = bests(), m = api.map; if (!b[m] || t < b[m]) { b[m] = t; newBest = true; try { localStorage.setItem("karvane-best", JSON.stringify(b)); } catch { /* private window */ } note(`${clock(t)}. Your best here`, 2600); } else note(clock(t), 2200); if (!c.finish && c.lap === api.R.laps - 1 && c.lap) setTimeout(() => mode === "race" && note("Last lap"), 2400); },
    finish() { note(api.R.me === api.R.order[0] ? "You won" : `${ORD[place(api.R)]}`, 2600); setTimeout(() => { if (mode === "race") sheet(); }, 4600); area.classList.add("crossed"); setTimeout(() => area.classList.remove("crossed"), 2600); },
    frame(R, state, d) {
      if (!api) return;
      const me = R.me; set("v", H.v, Math.abs(Math.round(me.fwd * 3.6))); const p = clamp(Math.abs(me.fwd) / 92); if (Math.abs(p - (last.p || 0)) > 0.002) { last.p = p; H.bar.style.transform = `scaleX(${p.toFixed(3)})`; }
      if (R.free) { last.n = (last.n || 0) + 1; set("pos", H.pos, R.met.size); if (!(last.n % 6)) { const T = R.T, i = T.close(me.x, me.z), on = i >= 0 ? T.roads[T.road[i]].n : ""; set("time", H.time, `${Math.floor(R.time / 60)}:${String(Math.floor(R.time % 60)).padStart(2, "0")}`); set("lap", H.of, on || "In the trees"); set("lt", H.lapT, R.pump && me.speed > 1.2 ? "Stop to fill" : `${Math.ceil(R.fuel * 100)}%`); const next = maps.city.places?.filter((p) => !R.met.has(p[0])).map((p) => [p[0], Math.hypot(p[1] - me.x, p[2] - me.z)]).sort((a, b) => a[1] - b[1])[0]; set("gap", H.gap, next ? `Next: ${next[0]}, ${next[1] < 950 ? `${Math.round(next[1] / 50) * 50} m` : `${(next[1] / 1000).toFixed(1)} km`}` : ""); } mapAt(R, me); return rest(R, me, d); }
      set("pos", H.pos, place(R)); set("lap", H.of, `Lap ${clamp(me.lap + 1, 1, R.laps)} of ${R.laps}`); if (!((last.n = (last.n || 0) + 1) % 5)) { set("time", H.time, clock(me.finish || R.time || 0.0001)); set("lt", H.lapT, clock(me.finish ? me.best : R.time - me.lapAt || 0.0001)); }
      if (last.n % 5) { dotsAt(R); return rest(R, me, d); }
      const i = R.order.indexOf(me), a = R.order[i - 1], b = R.order[i + 1], dist = (o) => Math.abs(o.done - me.done) * R.T.ds / Math.max(12, me.speed); set("gap", H.gap, state !== "race" || me.finish ? "" : a ? `${a.name}, ${dist(a).toFixed(1)} s ahead` : b ? `${b.name}, ${dist(b).toFixed(1)} s behind` : "");
      dotsAt(R); rest(R, me, d);
    },
  };
  const dotsAt = (R) => { if (last.n % 3) return; const S = coarse ? 84 : 132; R.cars.forEach((c, n) => { const [x, y] = maps[api.map].at(c.x, c.z); dots[n].style.transform = `translate(${(x * S / 100).toFixed(1)}px,${(y * S / 100).toFixed(1)}px)`; }); };
  const SPAN = 420, mapAt = (R, me) => { if (last.n % 3) return; H.mini.firstElementChild.setAttribute("viewBox", `${(me.x - SPAN / 2).toFixed(1)} ${(me.z - SPAN / 2).toFixed(1)} ${SPAN} ${SPAN}`); const S = H.mini.clientWidth; R.cars.forEach((c, n) => { const u = ((c.x - me.x) / SPAN + 0.5) * S, v = ((c.z - me.z) / SPAN + 0.5) * S; dots[n].style.transform = `translate(${u.toFixed(1)}px,${v.toFixed(1)}px)${n ? "" : ` rotate(${(180 - (me.h * 180) / Math.PI).toFixed(0)}deg)`}`; dots[n].style.opacity = u < 0 || v < 0 || u > S || v > S ? 0 : 1; }); };
  const rest = (R, me, d) => {
      if (me.wrong > 0.9) note("Wrong way", 400); else if (me.speed < 1.5 && R.time > 4 && !me.finish && (last.stuck = (last.stuck || 0) + d) > 2.4) note(coarse ? "Stuck? Tap Back on the road" : "Stuck? Press R", 500); else if (me.speed > 3) last.stuck = 0;
      if (noteAt && performance.now() > noteAt) { noteAt = 0; $("[data-say]").classList.remove("on"); }
  };
  const place = (R) => R.order.indexOf(R.me) + 1;
  const sheet = () => {
    const R = api.R, me = R.me, n = place(R), lead = R.order[0], left = (c) => (R.laps * R.T.N - c.done) * R.T.ds / 46;
    { const st = api.stats, put = (k, v) => { $(`[data-f="${k}"]`).textContent = v; }; $("[data-finpos]").textContent = n; $("[data-finord]").textContent = ORD[n].slice(1); put("time", clock(me.finish)); put("lap", clock(me.best)); put("top", `${Math.round(st.top * 3.6)} km/h`); put("won", Math.max(0, st.from - n)); put("hits", st.hits || "None"); area.dataset.place = n; }
    $("[data-result]").innerHTML = n === 1 ? "First home" : n < 4 ? `${ORD[n]}, with<br>something left` : n === 4 ? "Fourth. There<br>was traffic" : "Last, but<br>warm";
    $("[data-tip]").textContent = newBest ? `${clock(api.R.me.best)} is your best lap on ${MAPS[api.map].name} so far. It is saved on this device.` : me.hurt > 60 ? "The car needs a panel beater and a lie down. Brake a little earlier and keep the corners." : n === 1 ? "Try it again with harder rivals, or the other road." : "The line on the road turns red where you should be slowing down. Believe it once and see.";
    $("[data-table]").innerHTML = R.order.map((c, i) => { const end = c.finish || R.time + left(c), gap = end - (lead.finish || end); return `<tr style="--n:${i}"${c === me ? ' class="me"' : ""}><td>${i + 1}</td><th scope="row"><i style="background:${c.colour}"></i>${c.name}</th><td>${i ? `+${gap.toFixed(2)}${c.finish ? "" : "*"}` : clock(c.finish)}</td><td>${clock(c.best)}</td></tr>`; }).join(""); $("[data-est]").hidden = R.order.every((c) => c.finish);
    showBest(); go("done"); api.sound.hush(); all(".sheet button")[0].focus({ preventScroll: true });
  };
  const opts = () => ({ laps: +val("laps"), level: +val("level"), time: val("time"), damage: f.damage.checked, aid: f.aid.checked });
  const start = () => { if (!api) { queued = true; loading(at); return; } scrollTo(0, 0); Object.keys(KEYS).forEach((k) => (api.keys[KEYS[k]] = 0)); raceBest = 0; newBest = false; last = {}; api.keys.auto = coarse; paint(); go("count"); document.activeElement?.blur(); all("[data-count] i").forEach((l) => l.classList.remove("lit")); api.start(); colours(); };
  const colours = () => { dots.forEach((d, i) => { d.style.background = api.R.cars[i].colour; }); };
  const paint = () => { const m = maps[api.map]; H.mini.classList.toggle("plan", Boolean(m.free)); if (!m.free) { H.mini.firstElementChild.setAttribute("viewBox", "0 0 100 100"); dots.forEach((d) => (d.style.opacity = 1)); } H.mini.querySelector("path").setAttribute("d", m.near || m.d); };
  const pick = async () => { suit(); if (!api) return; const m = val("map"); if (api.map !== m || api.time !== val("time")) { area.classList.add("turning"); word.textContent = api.map !== m && m === "city" ? "Building the city" : "Changing the road"; await new Promise((r) => setTimeout(r, 260)); } await api.prepare(m, opts()); paint(); area.classList.remove("turning"); word.textContent = ""; };
  const pause = (y) => { if (!api) return; if (y && (mode === "race" || mode === "count")) { api.was = mode; api.pause(true); go("pause"); $(".halt button").focus({ preventScroll: true }); } else if (!y && mode === "pause") { api.pause(false); go(api.was); document.activeElement?.blur(); } };
  const menu = () => { api.stop(); pick(); go("menu"); };
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else (area.requestFullscreen || area.webkitRequestFullscreen)?.call(area)?.catch?.(() => {}); };

  on(f, "change", (e) => { if (["map", "laps", "level", "time", "damage", "aid"].includes(e.target.name)) pick(); if (e.target.name === "sound") api?.sound.mute(!e.target.checked); if (e.target.name === "guide") api?.guide(e.target.checked); });
  on(f, "submit", (e) => { e.preventDefault(); start(); });
  const acts = { full, pause: () => pause(mode !== "pause"), again: start, menu, view: () => note(api.view()), reset: () => { if (api.reset()) note("Back on the road", 900); }, other: () => { const o = val("map") === "hill" ? "harbour" : "hill"; f.querySelector(`[name="map"][value="${o}"]`).checked = true; menu(); }, look: () => area.classList.toggle("looking"), sound: () => { f.sound.checked = !f.sound.checked; api.sound.mute(!f.sound.checked); all("[data-act=sound]").forEach((b) => (b.textContent = f.sound.checked ? "Sound on" : "Sound off")); } };
  on(area, "click", (e) => { const b = e.target.closest("[data-act]"); if (b && api) { acts[b.dataset.act](); if (mode === "race" || mode === "count") b.blur(); } });
  all("[data-go-map]").forEach((b) => on(b, "click", () => { f.querySelector(`[name="map"][value="${b.dataset.goMap}"]`).checked = true; pick(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }));
  if (!area.requestFullscreen && !area.webkitRequestFullscreen) all("[data-act=full]").forEach((b) => b.remove());
  on(document, "fullscreenchange", () => { const y = document.fullscreenElement === area; area.classList.toggle("wide", y); all("[data-act=full]").forEach((b) => (b.textContent = y ? "Leave full screen" : "Full screen")); if (!y) pause(true); });

  const typing = (e) => e.target.matches?.("input,select,textarea") && mode === "menu";
  on(window, "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return; const k = KEYS[e.code], live = mode === "race" || mode === "count";
    if (live && k) { e.preventDefault(); api.keys[k] = 1; return; } if (e.repeat) return;
    if (e.code === "KeyF" && mode !== "wait") full(); else if ((e.code === "KeyP" || e.code === "Escape") && (live || mode === "pause")) pause(mode !== "pause"); else if (live && e.code === "KeyC") acts.view(); else if (live && /^Digit[1-7]$/.test(e.code)) note(api.view(+e.code.slice(5) - 1)); else if (live && e.code === "KeyB") api.back(true); else if (live && e.code === "KeyR") acts.reset(); else if (e.code === "KeyM" && mode !== "wait") acts.sound();
  }, { capture: true });
  on(window, "keyup", (e) => { const k = KEYS[e.code]; if (k && api) api.keys[k] = 0; if (e.code === "KeyB") api?.back(false); }); on(window, "blur", () => { if (api) for (const k of ["gas", "brake", "left", "right", "hand"]) api.keys[k] = 0; pause(true); }); on(document, "visibilitychange", () => document.hidden && pause(true));
  on(area, "wheel", (e) => { if (mode !== "menu" && mode !== "wait" && mode !== "done") e.preventDefault(); }, { passive: false });
  all("[data-hold]").forEach((b) => { const k = b.dataset.hold, up = () => { if (api) api.keys[k] = 0; b.classList.remove("down"); }; on(b, "pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (api) api.keys[k] = 1; b.classList.add("down"); }); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) on(b, t, up); on(b, "contextmenu", (e) => e.preventDefault()); });
  if (coarse) area.classList.add("touch");
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(true); }, { threshold: 0.2 }).observe(area);
  dots = [0, 1, 2, 3, 4].map((i) => { const d = document.createElement("i"); if (!i) d.className = "me"; H.mini.append(d); return d; }); dots.reverse().forEach((d) => H.mini.append(d)); dots.reverse();

  import("./race.js").then(async ({ game }) => { const made = await game(box, { signal, progress: loading, build, hud }); api = made; if (!api) return fail(); window.karvaneRace = api; await api.prepare(val("map"), opts()); loading(1); suit(); area.classList.remove("loading"); $("[data-startword]").textContent = "Start"; if (signal.aborted) return; paint(); colours(); box.dataset.three = "ready"; if (queued) start(); setTimeout(() => !signal.aborted && !navigator.connection?.saveData && api.warm(), 600); }).catch((e) => { console.error(e); fail(); });
  area.classList.add("loading"); go("menu"); loading(0.02);
}
