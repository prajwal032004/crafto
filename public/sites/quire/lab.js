/* Quire, below the desk: a screen you can test, a battery you can drain, speakers you can play. Plain canvas and Web Audio, so none of it waits for the 3D. */
import { wallpaper } from "/sites/quire/os.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;

/* ---------- Sound: made on the spot, and only after you ask for it ---------- */
let audio = null;
function desk() {
  if (!audio) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    const c = new C(), out = c.createGain(), soft = c.createDynamicsCompressor(), split = c.createChannelSplitter(2), ears = [0, 1].map((i) => { const a = c.createAnalyser(); a.fftSize = 512; a.smoothingTimeConstant = 0.75; split.connect(a, i); return a; });
    const room = c.createConvolver(), len = c.sampleRate * 1.6, tail = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = tail.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
    room.buffer = tail; const wet = c.createGain(); wet.gain.value = 0.16; out.gain.value = 0.5; out.connect(soft); out.connect(room).connect(wet).connect(soft); soft.connect(c.destination); soft.connect(split);
    const hiss = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate), h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = (Math.random() * 2 - 1) * (1 - i / h.length) ** 6;
    audio = { c, out, ears, hiss };
  }
  if (audio.c.state === "suspended") audio.c.resume(); return audio;
}
/** One key: the tap of the cap and the small thud of the floor under it. */
export function clack(x = 0.5, up = false) {
  const a = desk(); if (!a) return; const { c, out, hiss } = a, t = c.currentTime, pan = c.createStereoPanner(), g = c.createGain(), f = c.createBiquadFilter(), n = c.createBufferSource();
  pan.pan.value = x * 1.4 - 0.7; n.buffer = hiss; n.playbackRate.value = (up ? 1.5 : 1) * (0.9 + Math.random() * 0.25); f.type = "bandpass"; f.frequency.value = up ? 4200 : 2300 + Math.random() * 500; f.Q.value = 0.8; g.gain.value = up ? 0.16 : 0.5; n.connect(f).connect(g).connect(pan).connect(out); n.start(t);
  if (!up) { const o = c.createOscillator(), b = c.createGain(); o.frequency.setValueAtTime(170 + Math.random() * 20, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.05); b.gain.setValueAtTime(0.35, t); b.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(b).connect(pan); o.start(t); o.stop(t + 0.08); }
}
/** A soft struck note: two sines and a wooden attack. */
function strike(freq, pan, when = 0, level = 1) {
  const a = desk(); if (!a) return; const { c, out } = a, t = c.currentTime + when, p = c.createStereoPanner(); p.pan.value = pan; p.connect(out);
  for (const [m, l, d] of [[1, 0.5, 1.9], [2, 0.16, 1.1], [3.98, 0.07, 0.35], [0.5, 0.22, 1.5]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = freq * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l * level, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + 0.05); }
}

