/*
 * Parley: a man who answers out loud. Recordings, mouth shapes and the word matching all run in the visitor's browser.
 * Nothing here talks to a server, apart from the browser's own speech service when somebody presses the microphone.
 */
import { clock } from "/sites/parley/clock.js";

const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const TONES = ["Brisk", "Plain", "Warm"];
const at = (f) => `/sites/parley/voice/${f}`;

/* ---------- Finding the answer ---------- */
const COMMON = new Set("when long where much time light warm order today tomorrow cost price late arriving water size is there work delivery ship shipping".split(" "));
const near = (a, b) => { // one slip of the finger in a longer word still counts
  if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++off > 1) return false; if (a.length >= b.length) i++; if (b.length >= a.length) j++; } } return off + (a.length - i) + (b.length - j) <= 1;
};
/** How many letters apart two words are. */
const apart = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; } return row[b.length]; };
/** The studio and its founders, however they are spelled, and however a microphone hears them. */
const NAMES = { tevanza: [["tevanza", 2], ["keivanza", 1], ["kevanza", 1], ["tevansa", 1]], prajwal: [["prajval", 2], ["prajol", 1]], pratik: [["pratik", 1], ["prateek", 1], ["pratheek", 1], ["pratick", 1]] };
const named = (words) => { const w = words.map((x) => x.replace(/'s$/, "")), try1 = [...w, ...w.slice(1).map((x, i) => w[i] + x), ...w.slice(2).map((x, i) => w[i] + w[i + 1] + x)].map((x) => x.replace(/w/g, "v").replace(/y/g, "i")); return Object.keys(NAMES).filter((n) => try1.some((x) => x.length > 4 && x.length < 11 && NAMES[n].some(([y, d]) => x[0] === y[0] && apart(x, y) <= d))); };
/** Puts right small spelling slips, such as "captial" or "invnted", using the words the facts are made of. */
const speller = (W) => { const known = new Set(`${W.quiz.join(" ")} ${W.common.map((c) => c[1]).join(" ").replace(/\\b/g, " ")} what which where when does time date today tomorrow month year many much minus plus times divided`.toLowerCase().match(/[a-z]{3,}/g)), list = [...known].filter((w) => w.length > 2), sorted = (w) => [...w].sort().join(""); return (q) => q.replace(/[a-z]{3,}/g, (w) => { if (known.has(w)) return w; let best = w, least = w.length > 7 ? 3 : 2; for (const k of list) { if (k[0] !== w[0] || Math.abs(k.length - w.length) > 2) continue; const d = sorted(k) === sorted(w) ? 1 : apart(w, k); if (d < least || (d === least && best !== w && k.length > best.length)) { least = d; best = k; } } return best; }); };
const SHOP = /\b(you|your|yours|my|mine|i|i'm|we|us|our|me|arjun|orders?|parcels?|sell|selling|buy|price|cost|lamps?|shades?|bulbs?|heron|gift|wrap|shop|store|stock|available|deliver\w*|refund\w*|returns?|warranty|guarantee|discount)\b/;
const thinker = (W) => { let about = false, jokes = 0; const mend = speller(W); return (text, tone = 1) => {
  const q = text.toLowerCase().replace(/[’]/g, "'").trim(), words = q.replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const talk = (id) => { const c = W.chat.find((x) => x[0] === id); return { id, clip: id, mood: c[2], text: c[3], human: id === "human" }; }, says = (id) => new RegExp(W.chat.find((x) => x[0] === id)[1]).test(q);
  const score = (d) => { const has = d.words.split(" "); let n = 0; for (const w of new Set(words)) if (has.some((h) => near(w, h))) n += COMMON.has(w) ? 0.5 : 1; return n; };
  /** The time, a sum, a fact or a little small talk. None of it comes from the shop's pages, and the answer says so. */
  const everyday = (said = q) => {
    const now = clock(said.replace(/[?!]+$/g, "").trim()); if (now) return now;
    const c = W.common.find(([, m]) => m && new RegExp(m).test(said)); if (!c) return null; const x = c[0] === "c-joke" && jokes++ % 2 ? W.common.find((y) => y[0] === "c-joke2") : c;
    return { id: x[0], clip: x[0], mood: x[2], text: x[3], note: x[4] ? "General knowledge" : "", common: true };
  };
  const who = named(words), made = /who (made|built|designed|created|developed) (you|this|the (site|website|page))/.test(q);
  if (who.length || made || about) {
    const pick = (id) => { const s = W.studio.find((x) => x.id === id); about = true; return { id, clip: id, mood: s.mood, text: s.text, doc: s }; }, top = W.studio.map((s) => [score(s), s.id]).sort((a, b) => b[0] - a[0])[0];
    if (who.includes("prajwal") && who.includes("pratik")) return pick("s-founders"); if (who.includes("prajwal")) return pick("s-prajwal"); if (who.includes("pratik")) return pick("s-pratik");
    if (made) return pick("s-about"); if (who.length) return pick(/^(who|whose)\b/.test(q) && /\b(who|whose) (runs?|owns?|started|founded|is behind|are|made)/.test(q) && !/who (is|are) \S+$/.test(q) ? "s-founders" : top[0] >= 0.5 ? top[1] : "s-about");
    const day = everyday(); if (day) return day;
    // Still on the same subject: "how much do they charge?"
    if (top[0] >= 0.5 && (/\b(they|them|their|he|his|studio|founders?|agency)\b/.test(q) || top[0] > Math.max(0, ...W.docs.map(score)))) return pick(top[1]);
  }
  about = false; const day = everyday(); if (day) return day;
  for (const id of ["person", "human", "who"]) if (says(id)) return talk(id);
  const mended = mend(q); if (mended !== q) { const fixed = everyday(mended); if (fixed?.note) return fixed; }
  let best = null, top = 0; for (const d of W.docs) { const n = score(d); if (n > top) { top = n; best = d; } }
  if (best) return { id: best.id, clip: `${best.id}-${tone}`, mood: best.mood, text: best.replies[tone], doc: best };
  for (const id of ["hello", "thanks", "yes", "bye"]) if (says(id)) return talk(id);
  // A question about the world is not one for the shop's staff
  if (!SHOP.test(q.replace(/\b(can you |could you |please )?(tell|show|teach) me\b|\bdo you know\b|\bi want to know\b/g, ""))) { const d = W.common.find((c) => c[0] === "c-dunno"); return { id: d[0], clip: d[0], mood: d[2], text: d[3], lost: true }; }
  return { id: "unsure", clip: `unsure-${tone}`, mood: "sorry", text: W.unsure[tone], unsure: true };
}; };
const door = (d) => (d.go ? `<a class="door" href="${esc(d.go[1])}" target="_blank" rel="noopener">${esc(d.go[0])}</a>` : "");
const sheet = (d) => `<h3>${esc(d.title)}</h3>${d.page.map((l, i) => `<p>${i === d.line ? `<mark>${esc(l)}</mark>` : esc(l)}</p>`).join("")}${door(d)}`;
const redraw = (el, html) => { el.innerHTML = html; el.classList.remove("draw"); void el.offsetWidth; el.classList.add("draw"); };

/* ---------- His voice ---------- */
let marks, pieces; const clips = new Map();
function speaker(signal) {
  let ctx, gain, now = null, on = true;
  const open = () => { if (!ctx) { ctx = new AudioContext(); gain = ctx.createGain(); gain.gain.value = on ? 1 : 0; gain.connect(ctx.destination); } if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; };
  const clip = (id) => { if (!clips.has(id)) clips.set(id, fetch(at(`${id}.mp3`)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch((e) => { clips.delete(id); throw e; })); return clips.get(id); };
  const times = () => (marks ??= fetch(at("marks.json")).then((r) => r.json()).catch((e) => { marks = null; throw e; }));
  const bits = () => (pieces ??= fetch(at("p/marks.json")).then((r) => r.json()).catch((e) => { pieces = null; throw e; }));
  /** One recording, or several short ones laid end to end, with the mouth and the words moved along to match. */
  const load = async (id) => {
    const ids = [id].flat(), m = ids[0].startsWith("p/") ? await bits() : await times(), bufs = await Promise.all(ids.map(async (x) => ctx.decodeAudioData((await clip(x)).slice(0)))), ms = ids.map((x) => m[x.replace("p/", "")]); if (ids.length === 1) return [ms[0], bufs[0]];
    const rate = bufs[0].sampleRate, all = ctx.createBuffer(1, Math.ceil((ms.reduce((t, x) => t + x.d, 0) + 0.02) * rate), rate), out = all.getChannelData(0), mark = { d: 0, m: [], b: [], w: [] };
    bufs.forEach((b, i) => { const from = Math.round(mark.d * rate), d = b.getChannelData(0), n = Math.min(d.length, Math.ceil(ms[i].d * rate), out.length - from); for (let k = 0; k < n; k++) out[from + k] += d[k]; const move = (t) => t + mark.d; mark.m.push(...ms[i].m.map(([t, ...r]) => [move(t), ...r])); mark.b.push(...ms[i].b.map(move)); mark.w.push(...ms[i].w.map(move)); mark.d += ms[i].d; });
    mark.m = [[0, "", 0], ...mark.m.filter((x) => x[0] > 0), [mark.d, "", 0]]; return [mark, all];
  };
  const self = {
    get on() { return on; }, open, times,
    ready: (id) => { for (const x of [id].flat()) { (x.startsWith("p/") ? bits() : times()).catch(() => {}); clip(x).catch(() => {}); } },
    set(v) { on = v; if (gain) gain.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.02); if (!v) speechSynthesis?.cancel?.(); },
    stop() { const n = now; now = null; if (!n) return; n.end(true); try { n.src?.stop(); } catch { /* it had already ended */ } },
    /** Plays one recording. `tick(t, mark)` runs every frame, `done(cut)` once at the end. Resolves when it starts. */
    async play(id, { tick, start, done } = {}) {
      self.stop(); open(); const me = (now = { end: (cut) => { if (me.over) return; me.over = true; cancelAnimationFrame(me.raf); clearTimeout(me.timer); if (now === me) now = null; done?.(cut); } });
      try {
        const [mark, buf] = await load(id); if (now !== me || signal.aborted) return;
        const src = ctx.createBufferSource(); src.buffer = buf; src.connect(gain); const from = ctx.currentTime + 0.06; src.start(from); me.src = src;
        // The clock follows the sound card, and counts on by itself where a browser keeps the sound card asleep
        const wall = performance.now(), late = Math.min(0.25, ctx.outputLatency || ctx.baseLatency || 0), t = () => (ctx.state === "running" ? ctx.currentTime - from - late : (performance.now() - wall) / 1000);
        start?.(mark, t); const step = () => { const s = t(); tick?.(Math.max(0, s), mark); if (s > mark.d + 0.1) return me.end(false); me.raf = requestAnimationFrame(step); }; step();
        me.timer = setTimeout(() => me.end(false), (mark.d + 2) * 1000);
      } catch { if (now === me) me.end(true); }
    },
    wrap(job) { self.stop(); now = job; },
    clear(job) { if (now === job) now = null; },
  };
  signal.addEventListener("abort", () => { self.stop(); speechSynthesis?.cancel?.(); ctx?.close().catch(() => {}); });
  return self;
}

/** A caption that fills in as the words are heard. */
const caption = (el, text) => { el.innerHTML = text.split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(" "); const s = [...el.children]; return (part) => { const n = Math.ceil(part * s.length); s.forEach((x, i) => x.classList.toggle("on", i < n)); }; };
const heard = (t, mark) => { let n = 0; while (n < mark.w.length && mark.w[n] <= t + 0.05) n++; return n / mark.w.length; };

/** A man's voice that is already on the device, or none. */
const MEN = /\b(david|mark|ravi|prabhat|daniel|george|james|guy|ryan|alex|fred|rishi|aaron|arthur|thomas|oliver|liam|william|christopher|eric|roger|steffan|brian|andrew|madhur|male)\b/i;
const voices = () => new Promise((r) => { const s = window.speechSynthesis; if (!s) return r([]); const v = s.getVoices(); if (v.length) return r(v); let t = setTimeout(() => r(s.getVoices()), 900); s.addEventListener("voiceschanged", () => { clearTimeout(t); r(s.getVoices()); }, { once: true }); });
const manVoice = async () => { const v = (await voices()).filter((x) => /^en/i.test(x.lang) && MEN.test(x.name) && !/female/i.test(x.name)); return v.find((x) => /IN/.test(x.lang)) ?? v.find((x) => x.localService) ?? v[0] ?? null; };

/* ---------- Listening ---------- */
function ear(btn, { signal, heard: got, state }) {
  if (!btn) return { stop() {} }; const Rec = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
  if (!Rec) { btn.hidden = true; return { stop() {} }; }
  const off = () => { btn.setAttribute("aria-pressed", "false"); btn.setAttribute("aria-label", "Ask with your microphone"); rec = null; };
  btn.addEventListener("click", () => {
    if (rec) return rec.stop(); let said = "", why = "";
    rec = new Rec(); rec.lang = "en-IN"; rec.interimResults = true; rec.maxAlternatives = 1; btn.setAttribute("aria-pressed", "true"); btn.setAttribute("aria-label", "Stop listening"); state("listen");
    rec.onresult = (e) => { said = [...e.results].map((r) => r[0].transcript).join(""); state("hearing", said); }; rec.onerror = (e) => (why = e.error); rec.onend = () => { const ok = said.trim(); off(); if (ok) got(ok); else state(why === "not-allowed" || why === "service-not-allowed" ? "blocked" : why === "aborted" ? "idle" : "nothing"); };
    try { rec.start(); } catch { off(); state("nothing"); }
  }, { signal });
  signal.addEventListener("abort", () => rec?.abort()); return { stop: () => rec?.abort() };
}

export function controls({ root, page, signal }) {
  const on = (el, ev, fn) => el?.addEventListener(ev, fn, { signal }), W = JSON.parse($("[data-words]", root).textContent), think = thinker(W), voice = speaker(signal);
  const alive = () => !signal.aborted; let neel = null;

  const menu = $("[data-menu]", root), nav = $("#pl-nav", root), fold = (open) => { menu.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); document.documentElement.style.overflow = open ? "hidden" : ""; };
  on(menu, "click", () => fold(menu.getAttribute("aria-expanded") !== "true")); on(nav, "click", (e) => e.target.closest("a") && fold(false)); on(document, "keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { fold(false); menu.focus(); } }); signal.addEventListener("abort", () => (document.documentElement.style.overflow = ""));
  $$("[data-sound]", root).forEach((b) => on(b, "click", () => { const v = !voice.on; voice.set(v); b.setAttribute("aria-pressed", v); $("span", b).textContent = v ? "Sound on" : "Sound off"; }));

  let note = 0; const toast = (text, undo) => { $(".toast", root)?.remove(); const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = `<p>${esc(text)}</p>`; if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Undo"; b.onclick = () => { undo(); t.remove(); }; t.append(b); } $(".pl", root).append(t); clearTimeout(note); note = setTimeout(() => t.remove(), 6000); };
  const save = (name, text, type = "text/plain") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };

  // Bring Neel in once the page is up. Until then, and wherever there is no 3D, his picture stands in the same place.
  const box = $("[data-neel]", root), bring = async () => {
    try { const { person } = await import("/sites/parley/person.js"); if (!alive()) return; const look = () => { const c = getComputedStyle(box), n = (k) => parseFloat(c.getPropertyValue(k)); return { size: n("--s"), x: n("--x"), y: n("--y") }; }; neel = await person(box, { signal, view: look }); if (neel && mood) neel.be(mood); } catch (e) { box.dataset.three = "none"; console.warn("Neel stays a picture:", e?.message); }
  };
  let mood = ""; const be = (m) => { mood = m; neel?.be(m); }; if (box) requestAnimationFrame(() => setTimeout(bring, 60));

  /** Says a recorded line with his face, and fills in the caption. Resolves true when he was not interrupted. */
  const say = (id, text, how, cap, begun) => new Promise((done) => {
    const fill = cap ? caption(cap, text) : () => {};
    voice.play(id, { start: (m, t) => { begun?.(m); neel?.speak(m.m, m.b, t, how); }, tick: (t, m) => fill(heard(t, m)), done: (cut) => { fill(1); neel?.hush(); done(!cut); } });
  });
  const MIC = { blocked: "The microphone is blocked. Allow it in your browser, or type instead.", nothing: "I didn't hear anything. Try again, or type instead." };

  /* ---------- Home ---------- */
  const talk = $("[data-talk]", root);
  if (talk) {
    const chips = $("[data-chips]", talk), reply = $("[data-reply]", talk), cap = $("[data-cap]", talk), from = $("[data-from]", talk), input = $("input", talk); let turn = 0;
    const answer = async (r) => { const me = ++turn; chips.hidden = true; reply.hidden = false; from.innerHTML = ""; await say(r.clip, r.text, r.mood, cap, () => { if (me === turn && r.note) from.innerHTML = `<b>${esc(r.note)}</b>`; if (me === turn && r.doc) from.innerHTML = `<b>${esc(r.doc.title)}</b><mark>${esc(r.doc.page[r.doc.line])}</mark>${door(r.doc)}`; }); if (me === turn) be("idle"); };
    const ask = (q) => { input.value = ""; be("think"); answer(think(q)); };
    on($("form", talk), "submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (q) ask(q); });
    on(chips, "click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.say) answer({ clip: "welcome", text: W.lines.welcome[1], mood: "warm" }); else if ("quiz" in b.dataset) { const q = W.quiz[Math.floor(Math.random() * W.quiz.length)]; be("think"); answer({ ...think(q), note: q }); } else ask(b.dataset.q); });
    on($("[data-again]", talk), "click", () => { turn++; voice.stop(); chips.hidden = false; reply.hidden = true; input.focus(); });
    on(input, "focus", () => be("listen")); on(input, "blur", () => mood === "listen" && be("idle"));
    ear($("[data-mic]", talk), { signal, heard: ask, state: (s, t) => { voice.stop(); be(s === "listen" || s === "hearing" ? "listen" : "idle"); input.value = s === "hearing" ? t : ""; input.placeholder = s === "listen" || s === "hearing" ? "Listening" : "Ask about a lamp, a date, a sum or a fact"; if (MIC[s]) { chips.hidden = true; reply.hidden = false; cap.textContent = MIC[s]; from.innerHTML = ""; } } });
    setTimeout(() => alive() && voice.ready("welcome"), 2500);
  }

  const src = $("[data-src]", root);
  if (src) {
    const paper = $("[data-paper]", src), rep = $("[data-srep]", src), hear = $("[data-shear]", src), sayIt = (v) => { $("span", hear).textContent = v ? "Stop" : "Hear it"; hear.dataset.on = v ? "1" : ""; };
    on($(".qs", src), "click", (e) => { const b = e.target.closest("button"); if (!b) return; voice.stop(); $$(".qs button", src).forEach((x) => x.setAttribute("aria-pressed", x === b)); const d = W.docs.find((x) => x.id === b.dataset.id); redraw(paper, d ? sheet(d) : `<h3>Every page searched</h3><p class="empty">No line here mentions chairs.</p>`); rep.textContent = d ? d.replies[1] : W.unsure[1]; hear.dataset.shear = d ? `${d.id}-1` : "unsure-1"; });
    on(hear, "click", () => { if (hear.dataset.on) return voice.stop(); sayIt(true); voice.play(hear.dataset.shear, { done: () => sayIt(false) }); });
  }

  const tone = $("[data-tone]", root);
  if (tone) {
    const said = $("[data-said]", root), hear = $("[data-hear]", root), bars = $$("i", hear), len = $("[data-len]", hear); let topic = "broken", playing = false;
    const id = () => `${topic}-${tone.value}`, show = async () => { const mine = id(); said.textContent = W.docs.find((d) => d.id === topic).replies[+tone.value]; tone.setAttribute("aria-valuetext", TONES[tone.value]); try { const m = (await voice.times())[mine]; if (mine !== id()) return; bars.forEach((b, i) => { b.style.setProperty("--h", m.h[i]); b.classList.remove("on"); }); len.textContent = mmss(Math.round(m.d)); } catch { /* the words are still there */ } };
    const go = () => { playing = true; hear.setAttribute("aria-label", "Stop"); voice.play(id(), { tick: (t, m) => { bars.forEach((b, i) => b.classList.toggle("on", i / bars.length < t / m.d)); len.textContent = mmss(Math.max(0, m.d - t)); }, done: (cut) => { playing = false; hear.setAttribute("aria-label", "Play this answer"); if (!cut) bars.forEach((b) => b.classList.remove("on")); voice.times().then((m) => (len.textContent = mmss(Math.round(m[id()].d)))).catch(() => {}); } }); };
    on(tone, "input", () => { const was = playing; voice.stop(); show(); if (was) go(); }); on($("[data-topics]", root), "click", (e) => { const b = e.target.closest("button"); if (!b) return; voice.stop(); topic = b.dataset.id; $$("[data-topics] button", root).forEach((x) => x.setAttribute("aria-pressed", x === b)); show(); });
    on(hear, "click", () => (playing ? voice.stop() : go())); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (alive()) show(); } }, { rootMargin: "300px" }).observe(hear);
  }

  const hours = $("[data-hours]", root);
  if (hours) {
    const li = $$("[data-nlist] li", root), draw = () => { const t = +hours.value, h = Math.floor(t + 1e-6), m = Math.min(59, Math.round((t - h) * 60)), h12 = ((h + 11) % 12) + 1, pm = h < 24, seen = li.filter((x) => { const v = +x.dataset.t <= t; x.classList.toggle("off", !v); return v; }), you = seen.filter((x) => x.classList.contains("you")).length; seen.slice(0, -9).forEach((x) => x.classList.add("off")); $("[data-clock]", root).textContent = `${h12}:${String(m).padStart(2, "0")}`; $("[data-ampm]", root).textContent = pm ? "PM" : "AM"; $("[data-ndone]", root).textContent = seen.length - you; $("[data-nyou]", root).textContent = you ? "and 1 waiting for you" : "and nothing waiting for you"; hours.setAttribute("aria-valuetext", `${h12}:${String(m).padStart(2, "0")} ${pm ? "PM" : "AM"}`); };
    on(hours, "input", draw); draw(); const b = $("[data-say2]", root), word = (t) => ($("span", b).textContent = t); let busy = false;
    on(b, "click", () => { if (busy) return voice.stop(); busy = true; word("Stop"); voice.play("night", { done: () => { busy = false; word("Hear the morning note"); } }); });
    root.__night = (k) => { hours.value = 21 + 10 * k; draw(); };
  }

  /* ---------- The call ---------- */
  const call = $("[data-call]", root);
  if (call) {
    const log = $("[data-log]", call), cap = $("[data-cap]", call), paper = $("[data-paper]", call), state = $("[data-state-text]", call), time = $("[data-time]", call), intro = $("[data-intro]", call), over = $("[data-over]", call), input = $(".ask input", call), finish = $("[data-finish]", call), noteEl = $("[data-note]", call), noteWas = noteEl.textContent, WORDS = { ready: "Ready", ring: "Ringing", listen: "Your turn", think: "Thinking", talk: "Speaking", over: "Call ended" };
    let live = false, begun = 0, timer = 0, turn = 0, lines = [], used = new Set(), right = 0, passed = 0;
    const to = (s) => { call.dataset.state = s; neel?.move(); state.textContent = WORDS[s]; be({ think: "think", listen: "listen" }[s] ?? "idle"); }, toneNow = () => +$("[data-tones] :checked", call).value;
    const put = (who, text) => { $(".empty", log)?.remove(); const p = document.createElement("p"); p.className = who; p.textContent = text; log.append(p); log.scrollTop = log.scrollHeight; if (who !== "ev") lines.push([mmss((Date.now() - begun) / 1000), who === "me" ? "Customer" : "Neel", text]); };
    const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 60 : ms));
    const answer = async (r) => { const me = ++turn; to("think"); cap.textContent = ""; voice.ready(r.clip); await wait(520); if (me !== turn || !live || !alive()) return; put("he", r.text); if (r.doc) { used.add(r.doc.title); right++; redraw(paper, sheet(r.doc)); log.scrollTop = log.scrollHeight; } if (r.note) redraw(paper, `<h3>${esc(r.note)}</h3><p class="empty">Everyday things like this do not need one of the shop's pages.</p>`); if (r.lost) redraw(paper, `<h3>Not something he knows</h3><p class="empty">It is not about the shop either, so nobody was asked.</p>`); if (r.unsure || r.human) { passed++; redraw(paper, `<h3>${r.human ? "Handed to Arjun" : "Not in any page"}</h3><p class="empty">${r.human ? "With the transcript, so you never repeat yourself." : "So he says that, and asks Arjun."}</p>`); put("ev", "Passed to Arjun"); } to("talk"); await say(r.clip, r.text, r.mood, cap); if (me === turn && live) { to("listen"); cap.textContent = ""; } };
    const ask = (q) => { q = q.trim().slice(0, 140); if (!q) return; if (!live) { begin(q); return; } voice.stop(); input.value = ""; put("me", q); answer(think(q, toneNow())); };
    async function begin(q) { if (live) return; live = true; begun = Date.now(); turn++; lines = []; used = new Set(); right = passed = 0; voice.open(); log.innerHTML = ""; paper.innerHTML = '<p class="empty">The page he answers from opens here.</p>'; intro.hidden = over.hidden = true; finish.disabled = false; $$("[data-q]", call).forEach((b) => (b.disabled = false)); time.textContent = "0:00"; clearInterval(timer); timer = setInterval(() => (time.textContent = mmss((Date.now() - begun) / 1000)), 500); if (q) return ask(q); to("ring"); await answer({ clip: "call", text: W.lines.call[1], mood: "warm" }); if (live && alive() && matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true }); }
    const end = () => { if (!live) return; live = false; turn++; listen.stop(); voice.stop(); clearInterval(timer); to("over"); cap.textContent = ""; finish.disabled = true; $$("[data-q]", call).forEach((b) => (b.disabled = true)); $("[data-sum]", call).innerHTML = [["Length", time.textContent], ["Answered from a page", right], ["Passed to Arjun", passed], ["Pages used", used.size]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(""); over.hidden = false; $("h2", over).focus({ preventScroll: true }); };
    const listen = ear($("[data-mic]", call), { signal, heard: ask, state: (s, t) => { if (!live && s === "listen") { listen.stop(); begin(); return; } if (s === "listen") { turn++; voice.stop(); cap.textContent = ""; } if (live) { to("listen"); if (s === "listen") state.textContent = "Listening"; } input.value = s === "hearing" ? t : ""; noteEl.textContent = MIC[s] ?? noteWas; } });
    on($("[data-begin]", call), "click", () => begin()); on($("[data-redo]", call), "click", () => begin()); on(finish, "click", end); on($(".ask", call), "submit", (e) => { e.preventDefault(); ask(input.value); }); on($("[data-chips]", call), "click", (e) => { const b = e.target.closest("button"); if (b) ask(b.dataset.q); });
    on($("[data-save]", call), "click", () => save("lantern-lane-call.txt", `Call with Neel, Lantern Lane (demonstration)\n\n${lines.map((l) => `${l[0]}  ${l[1]}: ${l[2]}`).join("\n")}\n\nPages used: ${[...used].join(", ") || "none"}\n`)); signal.addEventListener("abort", () => clearInterval(timer)); voice.ready("call");
  }

  /* ---------- Teach ---------- */
  const teach = $("[data-teach]", root);
  if (teach) {
    const own = $("[data-own]", teach), marked = $("[data-marked]", teach), read = $("[data-read]", teach), edit = $("[data-edit]", teach), cnt = $("[data-cnt]", teach), cap = $("[data-cap]", teach), chips = $("[data-chips]", teach), form = $(".ask", teach), input = $("input", form); let S = [], bad = [], known = false, job = null;
    const STOP = new Set("a an the is are was were be been do does did can could will would should may i you we they he it its my your our us me them this that these those to of in on at for from with by and or but if so as not no yes have has had what when where which who how why there here any some all about more than then once please tell much many long get got want need know let every each anything something".split(" "));
    const stem = (w) => w.toLowerCase().replace(/'s$/, "").replace(/(ies)$/, "y").replace(/(ing|ers|er|ed|es|s)$/, (m, _, i) => (i > 2 ? "" : m)).replace(/e$/, (m, i) => (i > 3 ? "" : m)), same = { ship: "deliver", shipp: "deliver", delivery: "deliver", arriv: "deliver", reach: "deliver", dispatch: "deliver", money: "refund", guarante: "guarantee", guarant: "guarantee", warranty: "guarantee", warrant: "guarantee", hour: "open", timing: "open", clos: "open", address: "location", gift: "gift", wrapp: "wrap", pric: "cost", charg: "cost", cheap: "cost", pay: "payment", paid: "payment" };
    const keys = (t) => [...new Set((t.toLowerCase().replace(/\b(send|give|post|take)\b( \w+)? back\b/g, "return").match(/[\p{L}']+/gu) ?? []).filter((w) => !STOP.has(w) && w.length > 1).map(stem).map((w) => same[w] ?? w))];
    const split = (t) => { const out = []; for (const m of t.matchAll(/[^.!?\n]+(?:[.!?](?=\d)[^.!?\n]*)*[.!?]*/g)) if (/\p{L}/u.test(m[0]) && m[0].trim().length > 3) { const lead = m[0].length - m[0].trimStart().length; out.push({ text: m[0].trim(), i: m.index + lead }); } return out.map((s) => ({ ...s, k: keys(s.text) })); };
    const UNITS = [["day", /(\d+)\s*(?:working |business )?days?/gi], ["week", /(\d+)\s*weeks?/gi], ["month", /(\d+)\s*months?/gi], ["year", /(\d+)\s*years?/gi], ["hour", /(\d+)\s*hours?/gi], ["rupee", /(?:₹|rs\.?\s*|inr\s*)(\d[\d,]*)/gi], ["percent", /(\d+)\s*(?:%|percent)/gi]], NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30 };
    const facts = (t) => { const n = t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|fourteen|fifteen|twenty|thirty)\b/gi, (w) => NUM[w.toLowerCase()]); return Object.fromEntries(UNITS.map(([u, r]) => [u, [...n.matchAll(r)].map((m) => +m[1].replace(/,/g, ""))]).filter(([, v]) => v.length)); };
    const clashes = () => { const out = []; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const A = facts(S[a].text), B = facts(S[b].text), both = S[a].k.filter((k) => S[b].k.includes(k) && !/^(day|week|month|year|hour|work|busines|parcel|order|account|lamp|have|tak|deliver|free|cost|onc)$/.test(k)), dl = S[a].k.includes("deliver") && S[b].k.includes("deliver") && !S[a].k.includes("refund") && !S[b].k.includes("refund"); if (!both.length && !dl) continue; for (const u in A) if (B[u] && !A[u].some((n) => B[u].includes(n))) { out.push([a, b]); break; } } return out.slice(0, 2); };
    const GAPS = [["How long delivery takes", /deliver|ship|arriv|dispatch/i, "How long does delivery take?"], ["How to return something", /return|send (it|anything) back|exchange/i, "Can I return it?"], ["When refunds arrive", /refund|money back/i, "When do refunds arrive?"], ["Opening times", /\bopen|hours|closed|[ap]m\b/i, "When are you open?"], ["How to pay", /\bpay|upi|card(s)? accepted|cash|credit|debit/i, "How can I pay?"], ["How long the guarantee lasts", /guarantee|warrant/i, "Is there a guarantee?"]];
    const paint = (hit = -1) => { const text = own.value, flags = new Set(bad.flat()); let html = "", p = 0; S.forEach((s, i) => { html += esc(text.slice(p, s.i)); const t = esc(s.text); html += i === hit ? `<mark>${t}</mark>` : flags.has(i) ? `<span class="bad">${t}</span>` : t; p = s.i + s.text.length; }); marked.innerHTML = html + esc(text.slice(p)); if (hit >= 0) { marked.classList.remove("draw"); void marked.offsetWidth; marked.classList.add("draw"); const m = $("mark", marked); marked.scrollTop = Math.max(0, m.offsetTop - marked.clientHeight / 2); } };
    const count = () => { const n = split(own.value).length; cnt.textContent = `${n} ${n === 1 ? "line" : "lines"}`; };
    const check = () => { bad = clashes(); const found = GAPS.filter((g) => S.some((s) => g[1].test(s.text))); $("[data-clash]", teach).innerHTML = bad.length ? bad.map(([a, b]) => `<div class="clash">${[[a, b], [b, a]].map(([k, d]) => `<button type="button" data-drop="${d}"><span>${esc(S[k].text)}</span><b>Keep this</b></button>`).join("")}</div>`).join("") : "<p>None. Every line agrees.</p>"; $("[data-gaps]", teach).innerHTML = GAPS.map((g) => `<li class="${found.includes(g) ? "ok" : ""}">${g[0]}<span class="vh">${found.includes(g) ? ", covered" : ", missing"}</span></li>`).join(""); chips.innerHTML = [...found.slice(0, 2).map((g) => g[2]), (GAPS.find((g) => !found.includes(g)) ?? [0, 0, "Do you sell chairs?"])[2]].map((q) => `<button type="button" class="chip">${q}</button>`).join(""); };
    const learn = (quiet) => { S = split(own.value); if (!S.length) { cap.textContent = "There is nothing there for me to read yet."; return own.focus(); } known = true; check(); paint(); own.hidden = true; marked.hidden = edit.hidden = false; read.textContent = "Read it again"; count(); if (!quiet) { const k = bad.length ? "clash" : "teach"; say(k, W.lines[k][1], "talk", cap); } };
    const change = () => { known = false; voice.stop(); own.hidden = false; marked.hidden = edit.hidden = true; read.textContent = "Let him read it"; own.focus({ preventScroll: true }); };
    /** His mouth follows the device's voice: each word is spelled into mouth shapes as the voice reaches it. */
    const aloud = async (text, how) => {
      const fill = caption(cap, text), words = [...text.matchAll(/\S+/g)], v = voice.on ? await manVoice() : null; if (!alive()) return; const t0 = performance.now(), per = (w) => 0.11 + w.length * 0.058; let t = 0; const m = [[0, "", 0]];
      const plan = words.map(([w]) => { const s = neel?.spell(w) ?? ["E"], d = per(w), from = t; s.forEach((x, i) => m.push([from + ((i + 0.4) * d) / s.length, x, x === "PP" ? 1 : 0.55])); t += d + (/[.,!?]$/.test(w) ? 0.22 : 0.02); if (/[.,!?]$/.test(w)) m.push([t - 0.12, "", 0]); return from; }); m.push([t, "", 0]);
      let shift = 0, clock = () => (performance.now() - t0) / 1000 + shift; const me = (job = { end: () => { if (me.over) return; me.over = true; cancelAnimationFrame(me.raf); window.speechSynthesis?.cancel(); voice.clear(me); neel?.hush(); fill(1); } }); voice.wrap(me); neel?.speak(m, plan.filter((_, i) => i % 3 === 0), clock, how);
      let talking = !!v, said = false; const step = () => { const c = clock(); fill(plan.filter((p) => p <= c).length / plan.length); if (c > t + 0.3 && (!talking || said)) return me.end(); if (c > t + 14) return me.end(); me.raf = requestAnimationFrame(step); }; step();
      if (v) { const u = new SpeechSynthesisUtterance(text.replace(/₹\s*([\d,]+)/g, "$1 rupees")); u.voice = v; u.lang = v.lang; u.rate = 1; u.onboundary = (e) => { if (e.name === "sentence") return; const i = words.findIndex((w, k) => (words[k + 1]?.index ?? 1e9) > e.charIndex); if (i >= 0 && !me.over) shift += plan[i] - clock(); }; u.onend = u.onerror = () => { said = true; me.end(); }; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); }
    };
    const ask = (q) => { if (!known) learn(true); if (!S.length) return; input.value = ""; if (named(q.toLowerCase().split(/[^a-z']+/)).length) { const r = think(q); paint(); say(r.clip, r.text, r.mood, cap); return; } const k = keys(q), df = (w) => S.filter((s) => s.k.some((x) => near(x, w))).length; let hit = -1, top = 0; S.forEach((s, i) => { let n = 0; for (const w of k) if (s.k.some((x) => near(x, w))) n += 1 + Math.log(S.length / df(w)); if (/how long|when|how (much|many)/i.test(q) && Object.keys(facts(s.text)).length) n *= 1.25; if (/when.*(open|clos)|hours/i.test(q) && /\d.*(to|-).*\d/.test(s.text)) n *= 1.2; if (n > top) { top = n; hit = i; } }); const strong = k.filter((w) => S.some((s) => s.k.some((x) => near(x, w)))).length / Math.max(1, k.length); if (hit < 0 || strong < 0.34 || top < 1) { paint(); const r = think(q); if (r.common || r.id === "clock") { say(r.clip, r.text, r.mood, cap); return; } say("unsure-1", W.unsure[1], "sorry", cap); return; } paint(hit); const row = bad.find((b) => b.includes(hit)); aloud(S[hit].text + (row ? " But another line says something different." : ""), row ? "sorry" : "talk"); };
    on(read, "click", () => learn()); on(edit, "click", change); on(own, "input", count); on(form, "submit", (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { voice.open(); ask(q); } }); on(chips, "click", (e) => { const b = e.target.closest("button"); if (b) ask(b.textContent); }); on(input, "focus", () => be("listen")); on(input, "blur", () => be("idle"));
    on($("[data-clash]", teach), "click", (e) => { const b = e.target.closest("[data-drop]"); if (!b) return; const s = S[+b.dataset.drop], was = own.value; own.value = (was.slice(0, s.i) + was.slice(s.i + s.text.length)).replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim(); learn(true); cap.textContent = "Thank you. I will only use the line you kept."; toast("The other line was taken out", () => { own.value = was; learn(true); }); });
    on($("[data-file]", teach), "change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (f.size > 200000) return toast("That file is too large. Keep it under 200 KB."); const text = (await f.text()).replace(/\r/g, ""); if (/\u0000/.test(text)) return toast("That does not look like a text file."); own.value = text.slice(0, 20000); change(); count(); toast(`${f.name} is open`); }); count();
  }

  /* ---------- Inbox ---------- */
  const ibx = $("[data-inbox]", root);
  if (ibx) {
    const M = [["Omar", "8:52", "broken", "My shade came cracked", "Hi, the paper shade arrived with a crack right down one side. What do I do?"], ["Dev", "8:40", "returns", "Can I still return it?", "I bought a lamp three weeks ago and have used it twice. Can I send it back?"], ["Arnav", "8:31", "", "40 lamps for a restaurant", "We are opening in March and would like 40 Heron lamps. Is there a price for that many?"], ["Sahil", "8:12", "bulb", "Is it dimmable?", "Which bulb should I buy, and can I use it with a dimmer?"], ["Kabir", "7:55", "clean", "Dusty shade", "How do I clean the paper shade? I am scared of ruining it."], ["Joseph", "7:30", "delivery", "Where is my parcel?", "I ordered yesterday morning. When will my parcel arrive in Pune?"], ["Ishaan", "7:18", "hours", "Sunday visit", "Are you open this Sunday? We would like to see the lamps lit."]].map(([who, time, topic, title, text], i) => { const d = W.docs.find((x) => x.id === topic); return { i, who, time, topic, title, text, d, draft: d ? d.replies[1] : "", state: "wait", by: "" }; });
    const list = $("[data-list]", ibx), view = $("[data-view]", ibx); let tab = "wait", cur = 0, editing = false; const rules = () => $$("[data-rules] :checked", ibx).map((x) => x.value), inTab = () => M.filter((m) => (tab === "wait") === (m.state === "wait"));
    const draw = () => {
      const L = inTab(); if (!L.some((m) => m.i === cur)) { cur = L[0]?.i ?? -1; editing = false; } const wait = M.filter((m) => m.state === "wait").length, alone = M.filter((m) => m.by === "Neel, alone").length; $("[data-tally]", ibx).textContent = `${wait} waiting. ${M.length - wait} done, ${alone} of them by Neel alone.`;
      $$("[data-tab]", ibx).forEach((b) => { b.setAttribute("aria-pressed", b.dataset.tab === tab); $("b", b).textContent = b.dataset.tab === "wait" ? wait : M.length - wait; }); list.innerHTML = L.map((m) => `<li><button type="button" data-i="${m.i}" ${m.i === cur ? 'aria-current="true"' : ""}><b>${m.who}<time>${m.time}</time></b><span>${esc(m.title)}</span></button></li>`).join("") || `<li class="empty">${tab === "wait" ? "Nothing is waiting for you." : "Nothing here yet."}</li>`;
      const m = M[cur]; if (!m) { view.innerHTML = `<p class="q">All done. Go and mend a lamp.</p>`; return; } const done = m.state !== "wait";
      view.innerHTML = `<div><p class="who">${m.who}, ${m.time} AM</p><p class="q">${esc(m.text)}</p></div>${m.d ? `<label>${done ? "What was sent" : "Neel's draft"}<textarea data-draft ${editing ? "" : "readonly"}>${esc(m.draft)}</textarea></label><p class="srcl"><b>From ${esc(m.d.title)}</b><mark>${esc(m.d.page[m.d.line])}</mark></p>` : `<p class="srcl"><b>No draft</b>Your pages have no price for a large order, so Neel left this one to a person.</p>`}${done ? `<p>${m.state === "sent" ? "Sent" : "Passed to Arjun"}${m.by ? ` by ${m.by}` : ""}.</p>` : `<div class="acts">${m.d ? `<button type="button" class="b1 ink" data-do="send">${editing ? "Send my version" : "Send it"}</button><button type="button" class="b2 dk" data-do="edit">${editing ? "Undo my changes" : "Edit"}</button>${editing ? "" : '<button type="button" class="b2 dk" data-do="hear">Hear it</button>'}` : ""}<button type="button" class="b2 dk" data-do="pass">Pass to Arjun</button></div>`}`;
    };
    const auto = () => { const r = rules(); let n = 0; M.forEach((m) => { if (m.state === "wait" && r.includes(m.topic)) { m.state = "sent"; m.by = "Neel, alone"; n++; } }); return n; };
    const settle = (m, state, by, text) => { const was = { ...m }, c = cur; m.state = state; m.by = by; editing = false; draw(); toast(text, () => { Object.assign(m, was); tab = "wait"; cur = c; draw(); }); (list.querySelector("[aria-current]") ?? $("[data-tab]", ibx)).focus({ preventScroll: true }); };
    on(list, "click", (e) => { const b = e.target.closest("button"); if (!b) return; voice.stop(); cur = +b.dataset.i; editing = false; draw(); list.querySelector("[aria-current]")?.focus({ preventScroll: true }); if (matchMedia("(max-width: 63.99rem)").matches) view.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" }); });
    on(list, "keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; const L = inTab(), n = L[L.findIndex((m) => m.i === cur) + d]; e.preventDefault(); if (n) { cur = n.i; editing = false; draw(); list.querySelector("[aria-current]")?.focus(); } });
    $$("[data-tab]", ibx).forEach((b) => on(b, "click", () => { tab = b.dataset.tab; editing = false; draw(); }));
    on(view, "input", (e) => { if (e.target.matches("[data-draft]")) M[cur].typed = e.target.value; });
    on(view, "click", (e) => { const what = e.target.closest("[data-do]")?.dataset.do, m = M[cur]; if (!what) return; if (what === "hear") { const b = e.target.closest("button"); if (b.dataset.on) return voice.stop(); b.dataset.on = 1; b.textContent = "Stop"; voice.play(`${m.topic}-1`, { done: () => { b.dataset.on = ""; b.textContent = "Hear it"; } }); return; } voice.stop(); if (what === "edit") { editing = !editing; m.typed = m.draft; draw(); if (editing) { const t = $("[data-draft]", view); t.focus(); t.setSelectionRange(t.value.length, t.value.length); } else $('[data-do="edit"]', view).focus(); } if (what === "send") { if (editing) { const t = (m.typed ?? "").trim(); if (!t) return toast("Write something first."); m.typed = ""; const was = m.draft; m.draft = t; settle(m, "sent", "you", `Sent to ${m.who}${t !== was ? ", in your words" : ""}`); } else settle(m, "sent", "you", `Sent to ${m.who}`); } if (what === "pass") settle(m, "passed", "you", `Arjun has the message from ${m.who}`); });
    on($("[data-rules]", ibx), "change", (e) => { const name = e.target.closest("label").textContent.trim(); if (e.target.checked) { const was = M.map((m) => ({ ...m })), n = auto(); draw(); toast(n ? `${name}: ${n} sent by Neel` : `${name}: he will finish the next one`, n ? () => { was.forEach((m, i) => Object.assign(M[i], m)); e.target.checked = false; draw(); } : null); } else toast(`${name}: he will only write drafts`); });
    auto(); draw();
  }

  /* ---------- Pricing ---------- */
  const vol = $("[data-vol]", root);
  if (vol) {
    const fin = $("[data-fin]", root), min = $("[data-min]", root), q = (s) => $(s, root), n = (x) => x.toLocaleString("en-IN"); const draw = () => { const raw = 50 * 400 ** (vol.value / 100), step = raw < 500 ? 10 : raw < 5000 ? 50 : 500, all = Math.round(raw / step) * step, done = Math.round((all * fin.value) / 100), free = Math.min(200, done), paid = done - free, h = (done * min.value) / 60; q("[data-n]").textContent = n(all); q("[data-f]").textContent = `${fin.value}%`; q("[data-m]").textContent = min.value; q("[data-cost]").textContent = `₹${n(paid * 4)}`; q("[data-free]").textContent = n(free); q("[data-paid]").textContent = n(paid); q("[data-pass]").textContent = n(all - done); q("[data-time]").textContent = `${n(Math.round(h))} ${Math.round(h) === 1 ? "hour" : "hours"}`; vol.setAttribute("aria-valuetext", `${n(all)} conversations`); fin.setAttribute("aria-valuetext", `${fin.value} percent`); $$("[data-split] i", root).forEach((e, i) => (e.style.flexGrow = [free, paid, all - done][i])); }; [vol, fin, min].forEach((e) => on(e, "input", draw)); draw();
  }

  /* ---------- Builder ---------- */
  const build = $("[data-build]", root);
  if (build) {
    const form = $("[data-form]", build), wid = $("[data-wid]", build), log = $("[data-log]", wid), code = $("[data-code]", build); let first = "";
    const put = (who, t) => { const p = document.createElement("p"); p.className = who; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; }, get = () => { const f = new FormData(form); return { shop: (f.get("shop") || "").trim() || "Your shop", greeting: W.lines[f.get("hi")][1], tone: TONES[f.get("t-build")].toLowerCase(), colour: f.get("colour"), answers: f.get("hours") === "always" ? "always" : "when closed", position: `bottom ${f.get("side")}`, unsure: "ask a person" }; };
    const draw = () => { const c = get(); $("[data-shop]", build).textContent = c.shop; $("[data-url]", build).textContent = `${c.shop.toLowerCase().replace(/[^a-z0-9]/g, "") || "yourshop"}.example`; wid.style.setProperty("--c", c.colour); wid.classList.toggle("left", c.position.endsWith("left")); $("[data-wsub]", build).textContent = c.answers === "always" ? "Answers in seconds" : "Here while the shop is closed"; code.textContent = JSON.stringify({ assistant: "Neel", ...c }, null, 2); if (c.greeting !== first) { first = c.greeting; log.innerHTML = ""; put("he", first); } };
    on(form, "input", draw); on(form, "change", draw); on(form, "submit", (e) => e.preventDefault()); on(form, "click", (e) => { const b = e.target.closest("[data-hi]"); if (!b) return; e.preventDefault(); const r = b.parentElement.querySelector("input"); r.checked = true; draw(); voice.play(b.dataset.hi); });
    on($(".ask", wid), "submit", (e) => { e.preventDefault(); const i = $("input", e.target), q = i.value.trim(); if (!q) return; i.value = ""; put("me", q); const r = think(q, TONES.findIndex((t) => t.toLowerCase() === get().tone)); setTimeout(() => alive() && put("he", r.text), calm() ? 0 : 500); });
    on($("[data-copy]", build), "click", async () => { try { await navigator.clipboard.writeText(code.textContent); toast("Settings copied"); } catch { const s = getSelection(); s.selectAllChildren(code); toast("Selected. Press Ctrl and C to copy."); } }); on($("[data-down]", build), "click", () => { save("parley-settings.json", code.textContent, "application/json"); toast("Settings saved"); }); draw();
  }
}

export function motion({ root, page, gsap, ScrollTrigger, signal }) {
  const ins = $$("[data-in]", root); if (ins.length) gsap.fromTo(ins, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity" });
  // The night plays itself once as it arrives, then the clock belongs to the visitor
  const night = $("[data-night]", root), set = root.__night;
  if (night && set) { const k = { v: 0 }; let mine = true; const t = gsap.to(k, { v: 1, duration: 3.4, ease: "power1.inOut", paused: true, onUpdate: () => mine && set(k.v) }); ScrollTrigger.create({ trigger: night, start: "top 55%", once: true, onEnter: () => mine && t.play() }); $("[data-hours]", night).addEventListener("pointerdown", () => { mine = false; t.kill(); }, { signal }); $("[data-hours]", night).addEventListener("keydown", () => { mine = false; t.kill(); }, { signal }); }
  const src = $("[data-paper]", root); if (src && page === "home") ScrollTrigger.create({ trigger: src, start: "top 70%", once: true, onEnter: () => src.classList.add("draw") });
}