export function labs({ root, signal, calm }) {
  const $ = (s, el = root) => el.querySelector(s), all = (s, el = root) => [...el.querySelectorAll(s)], on = (el, t, f, o = {}) => el?.addEventListener(t, f, { signal, ...o });
  /* One loop for everything here. A part only runs while it can be seen. */
  const live = new Set(); let raf = 0, last = 0;
  const tick = (now) => { raf = 0; const d = Math.min(0.05, (now - last) / 1000); last = now; for (const p of live) p.frame(now / 1000, d); if (live.size && !document.hidden) raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf && live.size && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const look = new IntersectionObserver((es) => { for (const e of es) { const p = e.target._part; if (e.isIntersecting) live.add(p); else live.delete(p); p.seen = e.isIntersecting; } wake(); }, { rootMargin: "40px" });
  const part = (el, frame) => { const p = { el, frame, seen: false }; el._part = p; look.observe(el); return p; };
  on(document, "visibilitychange", wake); signal.addEventListener("abort", () => { look.disconnect(); cancelAnimationFrame(raf); live.clear(); if (audio) { audio.c.close(); audio = null; } });
  const fit = (cv) => { const k = Math.min(devicePixelRatio, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } const x = cv.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); return [x, w, h, k]; };
  const face = getComputedStyle($(".qr") || root.firstElementChild), serif = face.getPropertyValue("--serif") || "serif", sans = face.getPropertyValue("--sans") || "sans-serif", mono = face.getPropertyValue("--mono") || "monospace";

  /* ---------- The screen ---------- */
  const lab = $("[data-lab]");
  if (lab) {
    const cv = $("[data-lab-canvas]"), note = $("[data-lab-note]"), dial = $("[data-lab-dial]"), dialName = $("[data-lab-dial-name]"), tags = all("[data-lab-tag]"), modes = all("[data-lab-mode]");
    const MODES = {
      smooth: { dial: "Speed", value: 0.5, tags: ["60 Hz", "Quire, 120 Hz"], note: () => `Both rows are slowed to a quarter speed, so the difference shows on any screen.${hz ? ` Yours refreshes about ${hz} times a second.` : ""}` },
      sun: { dial: "Sunlight", value: 0.55, tags: ["Ordinary, 400 nits", "Quire, 1,000 nits"], note: () => "Turn the sun up, then drag the line across. Brightness is what is left when the window wins." },
      sharp: { dial: "Magnify", value: 0.45, tags: ["110 ppi", "Quire, 254 ppi"], note: () => "Move over the page. The left of the glass is an ordinary monitor, the right is this one." },
    };
    let mode = "smooth", hz = 0, split = 0.5, want = 0.5, ptr = null, lens = [0.62, 0.52], held = false; const val = Object.fromEntries(Object.entries(MODES).map(([k, m]) => [k, m.value]));
    { let n = 0, t0 = 0; const count = (t) => { if (signal.aborted) return; if (!n) t0 = t; if (++n < 50) requestAnimationFrame(count); else { const f = 49000 / (t - t0); hz = [30, 48, 60, 75, 90, 120, 144, 165, 240].reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a)); if (mode === "smooth") note.textContent = MODES.smooth.note(); } }; setTimeout(() => requestAnimationFrame(count), 4000); }
    const set = (m) => { mode = m; modes.forEach((b) => b.setAttribute("aria-pressed", b.dataset.labMode === m)); lab.dataset.mode = m; dialName.textContent = MODES[m].dial; dial.value = val[m]; note.textContent = MODES[m].note(); tags.forEach((t, i) => (t.textContent = MODES[m].tags[i])); };
    modes.forEach((b) => on(b, "click", () => set(b.dataset.labMode))); on(dial, "input", () => (val[mode] = +dial.value)); set("smooth");
    const at = (e) => { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]; };
    on(cv, "pointermove", (e) => { ptr = at(e); if (mode === "sun" && (held || e.pointerType === "mouse")) want = ptr[0]; }); on(cv, "pointerdown", (e) => { held = true; ptr = at(e); if (mode === "sun") want = ptr[0]; cv.setPointerCapture?.(e.pointerId); }); for (const t of ["pointerup", "pointercancel"]) on(cv, t, () => (held = false));
    /* A page of writing, set once at each density. */
    const sheet = (k) => {
      const W = 2000, H = 1250, c = document.createElement("canvas"); c.width = W * k; c.height = H * k; const x = c.getContext("2d"); x.scale(k, k); x.fillStyle = "#fbf9f4"; x.fillRect(0, 0, W, H); x.fillStyle = "#1b1a18";
      x.font = `400 128px ${serif}`; x.fillText("On lending a laptop", 170, 250); x.font = `400 39px ${serif}`;
      const t = "It came back with a different wallpaper, eleven open tabs and a note that said sorry about the toast. Nobody asked for it back for a week. That was how we knew. A good tool is one that goes missing. People pick it up because it is nearest, and keep it because it does not get in the way. So we made more of them, and wrote our names on the lids.".split(" ");
      [170, 1060].forEach((cx, col) => { let y = 380, line = ""; for (let r = 0; r < 2; r++) { for (const w of t) { if (x.measureText(`${line}${w} `).width > 760) { x.fillText(line, cx, y); y += 60; line = ""; if (y > 1170) return; } line += `${w} `; } x.fillText(line, cx, y); y += 92; line = ""; } });
      return c;
    };
    let fine = null, rough = null, dune = null;
    const pill = (x, X, Y, w, h) => { x.beginPath(); x.roundRect(X, Y, w, h, h * 0.14); };
    part(cv, (t, d) => {
      const [x, w, h] = fit(cv); if (!w) return; const v = val[mode];
      if (mode === "smooth") {
        x.fillStyle = "#16161a"; x.fillRect(0, 0, w, h); const rows = h / 2, size = rows * 0.4, speed = w * (0.25 + v * 1.1) / 4, time = calm ? 1.7 : t, span = Math.max(w * 0.6, size * 3.2);
        for (const [i, rate] of [[0, 15], [1, 30]]) {
          const y = rows * (i + 0.5), pos = (T) => ((T * speed) % span) - span * 0.5, T = Math.floor(time * rate) / rate;
          x.strokeStyle = "#ffffff14"; x.lineWidth = 1; if (i) { x.beginPath(); x.moveTo(0, rows); x.lineTo(w, rows); x.stroke(); }
          x.font = `italic 400 ${size}px ${serif}`; x.textAlign = "center"; x.textBaseline = "middle";
          // what the eye keeps: the last few pictures, each where the screen really drew it
          for (let g = calm ? 5 : 3; g >= 0; g--) { const a = g ? 0.16 * (1 - g / 6) : 1; x.globalAlpha = a; x.fillStyle = i ? "#f0794f" : "#f3f0ea"; for (let n = 0; n < 4; n++) x.fillText("quire", pos(T) - (g / rate) * speed + n * span, y); } x.globalAlpha = 1;
        }
      } else if (mode === "sun") {
        dune ??= wallpaper("dune", 1480, 925); split = calm ? want : lerp(split, want, 1 - Math.exp(-14 * d)); x.drawImage(dune, 0, 0, w, h);
        x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `300 ${h * 0.2}px ${sans}`; x.fillText("12:40", w / 2, h * 0.34); x.font = `500 ${Math.max(11, h * 0.034)}px ${sans}`; x.fillText("Lunch outside, 12:45", w / 2, h * 0.49);
        const s = split * w, R = v * 900, glare = (L, a, b) => { if (b <= a) return; x.save(); x.beginPath(); x.rect(a, 0, b - a, h); x.clip(); const k = R / (L + R), g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, `rgba(255,250,240,${k * 1.1 > 1 ? 1 : k * 1.1})`); g.addColorStop(1, `rgba(238,240,244,${k * 0.9})`); x.fillStyle = g; x.fillRect(a, 0, b - a, h); x.restore(); };
        glare(400, 0, s); glare(1000 * 1.6, s, w); x.fillStyle = "#fff"; x.fillRect(s - 1, 0, 2, h); x.beginPath(); x.arc(s, h * 0.72, 17, 0, TAU); x.fill(); x.strokeStyle = "#1b1a18"; x.lineWidth = 1.6; x.beginPath(); for (const q of [-1, 1]) { x.moveTo(s + q * 4, h * 0.72 - 4); x.lineTo(s + q * 8, h * 0.72); x.lineTo(s + q * 4, h * 0.72 + 4); } x.stroke();
      } else {
        if (!fine) { fine = sheet(1); rough = sheet(110 / 254); } x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(fine, 0, 0, w, h);
        const to = ptr ?? [0.45 + (calm ? 0 : Math.sin(t * 0.5) * 0.18), 0.5 + (calm ? 0 : Math.sin(t * 0.8) * 0.12)]; lens = lens.map((a, i) => lerp(a, to[i], calm ? 1 : 1 - Math.exp(-12 * d)));
        const r = Math.min(w * 0.3, h * 0.34), cx = clamp(lens[0] * w, r + 8, w - r - 8), cy = clamp(lens[1] * h, r + 8, h - r - 8), z = (2 + v * 7) * (w > 700 ? 1 : 0.7), sw = (2 * r) / z;
        x.save(); x.shadowColor = "#0006"; x.shadowBlur = 40; x.shadowOffsetY = 16; x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.restore();
        x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); x.imageSmoothingEnabled = false;
        const px = (cx / w) * 2000, py = (cy / h) * 1250, k = 110 / 254;
        x.save(); x.beginPath(); x.rect(cx - r, cy - r, r, 2 * r); x.clip(); x.drawImage(rough, (px - sw / 2) * k, (py - sw / 2) * k, sw * k, sw * k, cx - r, cy - r, 2 * r, 2 * r); x.restore();
        x.save(); x.beginPath(); x.rect(cx, cy - r, r, 2 * r); x.clip(); x.drawImage(fine, px - sw / 2, py - sw / 2, sw, sw, cx - r, cy - r, 2 * r, 2 * r); x.restore();
        x.fillStyle = "#e2572b"; x.fillRect(cx - 0.75, cy - r, 1.5, 2 * r); x.restore(); x.strokeStyle = "#1b1a18"; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke();
      }
    });
  }

  /* ---------- Eighteen hours ---------- */
  const day = $("[data-hours]");
  if (day) {
    const USE = { write: 20, video: 18, edit: 9 }, LOG = [[0, "Lid up, kettle on."], [1.6, "The train. No socket in sight."], [3.5, "Desk by the window. Charger still at home."], [6, "Lunch. It stays open."], [8, "The long meeting, screen on throughout."], [10.5, "Home. Still going."], [13, "One film."], [15.2, "Then another one."], [17, "Last page, promise."]];
    const SKY = [[0, [168, 92, 58]], [3, [62, 116, 150]], [7, [48, 106, 148]], [10.5, [164, 78, 46]], [12.5, [112, 52, 72]], [15, [40, 46, 84]], [18, [26, 30, 58]]];
    const sky = $("[data-day-sky]"), edge = $("[data-day-edge]"), clock = $("[data-day-clock]"), pct = $("[data-day-pct]"), log = $("[data-day-log]"), uses = all("[data-day-use]"); let use = "video", p = 0, shown = "", life = USE.video;
    uses.forEach((b) => on(b, "click", () => { use = b.dataset.dayUse; uses.forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    /* The laptop's own wallpaper, as large as the window, with the sun where it would be. What has been used up is only an outline. */
    const ridge = (x, w, h, i) => { const base = h * (0.6 + i * 0.12), amp = h * (0.1 - i * 0.014); x.beginPath(); x.moveTo(0, h); for (let k = 0; k <= 48; k++) { const t = k / 48; x.lineTo(t * w, base - Math.sin(t * Math.PI * (1.3 + i * 0.4) + i * 1.7) * amp - Math.sin(t * 9 + i) * amp * 0.12); } x.lineTo(w, h); x.closePath(); };
    const mix = (c, k, to = [12, 11, 16]) => `rgb(${c.map((a, n) => Math.round(lerp(a, to[n], k)))})`;
    const paint = (w, h, hour, c, used) => {
      const s = Math.min(1, 1800 / w), W = Math.round(w * s), H = Math.round(h * s); if (sky.width !== W || sky.height !== H) { sky.width = W; sky.height = H; } const x = sky.getContext("2d"); x.setTransform(s, 0, 0, s, 0, 0); x.fillStyle = "#0e0e10"; x.fillRect(0, 0, w, h);
      x.strokeStyle = "#ffffff16"; x.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ridge(x, w, h, i); x.fillStyle = "#0e0e10"; x.fill(); x.stroke(); }
      x.save(); x.beginPath(); x.rect(0, 0, used, h); x.clip(); const g = x.createLinearGradient(0, 0, 0, h * 0.8); g.addColorStop(0, mix(c, 0.32)); g.addColorStop(1, mix(c, 0.14, [255, 196, 140])); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const night = clamp((hour - 12.6) / 1.4), orb = (px, py, r, col, glow) => { const q = x.createRadialGradient(px, py, r * 0.7, px, py, r * 5); q.addColorStop(0, glow); q.addColorStop(1, `${glow.slice(0, 7)}00`); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
      const a = (hour + 0.6) / 13.4; if (a < 1.1) orb(w * (0.06 + a * 0.5), h * (0.74 - Math.sin(Math.PI * clamp(a, 0, 1.1)) * (w < 960 ? 0.34 : 0.5)), h * 0.055, "#ffe9c4", "#ffd79a66"); if (night > 0) { x.globalAlpha = night; orb(w * 0.1, h * ((w < 960 ? 0.6 : 0.5) - night * 0.18), h * 0.035, "#eef0f6", "#aebbe033"); x.globalAlpha = 1; }
      for (let i = 0; i < 4; i++) { ridge(x, w, h, i); x.fillStyle = mix(c, 0.34 + i * 0.16); x.fill(); } x.restore();
    };
    const write = (el, v) => { if (el.textContent !== v) el.textContent = v; };
    part(day, (t, d) => {
      const r = day.getBoundingClientRect(), to = clamp((54 - r.top) / Math.max(1, r.height - innerHeight + 54)); p = calm ? to : lerp(p, to, 1 - Math.exp(-9 * d)); life = calm ? USE[use] : lerp(life, USE[use], 1 - Math.exp(-6 * d));
      const hour = clamp(p * 1.08) * 18, left = clamp(1 - hour / life), mins = Math.round(hour * 12) * 5 + 420, out = left < 0.004;
      let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= hour) i++; const k = clamp((hour - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])), c = SKY[i][1].map((a, n) => Math.round(lerp(a, SKY[i + 1][1][n], k)));
      const w = sky.clientWidth, h = sky.clientHeight, key = `${(left * 4000) | 0} ${c} ${mins} ${w} ${h}`; if (key === shown || !w) return; shown = key;
      paint(w, h, hour, c, left * w); edge.style.transform = `translate3d(${(left * w - 1.5).toFixed(1)}px,0,0)`; edge.style.opacity = left > 0.002 ? 1 : 0; write(clock, `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`); write(pct, `${Math.round(left * 100)}`);
      write(log, out ? "Flat. Now it wants the charger." : LOG.filter(([h]) => h <= hour).at(-1)[1]);
    });
  }

  /* ---------- Speakers ---------- */
  const sound = $("[data-sound]");
  if (sound) {
    const cv = $("[data-sound-canvas]"), pads = all("[data-note]"), NOTES = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33], KEYS = "ASDFGHJK", waves = [], level = [0, 0], buf = new Uint8Array(128);
    const play = (i, when = 0) => { const pan = (i / 7) * 1.7 - 0.85; strike(NOTES[i], pan, when); setTimeout(() => { if (signal.aborted) return; waves.push({ pan, t: 0, i }); if (waves.length > 14) waves.shift(); const b = pads[i]; b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 180); }, when * 1000); };
    pads.forEach((b, i) => { on(b, "pointerdown", (e) => { e.preventDefault(); b.focus({ preventScroll: true }); play(i); }); on(b, "click", (e) => { if (!e.detail) play(i); }); });
    on(window, "keydown", (e) => { if (!me.seen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,textarea,select,.q-screen,.q-phone")) return; const r = sound.getBoundingClientRect(); if (r.top > innerHeight * 0.55 || r.bottom < innerHeight * 0.45) return; const i = KEYS.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && i >= 0) play(i); });
    on($("[data-tune]"), "click", () => [[0, 0], [2, 0.28], [4, 0.56], [6, 0.84], [5, 1.4], [3, 1.68], [1, 1.96], [4, 2.24], [7, 2.8], [6, 3.08], [4, 3.36], [2, 3.64], [0, 4.2], [4, 4.2], [7, 4.2]].forEach(([i, t]) => play(i, t)));
    const me = part(cv, (t, d) => {
      const [x, w, h] = fit(cv); if (!w) return; x.clearRect(0, 0, w, h); const eve = $(".qr").classList.contains("q-eve"), ink = eve ? "239,233,223" : "27,26,24";
      if (audio) audio.ears.forEach((a, i) => { a.getByteTimeDomainData(buf); let s = 0; for (const b of buf) s += ((b - 128) / 128) ** 2; level[i] = Math.max(level[i] * 0.9, Math.sqrt(s / buf.length) * 3.2); });
      const L = Math.min(w * 0.8, h * 1.16), D = L * 0.708, X = (w - L) / 2, Y = (h - D) / 2, gx = [X + L * 0.063, X + L * 0.937], gy = Y + D * 0.33;
      for (const v of waves) { v.t += d; for (const [i, s] of [[0, (1 - v.pan) / 2], [1, (1 + v.pan) / 2]]) for (let n = 0; n < 3; n++) { const r = (v.t - n * 0.13) * w * 0.42; if (r <= 0) continue; const a = s * 0.55 * Math.max(0, 1 - v.t / 2.1) * (1 - n * 0.25); if (a < 0.01) continue; x.strokeStyle = `rgba(226,87,43,${a})`; x.lineWidth = 1.6; x.beginPath(); x.arc(gx[i], gy, r, 0, TAU); x.stroke(); } }
      while (waves[0]?.t > 2.3) waves.shift();
      // the deck, seen from above
      x.fillStyle = eve ? "#2a2a2e" : "#dcdad5"; pill(x, X, Y, L, D, 0.045); x.fill(); x.strokeStyle = `rgba(${ink},.25)`; x.lineWidth = 1; x.stroke();
      const kx = X + L * 0.118, kw = L * 0.764, ky = Y + D * 0.1, rows = 6, rh = (D * 0.46) / rows; x.fillStyle = eve ? "#121214" : "#2b2a29"; for (let r = 0; r < rows; r++) { const n = r === 5 ? 10 : 14, cw = kw / 14, y = ky + r * rh; for (let i = 0; i < n; i++) { let a = kx + i * cw, b = cw; if (r === 5) { if (i < 4) b = cw; else if (i === 4) b = cw * 5; else { a = kx + (i + 4) * cw; } } x.beginPath(); x.roundRect(a + 1, y + 1, b - 2, rh - 2, Math.min(4, cw * 0.14)); x.fill(); } }
      x.strokeStyle = `rgba(${ink},.3)`; x.beginPath(); x.roundRect(X + L * 0.285, Y + D * 0.61, L * 0.43, D * 0.34, L * 0.012); x.stroke();
      gx.forEach((cx, s) => { const cols = 6, n = 26, gw = L * 0.068, gh = D * 0.46, dx = gw / cols, dy = gh / n; x.fillStyle = `rgba(${ink},.55)`; for (let c = 0; c < cols; c++) for (let r = 0; r < n; r++) { const wob = Math.sin(t * 22 + r * 0.7 + c) * 0.5 + 0.5, k = clamp(level[s] * (0.6 + wob)), q = dx * (0.17 + k * 0.3); if (k > 0.06) x.fillStyle = `rgba(226,87,43,${0.5 + k * 0.5})`; x.beginPath(); x.arc(cx - gw / 2 + dx * (c + 0.5), gy - gh / 2 + dy * (r + 0.5), q, 0, TAU); x.fill(); if (k > 0.06) x.fillStyle = `rgba(${ink},.55)`; } });
    });
    const pill = (x, X, Y, w, h, k) => { x.beginPath(); x.roundRect(X, Y, w, h, w * k); };
  }
}
