/* The Sevrin Meridian 39, drawn in code: a lathe for the case, canvases for the printing, gears that turn, and the visitor's own time on the hands. One unit is one centimetre. The dial faces +Z, twelve o'clock is +Y. */
import { THREE, RoundedBoxGeometry, stage, softboxes, patch, calm, Composer, Render, UnrealBloomPass, Output } from "/lib/three-kit.js";

const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (x) => x * x * (3 - 2 * x);
const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (o) => new THREE.MeshPhysicalMaterial(o), MS = (o) => new THREE.MeshStandardMaterial(o);
const sheet = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const tex = (c, colour = true) => { const t = new THREE.CanvasTexture(c); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rest = () => new Promise((r) => setTimeout(r, 0));

export const METALS = {
  steel: { name: "Steel", price: 7900, bracelet: 1400, case: "#c3c6c9", hands: "#d9dbde", ink: "#d3d6d9", polish: 0.1, brush: 0.24 },
  rose: { name: "Rose gold", price: 21500, bracelet: 9200, case: "#e0a68c", hands: "#ebbaa2", ink: "#e4b199", polish: 0.1, brush: 0.24 },
  ti: { name: "Titanium", price: 9100, bracelet: 1600, case: "#a9acaf", hands: "#d6d8db", ink: "#c9cbce", polish: 0.16, brush: 0.36 },
  titan: { name: "Black titanium", price: 9800, bracelet: 1900, case: "#2e2f33", hands: "#d4d6d9", ink: "#b4b7bc", polish: 0.17, brush: 0.32 },
};
/** Sunburst dials: centre colour, rim colour, the ink they are printed with, and how metallic the lacquer is. */
export const DIALS = {
  slate: { name: "Slate", base: "#4b525b", edge: "#1a1d21", ink: "#f2f2ef", metal: 0.55 },
  glacier: { name: "Glacier", base: "#dcdcd8", edge: "#a9aaa8", ink: "#16181b", metal: 0.35 },
  forest: { name: "Forest", base: "#2f6049", edge: "#0b2017", ink: "#f2efe4", metal: 0.55 },
  tide: { name: "Tide", base: "#2c5390", edge: "#0b1830", ink: "#f2f2f0", metal: 0.6 },
  salmon: { name: "Salmon", base: "#e7a58a", edge: "#a85e48", ink: "#2b1c17", metal: 0.45 },
  ink: { name: "Ink", base: "#1f2024", edge: "#060607", ink: "#efeeea", metal: 0.5 },
  alpine: { name: "Alpine green", base: "#25633f", edge: "#04150b", ink: "#f2efe4", metal: 0.62 },
  fume: { name: "Green fumé", base: "#57a06a", edge: "#020604", ink: "#f1efe6", metal: 0.55, fume: true },
  graphite: { name: "Graphite", base: "#3c3e43", edge: "#111214", ink: "#f0efea", metal: 0.42 },
};
/** The collection. Every model keeps its own case size, metal, dial, bezel, hands and strap. Prices are in Swiss francs and fictional. */
export const MODELS = {
  meridian: { name: "Meridian 39 GMT", script: "Meridian", sub: "AUTOMATIC", mm: 39, metal: "steel", dial: "slate", bezel: "gmt", tones: ["#0b0c0e", "#24272c"], strap: "ink", gmt: true, date: true, price: 7900, ref: "0412", line: "The one on the first page. A second time zone and a bezel that knows day from night." },
  alpen: { name: "Alpenglas 38", script: "Alpenglas", sub: "AUTOMATIC · CHRONOMETER", mm: 38, metal: "steel", dial: "alpine", bezel: "smooth", strap: "bracelet", date: true, price: 6900, ref: "0388", line: "Green the way a pine forest is green at four in the afternoon. Turn it and the dial goes from emerald to nearly black." },
  verdure: { name: "Verdure 37 Fumé", script: "Verdure", sub: "FUMÉ · HAND-FINISHED", mm: 37, metal: "rose", dial: "fume", bezel: "smooth", strap: "cognac", date: false, price: 19800, ref: "0371", line: "Bright in the middle and nearly black at the edge, like a bottle held up to a window. Gold, no date, no hurry." },
  abysse: { name: "Abysse 42 Diver", script: "Abysse", sub: "300 M · DIVER", mm: 42, metal: "steel", dial: "tide", bezel: "dive", tones: ["#0f2246", "#0f2246"], strap: "bracelet", date: true, price: 8400, ref: "0420", line: "A blue ceramic bezel that only turns one way, so a mistake can only make the dive shorter." },
  salon: { name: "Salon 36", script: "Salon", sub: "AUTOMATIC", mm: 36, metal: "steel", dial: "salmon", bezel: "smooth", strap: "smoke", date: false, price: 6200, ref: "0360", line: "Pink, small and thin. Made for cuffs, long dinners and people who arrive early." },
  nocturne: { name: "Nocturne 40 GMT", script: "Nocturne", sub: "AUTOMATIC", mm: 40, metal: "steel", dial: "ink", bezel: "gmt", tones: ["#0a0a0c", "#4e121b"], strap: "bracelet", gmt: true, date: true, price: 9200, ref: "0401", line: "Black dial, wine and black bezel. For overnight flights, and for the people waiting at the other end." },
  arete: { name: "Arête Ti 40", script: "Arête", sub: "TITANIUM · 200 M", mm: 40, metal: "ti", dial: "graphite", bezel: "dive", tones: ["#151619", "#151619"], strap: "olive", date: true, price: 7400, ref: "0405", line: "Titanium, so it weighs about as much as a good pen. Made for walking up things." },
  opaline: { name: "Opaline 39", script: "Opaline", sub: "AUTOMATIC", mm: 39, metal: "steel", dial: "glacier", bezel: "smooth", strap: "ink", date: true, price: 6600, ref: "0390", line: "Silver-white, matte, and readable in a dark restaurant. The quietest watch we make." },
};
export const STRAPS = {
  ink: { name: "Ink calf", leather: "#222125", stitch: "#3a3940", lining: "#2a2723" },
  cognac: { name: "Cognac calf", leather: "#7b3d1a", stitch: "#e2cda7", lining: "#c9ab86" },
  smoke: { name: "Smoke suede", leather: "#615b55", stitch: "#a49c93", lining: "#3b3733", suede: true },
  olive: { name: "Olive calf", leather: "#434a2b", stitch: "#d0c8a6", lining: "#b9a98a" },
  bracelet: { name: "Three-link bracelet", bracelet: true },
};
export const ZONES = [
  ["", "Where you are"], ["Europe/London", "London"], ["America/New_York", "New York"], ["Asia/Dubai", "Dubai"], ["Asia/Kolkata", "Mumbai"], ["Asia/Tokyo", "Tokyo"], ["Australia/Sydney", "Sydney"], ["America/Los_Angeles", "Los Angeles"], ["America/Sao_Paulo", "São Paulo"], ["Asia/Singapore", "Singapore"], ["Asia/Kathmandu", "Kathmandu"], ["Pacific/Honolulu", "Honolulu"],
];

/** The parts, from the glass to the back, with how far each one floats when the watch is taken apart. */
export const PARTS = {
  crystal: ["Sapphire crystal", "Domed, and treated against reflection on the inside only. The outside meets the world, so it is left hard.", 2.6],
  bezel: ["24-hour bezel", "Ceramic, two tones. The light half is day, the dark half is night, wherever the red hand happens to be.", 2.05],
  hands: ["Hands", "Four of them. Hours, minutes, seconds, and a red one that lives in another city.", 1.45],
  dial: ["Dial", "Brass, brushed from the centre outwards, then lacquered six times. The light runs round it like a clock.", 0.85],
  case: ["Case", "Thirty-nine millimetres, brushed on top, polished on the sides. Turned from one bar of metal.", 0],
  plate: ["Main plate", "The floor of the movement, covered in overlapping circles that nobody will ever see. Except you, now.", -0.72],
  train: ["Gear train", "Four wheels that turn seventy hours of stored spring into seconds, minutes and hours.", -1.02],
  balance: ["Balance wheel", "It swings four times a second, which is eight ticks, which is the whole point.", -1.32],
  escapement: ["Escapement", "The escape wheel and the pallet fork. They let the spring out one tooth at a time.", -1.18],
  bridges: ["Bridges", "They hold the wheels in place. The stripes are cut by hand with a wooden wheel, at an angle of twenty-five degrees.", -1.66],
  rotor: ["Rotor", "A half moon on a ball bearing. Every time your arm moves, it winds the spring a little.", -2.25],
  caseback: ["Caseback", "Sapphire in the middle, your words around it. Screwed down to a hundred metres.", -2.95],
};

const fmts = new Map();
/** The wall clock in any time zone, from the browser's own time zone database. */
export function zoneParts(tz, d = new Date()) {
  let f = fmts.get(tz || "_"); if (!f) { f = new Intl.DateTimeFormat("en-GB", { timeZone: tz || undefined, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }); fmts.set(tz || "_", f); }
  const p = {}; for (const x of f.formatToParts(d)) p[x.type] = x.value; return { h: +p.hour % 24, m: +p.minute, s: +p.second, y: +p.year, mo: +p.month, d: +p.day };
}
/** Minutes that a time zone is ahead of UTC, right now. */
export function zoneOffset(tz, d = new Date()) { if (!tz) return -d.getTimezoneOffset(); const p = zoneParts(tz, d); return Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.m, p.s) - Math.floor(d.getTime() / 1000) * 1000) / 60000); }

/* ---------- Printing ---------- */

function fonts(el) { const css = getComputedStyle(el), f = (n, b) => css.getPropertyValue(`--f-${n}`).trim() || b; return { serif: f("bodoni", "serif"), sans: f("geist", "sans-serif") }; }

/** Text along a circle. Top arcs read clockwise, bottom arcs anticlockwise, so both read left to right. */
function arc(x, text, r, size, font, top = true, pre = "500") {
  x.save(); x.font = `${pre} ${size}px ${font}`; x.textAlign = "center"; x.textBaseline = "middle";
  const gap = size * 0.18, w = [...text].map((c) => x.measureText(c).width + gap), all = w.reduce((a, b) => a + b, 0) - gap; let at = -all / 2;
  [...text].forEach((c, i) => { const s = (at + w[i] / 2 - gap / 2) / r, a = top ? -Math.PI / 2 + s : Math.PI / 2 - s; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(top ? a + Math.PI / 2 : a - Math.PI / 2); x.fillText(c, 0, 0); x.restore(); at += w[i]; });
  x.restore();
}

function noise(x, n, a, light = true) { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${light ? "255,255,255" : "0,0,0"},${Math.random() * a})`; x.fillRect(Math.random() * x.canvas.width, Math.random() * x.canvas.height, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5); } }

function paintDial(x, N, d, metal, F, m = MODELS.meridian) {
  const R = 1.57, k = N / 2 / R; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, N, N); x.translate(N / 2, N / 2);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, N / 2); const mix = (a, t) => new THREE.Color(d.base).lerp(new THREE.Color(a), t).getStyle(); if (d.fume) { g.addColorStop(0, mix("#ffffff", 0.12)); g.addColorStop(0.3, d.base); g.addColorStop(0.68, mix(d.edge, 0.7)); g.addColorStop(0.92, d.edge); g.addColorStop(1, d.edge); } else { g.addColorStop(0, mix("#ffffff", 0.08)); g.addColorStop(0.55, d.base); g.addColorStop(0.86, mix(d.edge, 0.55)); g.addColorStop(1, d.edge); }
  x.fillStyle = g; x.fillRect(-N / 2, -N / 2, N, N);
  // Fine radial brushing, so the sunburst is there even where the light is not.
  for (let i = 0; i < 1400; i++) { const a = Math.random() * TAU, r0 = Math.random() * 40; x.strokeStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "0,0,0"},${0.025 + Math.random() * 0.03})`; x.lineWidth = 1 + Math.random(); x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * N, Math.sin(a) * N); x.stroke(); }
  x.fillStyle = x.strokeStyle = d.ink;
  // The railway minute track.
  x.lineWidth = 0.006 * k; for (const r of [1.425, 1.5]) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, five = i % 5 === 0; if (five && i % 15 === 0) continue; x.save(); x.rotate(a); x.lineWidth = (five ? 0.022 : 0.008) * k; x.beginPath(); x.moveTo(0, -1.425 * k); x.lineTo(0, -(five ? 1.53 : 1.5) * k); x.stroke(); x.restore(); }
  for (let i = 0; i < 4; i++) { x.save(); x.rotate((i / 4) * TAU); x.beginPath(); x.moveTo(0, -1.39 * k); x.lineTo(-0.035 * k, -1.52 * k); x.lineTo(0.035 * k, -1.52 * k); x.closePath(); x.fill(); x.restore(); }
  const text = (s, y, size, pre, font, ls = 0, colour = d.ink) => { x.save(); x.fillStyle = colour; x.font = `${pre} ${size * k}px ${font}`; x.letterSpacing = `${ls * k}px`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, ls * k * 0.5, y * k); x.restore(); };
  text("SEVRIN", -0.6, 0.205, "600", F.serif, 0.055);
  text("COMBE-NOIRE", -0.43, 0.052, "500", F.sans, 0.028);
  text(m.script, 0.47, 0.15, "italic 400", F.serif, 0.004);
  x.save(); x.font = `500 ${0.056 * k}px ${F.sans}`; x.letterSpacing = `${0.024 * k}px`; x.textBaseline = "middle"; const a = m.gmt ? "GMT" : "", b = m.gmt ? `  ${m.sub}` : m.sub, wa = x.measureText(a).width, wb = x.measureText(b).width, sx = -(wa + wb) / 2; x.fillStyle = "#c6402a"; x.fillText(a, sx, 0.64 * k); x.fillStyle = d.ink; x.fillText(b, sx + wa, 0.64 * k); x.restore();
  void metal;
}

function paintBezel(x, N, metal, F, m = MODELS.meridian) {
  const R = 1.86, k = N / 2 / R, [top, low] = m.tones || ["#0b0c0e", "#24272c"]; x.setTransform(1, 0, 0, 1, N / 2, N / 2); x.clearRect(-N / 2, -N / 2, N, N);
  x.fillStyle = top; x.beginPath(); x.arc(0, 0, N / 2, 0, TAU); x.fill();
  x.fillStyle = low; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, N / 2, 0, Math.PI); x.fill();
  noise(x, 9000, 0.05); x.fillStyle = metal.ink; x.strokeStyle = metal.ink;
  if (m.bezel === "dive") {
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU - Math.PI / 2, r = 1.735 * k; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(a + Math.PI / 2);
      if (i === 0) { x.beginPath(); x.moveTo(0, 0.07 * k); x.lineTo(-0.075 * k, -0.06 * k); x.lineTo(0.075 * k, -0.06 * k); x.closePath(); x.fill(); x.fillStyle = "#e9eee2"; x.beginPath(); x.arc(0, -0.005 * k, 0.026 * k, 0, TAU); x.fill(); x.fillStyle = metal.ink; }
      else if (i % 10 === 0) { x.font = `500 ${0.13 * k}px ${F.sans}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i), 0, 0); }
      else if (i % 5 === 0) x.fillRect(-0.016 * k, -0.06 * k, 0.032 * k, 0.12 * k);
      else if (i < 15) x.fillRect(-0.006 * k, -0.04 * k, 0.012 * k, 0.08 * k);
      x.restore(); }
    return;
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU - Math.PI / 2, r = 1.735 * k; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(a + Math.PI / 2);
    if (i === 0) { x.beginPath(); x.moveTo(0, 0.055 * k); x.lineTo(-0.06 * k, -0.05 * k); x.lineTo(0.06 * k, -0.05 * k); x.closePath(); x.fill(); }
    else if (i % 2 === 0) { x.font = `500 ${0.12 * k}px ${F.sans}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i), 0, 0); }
    else { x.beginPath(); x.arc(0, 0, 0.018 * k, 0, TAU); x.fill(); }
    x.restore();
  }
}

function paintBack(x, N, metal, words, F, m = MODELS.meridian) {
  const R = 1.7, k = N / 2 / R; x.setTransform(1, 0, 0, 1, N / 2, N / 2); x.fillStyle = "#fff"; x.fillRect(-N / 2, -N / 2, N, N);
  for (let i = 0; i < 900; i++) { const r = (1.3 + Math.random() * 0.4) * k, a = Math.random() * TAU, l = Math.random() * 0.25; x.strokeStyle = `rgba(0,0,0,${Math.random() * 0.025})`; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, r, a, a + l); x.stroke(); }
  x.fillStyle = "#575757"; x.strokeStyle = "#575757"; x.lineWidth = 0.004 * k;
  for (const r of [1.36, 1.645]) { x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.stroke(); }
  arc(x, `${m.name.toUpperCase()} · ${metal.name.toUpperCase()} · Nº ${m.ref}`, 1.535 * k, 0.088 * k, F.sans, true);
  const w = (words || "").trim().toUpperCase(); arc(x, w || "SAPPHIRE · 100 M · COMBE-NOIRE", 1.5 * k, (w ? 0.12 : 0.088) * k, w ? F.serif : F.sans, false, w ? "600" : "500");
}

function paintStrap(x, s) {
  const W = x.canvas.width, H = x.canvas.height; x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = s.leather; x.fillRect(0, 0, W, H);
  noise(x, s.suede ? 26000 : 9000, s.suede ? 0.09 : 0.05); noise(x, s.suede ? 26000 : 9000, s.suede ? 0.12 : 0.07, false);
  const edge = new THREE.Color(s.leather).multiplyScalar(0.55).getStyle(); x.fillStyle = edge; for (const [a, b] of [[0, 0.05], [0.45, 0.55], [0.95, 1]]) x.fillRect(a * W, 0, (b - a) * W, H);
  x.fillStyle = s.lining; x.fillRect(0.555 * W, 0, 0.39 * W, H); noise(x, 5000, 0.08, false);
  // Saddle stitching: slanted dashes with a little shadow on each side.
  for (const u of [0.085, 0.415]) for (let i = 0; i < 4; i++) { const y = (i / 4) * H + H * 0.02; x.save(); x.translate(u * W, y + H * 0.08); x.rotate(-0.18); x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(-4, -H * 0.075, 8, H * 0.165); x.fillStyle = s.stitch; x.fillRect(-2.5, -H * 0.07, 5, H * 0.14); x.restore(); }
}

function perlage(N = 512) {
  const [c, x] = sheet(N); x.fillStyle = "#b9bdc1"; x.fillRect(0, 0, N, N); const s = N / 8, r = s * 0.72;
  for (let j = -1; j <= 8; j++) for (let i = -1; i <= 8; i++) { const cx = i * s + (j % 2) * s * 0.5, cy = j * s; const g = x.createConicGradient(Math.random() * TAU, cx, cy); for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, q % 2 ? "#e1e4e7" : "#9da1a6"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = "rgba(0,0,0,.16)"; x.lineWidth = 1.5; x.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/** Geneva stripes across the whole movement, with the engraving where the barrel bridge sits. Text is drawn mirrored, because it is read from behind. */
function stripes(F, words, N = 1024, rotor = false) {
  const [c, x] = sheet(N); x.fillStyle = "#c5c8cc"; x.fillRect(0, 0, N, N); x.save(); x.translate(N / 2, N / 2); x.rotate(-0.44); const w = N / 11;
  for (let i = -12; i < 12; i++) { const g = x.createLinearGradient(i * w, 0, (i + 1) * w, 0); g.addColorStop(0, "#9ea2a7"); g.addColorStop(0.3, "#e8ebee"); g.addColorStop(0.62, "#cfd2d6"); g.addColorStop(1, "#9a9ea3"); x.fillStyle = g; x.fillRect(i * w, -N, w, N * 2); }
  x.restore(); for (let i = 0; i < 2600; i++) { x.strokeStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "0,0,0"},${Math.random() * 0.07})`; const px = Math.random() * N, py = Math.random() * N; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(-0.44 + Math.PI / 2) * 40, py + Math.sin(-0.44 + Math.PI / 2) * 40); x.stroke(); }
  const k = N / 3, fy = rotor ? -1 : 1, P = (bx, by) => [N / 2 - bx * k, N / 2 + fy * by * k];
  x.fillStyle = "#b98d3c"; x.textAlign = "center"; x.textBaseline = "middle";
  const engrave = (s, bx, by, size, rot = 0, font = `600 ${size * k}px ${F.sans}`) => { const [px, py] = P(bx, by); x.save(); x.translate(px, py); x.scale(-1, 1); x.rotate(rot); x.font = font; x.letterSpacing = `${size * k * 0.18}px`; x.fillText(s, 0, 0); x.restore(); };
  if (rotor) { engrave("SEVRIN", 0, -0.78, 0.15, 0, `600 ${0.15 * k}px ${F.serif}`); engrave("S-28 · ROTOR", 0, -0.58, 0.05); }
  else { engrave(words[0], 0.7, 0.3, 0.075, 0.42); engrave(words[1], 0.66, 0.13, 0.04, 0.42); engrave("31 JEWELS · 4 HZ", -0.78, -0.86, 0.045, -0.07); }
  const t = tex(c); t.repeat.set(1 / 3, 1 / 3); t.offset.set(0.5, 0.5); return t;
}

/* ---------- Shapes ---------- */

function gear(n, r, { tooth = 0.03, spokes = 4, hub = 0.05, rim = 0.05 } = {}) {
  const s = new THREE.Shape(), w = TAU / n;
  for (let i = 0; i < n; i++) { const a = i * w; [[r - tooth, 0], [r, 0.28], [r, 0.52], [r - tooth, 0.8]].forEach(([q, f], j) => { const p = V2(Math.cos(a + f * w) * q, Math.sin(a + f * w) * q); i || j ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); }); }
  if (spokes) { const a0 = r - tooth - rim, a1 = hub + 0.02, sw = 0.22 / Math.max(0.35, r); for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU + sw, b = ((i + 1) / spokes) * TAU - sw; if (a0 - a1 < 0.04) break; const h = new THREE.Path(); h.absarc(0, 0, a0, a, b, false); h.absarc(0, 0, a1 + 0.02, b - 0.15, a + 0.15, true); s.holes.push(h); } }
  return s;
}
const extrude = (shape, depth, bevel = 0.006, seg = 1, curve = 24) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: curve });
const smooth = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru([...pts.slice(1), pts[0]].map(([a, b]) => V2(a, b))); return s; };
/** Movement drawings are made looking at the back, so x is flipped once here. */
const back = (pts) => pts.map(([bx, by]) => [-bx, -by]);
const lathe = (pts, seg = 160) => new THREE.LatheGeometry(pts.map(([r, z]) => V2(r, z)), seg).rotateX(Math.PI / 2);

function handShape(out, hole) { const s = new THREE.Shape(out.map(([a, b]) => V2(a, b))); if (hole) s.holes.push(new THREE.Path(hole.map(([a, b]) => V2(a, b)))); return s; }

/* ---------- The watch ---------- */

export async function watch(box, o = {}) {
  const { signal, progress = () => {}, bloom = false } = o;
  const S = stage(box, { signal, progress, fov: 22, exposure: 1, tone: THREE.NeutralToneMapping, });
  if (!S) return null;
  const { scene, camera, renderer, small } = S;
  if (S.glow) S.glow.enabled = false; if ("transmissionResolutionScale" in renderer) renderer.transmissionResolutionScale = small ? 0.6 : 1;
  progress(0.04); const F = fonts(box);
  await Promise.all([`600 40px ${F.serif}`, `italic 400 40px ${F.serif}`, `500 40px ${F.sans}`, `600 40px ${F.sans}`].map((f) => document.fonts.load(f).catch(() => {})));
  const model = o.model in MODELS ? o.model : "meridian", base = MODELS[model]; const state = { model, metal: o.metal in METALS ? o.metal : base.metal, dial: o.dial in DIALS ? o.dial : base.dial, strap: o.strap in STRAPS ? o.strap : base.strap, words: o.engraving || "" }; const mod = () => MODELS[state.model];

  // The studio: black, with long soft lights left and right, a strip above and a rim behind.
  scene.environment = softboxes(renderer, [
    { at: [-7, 2.5, 6], size: [3.6, 13], power: 5 }, { at: [7.5, 1, 5], size: [2.6, 12], power: 3.4 }, { at: [0, 9, 3], size: [10, 3], power: 1.6 }, { at: [-4, 6, 9], size: [3, 1.2], power: 1.2 },
    { at: [1, 2, -9], size: [12, 1.6], power: 2.4 }, { at: [-2, -7, 5], size: [7, 1.4], power: 0.8, colour: "#fff0e2" }, { at: [1.5, 0.5, 12], size: [0.9, 0.9], power: 1.6 },
  ], "#040405");
  const [bgc, bgx] = sheet(64, 64), bg = tex(bgc); scene.background = bg;
  const paintBg = (n) => { const g = bgx.createRadialGradient(32, 26, 0, 32, 30, 46); g.addColorStop(0, new THREE.Color("#2a2c30").lerp(new THREE.Color("#07080a"), n).getStyle()); g.addColorStop(0.55, new THREE.Color("#121316").lerp(new THREE.Color("#030304"), n).getStyle()); g.addColorStop(1, new THREE.Color("#050506").lerp(new THREE.Color("#010101"), n).getStyle()); bgx.fillStyle = g; bgx.fillRect(0, 0, 64, 64); bg.needsUpdate = true; };
  paintBg(0);
  const key = new THREE.DirectionalLight("#fff4e8", 1.7); key.position.set(-4.5, 7, 8); key.castShadow = true; const sm = key.shadow; sm.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sm.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.6, near: 2, far: 24 }); sm.bias = -0.0003; sm.normalBias = 0.012; scene.add(key, key.target);
  const fill = new THREE.HemisphereLight("#cfd6e0", "#0a0a0b", 0.12); const rim = new THREE.DirectionalLight("#dfe7ff", 1.1); rim.position.set(6, 3, -9); scene.add(fill, rim);

  const W = new THREE.Group(); scene.add(W); const head = new THREE.Group(); W.add(head);
  const metal = METALS[state.metal];
  const mt = {
    polish: M({ color: metal.case, metalness: 1, roughness: metal.polish }), brush: M({ color: metal.case, metalness: 1, roughness: metal.brush }), links: M({ color: new THREE.Color(metal.case).multiplyScalar(0.86), metalness: 1, roughness: Math.min(0.6, metal.brush + 0.17) }),
    hands: M({ color: metal.hands, metalness: 1, roughness: 0.09 }), accent: M({ color: "#c23a22", metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
    lume: MS({ color: "#eef2e6", roughness: 0.45, emissive: "#62f2bd", emissiveIntensity: 0 }),
    // Sapphire as a thin reflective coat. Real transmission would draw the whole watch twice a frame for a difference nobody sees through a flat crystal.
    glass: M({ color: "#ffffff", metalness: 0, roughness: 0, transparent: true, opacity: 0.08, ior: 1.77, specularIntensity: 0.5, envMapIntensity: 1.1, depthWrite: false }),
    plate: M({ color: "#8f9296", metalness: 1, roughness: 0.4, map: perlage() }), gold: M({ color: "#c99f58", metalness: 1, roughness: 0.26 }), steel: M({ color: "#b9bcc0", metalness: 1, roughness: 0.12 }),
    blued: M({ color: "#2149a8", metalness: 1, roughness: 0.2 }), ruby: M({ color: "#9a0a24", metalness: 0, roughness: 0.05, clearcoat: 1, sheen: 0, specularIntensity: 1 }), dark: MS({ color: "#08090a", roughness: 0.6 }),
  };
  mt.plate.map.repeat.set(5, 5); mt.glass.side = THREE.FrontSide;
  const add = (parent, geo, mat, { cast = true, receive = true, at, name } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; if (at) m.position.set(...at); if (name) m.name = name; parent.add(m); return m; };
  const part = (id) => { const g = new THREE.Group(); g.userData.part = id; g.userData.off = PARTS[id][2]; head.add(g); return g; };
  const P = Object.fromEntries(Object.keys(PARTS).map((id) => [id, part(id)]));
  /** Parts that can only be seen from the back or with the watch taken apart. Hidden otherwise, which saves a third of the drawing. */
  const INSIDE = ["plate", "train", "balance", "escapement", "bridges", "rotor"];
  progress(0.1); await rest();

  /* Case: brushed middle, four lugs, a fluted crown. */
  add(P.case, lathe([[1.5, -0.46], [1.79, -0.46], [1.86, -0.44], [1.9, -0.395], [1.935, -0.3], [1.955, -0.16], [1.96, 0], [1.955, 0.1], [1.94, 0.17], [1.9, 0.205], [1.62, 0.205]]), mt.brush);
  const lugGeo = (dir) => { const q = [[1.45, 0.17], [1.75, 0.165], [2.1, 0.1], [2.38, 0.0], [2.46, -0.08], [2.47, -0.18], [2.42, -0.3], [2.25, -0.36], [1.95, -0.4], [1.45, -0.4]].map(([y, z]) => V2(y * dir, z)); const g = extrude(new THREE.Shape(q), 0.3, 0.025, 3, 12); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return g; };
  for (const dir of [1, -1]) for (const x of [1.03, -1.33]) { const m = add(P.case, lugGeo(dir), [mt.polish, mt.brush]); m.position.x = x; }
  const crown = new THREE.Group(); crown.position.set(1.94, 0, -0.12); P.case.add(crown);
  add(crown, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 32).rotateZ(Math.PI / 2), mt.polish, { at: [0.06, 0, 0] });
  { const g = new THREE.CylinderGeometry(0.29, 0.29, 0.25, 180, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const a = Math.atan2(z, x), f = 1 - 0.05 * Math.pow(0.5 + 0.5 * Math.cos(a * 36), 2) - (Math.abs(p.getY(i)) > 0.12 ? 0.03 : 0); p.setXYZ(i, (x / r) * 0.29 * f, p.getY(i), (z / r) * 0.29 * f); } g.computeVertexNormals(); g.rotateZ(Math.PI / 2); add(crown, g, mt.polish, { at: [0.25, 0, 0] }); }
  add(crown, new THREE.CylinderGeometry(0.235, 0.255, 0.03, 64).rotateZ(-Math.PI / 2), mt.brush, { at: [0.385, 0, 0] });
  add(crown, new THREE.TorusGeometry(0.17, 0.012, 8, 48).rotateY(Math.PI / 2), mt.polish, { at: [0.4, 0, 0] });

  /* Bezel and its ceramic 24-hour insert. */
  add(P.bezel, lathe([[1.62, 0.2], [1.93, 0.2], [1.955, 0.225], [1.958, 0.27], [1.935, 0.33], [1.885, 0.365], [1.85, 0.37], [1.85, 0.352]]), mt.polish);
  add(P.bezel, lathe([[1.638, 0.352], [1.638, 0.378], [1.618, 0.389], [1.6, 0.37]]), mt.polish);
  const [bzc, bzx] = sheet(1024), bzt = tex(bzc); paintBezel(bzx, 1024, metal, F, base);
  const insert = add(P.bezel, new THREE.RingGeometry(1.638, 1.85, 160, 1), M({ map: bzt, metalness: 0.1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }), { at: [0, 0, 0.353] });
  const plain = add(P.bezel, new THREE.RingGeometry(1.638, 1.85, 160, 1), mt.polish, { at: [0, 0, 0.353] }); plain.visible = false;
  { const uv = insert.geometry.attributes.uv, p = insert.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3.72 + 0.5, p.getY(i) / 3.72 + 0.5); }

  /* Crystal. */
  { const h = 0.075, r = 1.63, R = (r * r + h * h) / (2 * h), g = new THREE.SphereGeometry(R, 96, 6, 0, TAU, 0, Math.asin(r / R)).rotateX(Math.PI / 2); const m = add(P.crystal, g, mt.glass, { cast: false, receive: false, at: [0, 0, 0.44 - R] }); m.renderOrder = 2; }

  /* Dial, flange, indices and the date. */
  const [dc, dx] = sheet(2048), dialTex = tex(dc); paintDial(dx, 2048, DIALS[state.dial], metal, F, base);
  const [ac, ax] = sheet(256); { const im = ax.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = (i + 0.5) / 128 - 1, v = 1 - (j + 0.5) / 128, l = Math.hypot(u, v) || 1, q = (j * 256 + i) * 4; im.data[q] = (-v / l * 0.5 + 0.5) * 255; im.data[q + 1] = (u / l * 0.5 + 0.5) * 255; im.data[q + 2] = 255; im.data[q + 3] = 255; } ax.putImageData(im, 0, 0); }
  const dialMat = M({ map: dialTex, metalness: DIALS[state.dial].metal, roughness: 0.3, anisotropy: 0.85, anisotropyMap: tex(ac, false), clearcoat: 0.6, clearcoatRoughness: 0.12 });
  add(P.dial, new THREE.CircleGeometry(1.57, 160), dialMat, { cast: false });
  const flange = add(P.dial, new THREE.CylinderGeometry(1.64, 1.565, 0.26, 160, 1, true).rotateX(Math.PI / 2), M({ color: DIALS[state.dial].edge, metalness: 0.3, roughness: 0.45, side: THREE.BackSide }), { cast: false, at: [0, 0, 0.13] });
  const hours = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 0, 0], idx = new THREE.InstancedMesh(new RoundedBoxGeometry(0.085, 0.3, 0.045, 2, 0.016), mt.hands, 12), lum = new THREE.InstancedMesh(new THREE.BoxGeometry(0.042, 0.235, 0.012), mt.lume, 12);
  { const q = new THREE.Object3D(); hours.forEach((h, i) => { const a = (h / 12) * TAU, sx = i === 10 ? -0.07 : i === 11 ? 0.07 : 0, r = h === 6 || h === 9 ? 1.21 : 1.2, x = Math.sin(a) * r + sx, y = Math.cos(a) * r; q.position.set(x, y, 0.024); q.rotation.set(0, 0, -a); q.updateMatrix(); idx.setMatrixAt(i, q.matrix); q.position.z = 0.046; q.updateMatrix(); lum.setMatrixAt(i, q.matrix); }); }
  idx.castShadow = true; lum.castShadow = false; P.dial.add(idx, lum);
  const [dtc, dtx] = sheet(128, 96), dateTex = tex(dtc); let shownDay = 0; const paintDate = (n) => { dtx.fillStyle = "#f3f1eb"; dtx.fillRect(0, 0, 128, 96); dtx.fillStyle = "#121212"; dtx.font = `600 70px ${F.sans}`; dtx.textAlign = "center"; dtx.textBaseline = "middle"; dtx.fillText(String(n), 64, 52); dateTex.needsUpdate = true; shownDay = n; };
  paintDate(new Date().getDate());
  const dates = [add(P.dial, new THREE.PlaneGeometry(0.235, 0.176), MS({ map: dateTex, roughness: 0.5 }), { cast: false, at: [1.14, 0, 0.004] })];
  { const s = new THREE.Shape([V2(-0.155, -0.125), V2(0.155, -0.125), V2(0.155, 0.125), V2(-0.155, 0.125)]); s.holes.push(new THREE.Path([V2(-0.118, -0.088), V2(-0.118, 0.088), V2(0.118, 0.088), V2(0.118, -0.088)])); dates.push(add(P.dial, extrude(s, 0.018, 0.006, 1, 4), mt.hands, { at: [1.14, 0, 0.002] })); }

  /* Hands. Each one turns on its own pivot; the lume sits inside a polished frame. */
  const hand = (z) => { const g = new THREE.Group(); g.position.z = z; P.hands.add(g); return g; };
  const H = { gmt: hand(0.06), hour: hand(0.082), minute: hand(0.104), second: hand(0.128) };
  add(H.hour, extrude(handShape([[-0.05, 0], [0.05, 0], [0.058, 0.76], [0, 0.93], [-0.058, 0.76]], [[-0.033, 0.16], [0.033, 0.16], [0.036, 0.75], [0, 0.865], [-0.036, 0.75]]), 0.01, 0.006), mt.hands);
  add(H.hour, extrude(handShape([[-0.033, 0.16], [0.033, 0.16], [0.036, 0.75], [0, 0.865], [-0.036, 0.75]]), 0.008, 0), mt.lume, { at: [0, 0, 0.002] });
  add(H.hour, new THREE.CylinderGeometry(0.085, 0.085, 0.02, 48).rotateX(Math.PI / 2), mt.hands, { at: [0, 0, 0.006] });
  add(H.minute, extrude(handShape([[-0.04, 0], [0.04, 0], [0.046, 1.24], [0, 1.4], [-0.046, 1.24]], [[-0.024, 0.2], [0.024, 0.2], [0.027, 1.22], [0, 1.335], [-0.027, 1.22]]), 0.01, 0.006), mt.hands);
  add(H.minute, extrude(handShape([[-0.024, 0.2], [0.024, 0.2], [0.027, 1.22], [0, 1.335], [-0.027, 1.22]]), 0.008, 0), mt.lume, { at: [0, 0, 0.002] });
  add(H.minute, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 48).rotateX(Math.PI / 2), mt.hands, { at: [0, 0, 0.006] });
  add(H.gmt, extrude(handShape([[-0.011, 0], [0.011, 0], [0.011, 1.24], [0.075, 1.24], [0, 1.5], [-0.075, 1.24], [-0.011, 1.24]]), 0.008, 0.004), mt.accent);
  add(H.gmt, extrude(handShape([[0.042, 1.27], [0, 1.43], [-0.042, 1.27]]), 0.006, 0), mt.lume, { at: [0, 0, 0.008] });
  add(H.gmt, new THREE.CylinderGeometry(0.06, 0.06, 0.016, 40).rotateX(Math.PI / 2), mt.accent, { at: [0, 0, 0.004] });
  add(H.second, extrude(handShape([[-0.014, -0.36], [0.014, -0.36], [0.006, 1.5], [-0.006, 1.5]]), 0.006, 0.003), mt.hands);
  add(H.second, new THREE.TorusGeometry(0.052, 0.013, 10, 40), mt.hands, { at: [0, 1.17, 0.006] }); add(H.second, new THREE.CircleGeometry(0.043, 32), mt.lume, { at: [0, 1.17, 0.009] });
  add(H.second, new THREE.CylinderGeometry(0.075, 0.075, 0.012, 40).rotateX(Math.PI / 2), mt.hands, { at: [0, -0.27, 0.004] });
  add(H.second, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 40).rotateX(Math.PI / 2), mt.hands, { at: [0, 0, 0.012] });
  progress(0.3); await rest();

  /* The movement, seen through the back. */
  const words = ["SEVRIN S-28", "UNADJUSTED FOR SENTIMENT"];
  const bridgeMat = M({ color: "#8e9195", map: stripes(F, words), metalness: 1, roughness: 0.24, anisotropy: 0.35, anisotropyRotation: 0.44 + Math.PI / 2 });
  const rotorMat = M({ color: "#8e9195", map: stripes(F, words, 1024, true), metalness: 1, roughness: 0.24, anisotropy: 0.35, anisotropyRotation: 0.44 + Math.PI / 2 });
  add(P.plate, new THREE.CylinderGeometry(1.5, 1.5, 0.1, 128).rotateX(Math.PI / 2), mt.plate, { at: [0, 0, -0.25] });
  const G = {}; const wheel = (id, parent, n, r, bx, by, z, o2) => { const g = new THREE.Group(); g.position.set(-bx, -by, z); parent.add(g); add(g, extrude(gear(n, r, o2), 0.018, 0.003, 1, 6), mt.gold); add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.06, 20).rotateX(Math.PI / 2), mt.steel, { at: [0, 0, -0.02] }); G[id] = g; return g; };
  wheel("centre", P.train, 80, 0.42, 0, 0, -0.335); wheel("third", P.train, 72, 0.32, 0.55, 0.32, -0.335); wheel("fourth", P.train, 70, 0.27, 0.66, -0.2, -0.335);
  wheel("barrel", P.train, 90, 0.56, -0.55, 0.42, -0.36, { tooth: 0.025, spokes: 0 });
  wheel("escape", P.escapement, 15, 0.14, 0.4, -0.6, -0.345, { tooth: 0.05, spokes: 3, hub: 0.03, rim: 0.03 });
  const fork = new THREE.Group(); fork.position.set(-0.22, 0.72, -0.36); P.escapement.add(fork); add(fork, new THREE.BoxGeometry(0.28, 0.03, 0.015), mt.steel, { at: [0.08, 0, 0] }); add(fork, new THREE.BoxGeometry(0.03, 0.1, 0.015), mt.steel, { at: [0.2, 0, 0] }); for (const s of [-1, 1]) add(fork, new THREE.BoxGeometry(0.02, 0.035, 0.02), mt.ruby, { at: [0.2, s * 0.05, -0.005] });
  // Balance: glucydur rim, two arms, a blued hairspring that breathes with it.
  const bal = new THREE.Group(); bal.position.set(0.15, 0.78, -0.35); P.balance.add(bal);
  add(bal, new THREE.TorusGeometry(0.3, 0.024, 10, 72), mt.gold); add(bal, new THREE.BoxGeometry(0.6, 0.03, 0.018), mt.gold); add(bal, new THREE.BoxGeometry(0.03, 0.6, 0.018), mt.gold);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; add(bal, new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12).rotateX(Math.PI / 2), mt.gold, { at: [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0] }); }
  const spring = new THREE.Group(); spring.position.copy(bal.position); spring.position.z = -0.368; P.balance.add(spring);
  { const pts = []; for (let i = 0; i <= 900; i++) { const t = i / 900, a = t * 13 * TAU, r = 0.05 + t * 0.19; pts.push(V3(Math.cos(a) * r, Math.sin(a) * r, 0)); } add(spring, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.0045, 3, false), mt.blued, { cast: false }); }
  // Bridges, with polished bevels on every edge.
  const bridge = (pts, z = -0.425, d = 0.05) => add(P.bridges, extrude(smooth(back(pts)), d, 0.009, 2, 40), [bridgeMat, mt.steel], { at: [0, 0, z] });
  bridge([[-1.33, 0.25], [-1.2, 0.98], [-0.45, 1.25], [0.12, 0.98], [0.28, 0.42], [-0.1, -0.08], [-0.85, -0.32]]);
  bridge([[0.18, 0.78], [0.9, 0.72], [1.22, 0.12], [1.05, -0.38], [0.78, -0.36], [0.5, 0.0], [0.3, 0.35]]);
  bridge([[-1.38, -0.62], [-1.3, -1.12], [-0.35, -1.05], [0.02, -0.98], [0.3, -0.86], [0.2, -0.62], [-0.08, -0.6], [-0.6, -0.55]], -0.435);
  wheel("ratchet", P.bridges, 54, 0.36, -0.55, 0.42, -0.44, { tooth: 0.022, spokes: 0 }); G.ratchet.children[0].scale.z = 0.6; G.ratchet.children[0].material = mt.steel;
  const jewels = [[0.55, 0.32], [0.66, -0.2], [0.4, -0.6], [-0.15, -0.78], [0.22, 0.06], [0.95, 0.35]], screws = [[-1.15, 0.85], [-0.95, -0.1], [-0.2, 1.05], [1.0, 0.55], [0.95, -0.25], [-1.2, -0.85], [-0.6, -0.95], [-1.3, 0.35]];
  const cha = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.062, 0.062, 0.016, 32).rotateX(Math.PI / 2), mt.gold, jewels.length), rub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 20, 10), mt.ruby, jewels.length);
  const scr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 24).rotateX(Math.PI / 2), mt.blued, screws.length), slot = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 0.014, 0.02), mt.dark, screws.length);
  { const q = new THREE.Object3D(); jewels.forEach(([bx, by], i) => { q.position.set(-bx, -by, -0.444); q.rotation.set(0, 0, 0); q.scale.set(1, 1, 1); q.updateMatrix(); cha.setMatrixAt(i, q.matrix); q.position.z = -0.449; q.scale.set(1, 1, 0.45); q.updateMatrix(); rub.setMatrixAt(i, q.matrix); });
    screws.forEach(([bx, by], i) => { q.position.set(-bx, -by, -0.444); q.scale.set(1, 1, 1); q.rotation.set(0, 0, i * 1.3); q.updateMatrix(); scr.setMatrixAt(i, q.matrix); q.position.z = -0.452; q.updateMatrix(); slot.setMatrixAt(i, q.matrix); }); }
  P.bridges.add(cha, rub, scr, slot); [cha, rub, scr, slot].forEach((m) => (m.castShadow = m.receiveShadow = true));
  // Rotor: a skeleton half moon with a heavy gold rim.
  const rotor = new THREE.Group(); rotor.position.z = -0.5; P.rotor.add(rotor);
  { const s = new THREE.Shape(); s.absarc(0, 0, 1.4, Math.PI * 1.02, Math.PI * 1.98, false); s.absarc(0, 0, 0.17, -0.25, Math.PI + 0.25, false); const h1 = new THREE.Path(); h1.absarc(0, 0, 1.06, Math.PI * 1.12, Math.PI * 1.42, false); h1.absarc(0, 0, 0.5, Math.PI * 1.38, Math.PI * 1.16, true); const h2 = new THREE.Path(); h2.absarc(0, 0, 1.06, Math.PI * 1.58, Math.PI * 1.88, false); h2.absarc(0, 0, 0.5, Math.PI * 1.84, Math.PI * 1.62, true); s.holes.push(h1, h2);
    add(rotor, extrude(s, 0.03, 0.008, 2, 64), [rotorMat, mt.steel]);
    const rim = new THREE.Shape(); rim.absarc(0, 0, 1.42, Math.PI * 1.02, Math.PI * 1.98, false); rim.absarc(0, 0, 1.15, Math.PI * 1.98, Math.PI * 1.02, true); add(rotor, extrude(rim, 0.03, 0.008, 2, 64), mt.gold, { at: [0, 0, -0.02] });
    add(rotor, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 48).rotateX(Math.PI / 2), mt.steel, { at: [0, 0, 0] }); add(rotor, new THREE.TorusGeometry(0.13, 0.016, 8, 40), mt.gold, { at: [0, 0, -0.03] }); }
  progress(0.45); await rest();

  /* Caseback: polished steps, an engraved ring and a sapphire window. */
  add(P.caseback, lathe([[1.7, -0.621], [1.73, -0.618], [1.785, -0.585], [1.812, -0.53], [1.812, -0.455]]), mt.polish);
  add(P.caseback, lathe([[1.226, -0.535], [1.226, -0.595], [1.262, -0.615], [1.3, -0.622]]), mt.polish);
  const [bkc, bkx] = sheet(1024), backTex = tex(bkc); paintBack(bkx, 1024, metal, state.words, F, base);
  const backRing = add(P.caseback, new THREE.RingGeometry(1.298, 1.702, 160, 1).rotateY(Math.PI), M({ color: metal.case, metalness: 1, roughness: 0.16, map: backTex, bumpMap: backTex, bumpScale: 0.5 }), { at: [0, 0, -0.622] });
  { const uv = backRing.geometry.attributes.uv, p = backRing.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, -p.getX(i) / 3.4 + 0.5, p.getY(i) / 3.4 + 0.5); }
    const bglass = add(P.caseback, new THREE.CircleGeometry(1.235, 96).rotateY(Math.PI), mt.glass, { cast: false, receive: false, at: [0, 0, -0.606] }); bglass.renderOrder = 2;

  /* Strap and bracelet: swept along a curve that can open flat. */
  const strap = new THREE.Group(); W.add(strap); const links = new THREE.Group(); W.add(links);
  const CLOSED = [[2.05, -0.14], [2.6, -0.22], [2.98, -0.62], [3.16, -1.3], [3.08, -2.1], [2.62, -2.9], [1.85, -3.5], [0.95, -3.86], [0, -3.98]];
  const OPEN = [[2.05, -0.14], [2.75, -0.18], [3.55, -0.26], [4.35, -0.38], [5.15, -0.52], [5.95, -0.68], [6.75, -0.86], [7.55, -1.06], [8.35, -1.28]];
  const SEG = 44, RING = 32, curve = (k, dir) => new THREE.CatmullRomCurve3(CLOSED.map(([y, z], i) => V3(0, lerp(y, OPEN[i][0], k) * dir, lerp(z, OPEN[i][1], k))), false, "centripetal");
  const [stc, stx] = sheet(512, 256), strapTex = tex(stc); strapTex.wrapS = strapTex.wrapT = THREE.RepeatWrapping;
  const [grc, grx] = sheet(256); grx.fillStyle = "#808080"; grx.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const r = 1 + Math.random() * 3; grx.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.25})`; grx.beginPath(); grx.arc(Math.random() * 256, Math.random() * 256, r, 0, TAU); grx.fill(); } const grain = tex(grc, false); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(4, 4);
  const leather = M({ map: strapTex, bumpMap: grain, bumpScale: 0.6, roughness: 0.6, sheen: 0.4, sheenRoughness: 0.6, sheenColor: "#3b3936", clearcoat: 0.15, clearcoatRoughness: 0.5, side: THREE.DoubleSide });
  const sweep = (dir) => { const g = new THREE.BufferGeometry(), n = (SEG + 1) * (RING + 1), idx2 = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i < SEG; i++) for (let j = 0; j < RING; j++) { const a = i * (RING + 1) + j, b = a + RING + 1; dir > 0 ? idx2.push(a, b, a + 1, b, b + 1, a + 1) : idx2.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(idx2); const m = add(strap, g, leather); m.userData.dir = dir; m.frustumCulled = false; return m; };
  const halves = [sweep(1), sweep(-1)], X = V3(1, 0, 0), tmp = V3(0, 0, 0), nrm = V3(0, 0, 0);
  const shape = (s) => { const w = lerp(2.0, 1.72, s), t = lerp(0.37, 0.3, s); return [w, t]; };
  /** A rounded rectangle, 33 points from the right edge round over the top, with u laid out for the strap picture. */
  const section = (w, t) => { const r = t / 2 * 0.92, hw = w / 2 - r, out = []; const arcPts = (cx, a0, a1, u0, u1, n, first) => { for (let i = first ? 0 : 1; i <= n; i++) { const f = i / n, a = a0 + (a1 - a0) * f; out.push([cx + Math.cos(a) * r, Math.sin(a) * r * (t / 2 / r), u0 + (u1 - u0) * f]); } }; const line = (x0, x1, y, u0, u1, n) => { for (let i = 1; i <= n; i++) { const f = i / n; out.push([x0 + (x1 - x0) * f, y, u0 + (u1 - u0) * f]); } };
    arcPts(hw, 0, Math.PI / 2, 0, 0.05, 4, true); line(hw, -hw, t / 2, 0.05, 0.45, 10); arcPts(-hw, Math.PI / 2, Math.PI, 0.45, 0.5, 4); arcPts(-hw, Math.PI, Math.PI * 1.5, 0.5, 0.55, 4); line(-hw, hw, -t / 2, 0.55, 0.95, 6); arcPts(hw, Math.PI * 1.5, Math.PI * 2, 0.95, 1, 4); return out; };
  const buildStrap = (k) => { for (const m of halves) { const dir = m.userData.dir, c = curve(k, dir), p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, L = c.getLength(); for (let i = 0; i <= SEG; i++) { const s = i / SEG, at = c.getPointAt(s), tg = c.getTangentAt(s); nrm.crossVectors(X, tg).multiplyScalar(dir).normalize(); const [w, t] = shape(s), sec = section(w, t); for (let j = 0; j <= RING; j++) { const [a, b, u] = sec[j]; tmp.copy(at).addScaledVector(nrm, b); tmp.x += a; const q = i * (RING + 1) + j; p.setXYZ(q, tmp.x, tmp.y, tmp.z); uv.setXY(q, u, (s * L) / 0.9); } } p.needsUpdate = uv.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); } };
  const buckle = new THREE.Group(); strap.add(buckle); { const s = new THREE.Shape([V2(-0.98, -0.3), V2(0.98, -0.3), V2(0.98, 0.3), V2(-0.98, 0.3)]); s.holes.push(new THREE.Path([V2(-0.86, -0.19), V2(-0.86, 0.19), V2(0.86, 0.19), V2(0.86, -0.19)])); add(buckle, extrude(s, 0.05, 0.022, 3, 6), [mt.polish, mt.polish]); add(buckle, new THREE.BoxGeometry(0.07, 0.42, 0.05), mt.polish, { at: [0, 0.06, -0.02] }); buckle.position.set(0, 0, -4.17); }
  // Bracelet: instanced links laid along the same curve.
  const ROWS = 15, center = new THREE.InstancedMesh(new RoundedBoxGeometry(0.66, 0.44, 0.3, 3, 0.07), mt.polish, ROWS * 2), outer = new THREE.InstancedMesh(new RoundedBoxGeometry(0.64, 0.5, 0.33, 3, 0.08), mt.links, ROWS * 4);
  center.castShadow = outer.castShadow = center.receiveShadow = outer.receiveShadow = true; center.frustumCulled = outer.frustumCulled = false; links.add(center, outer);
  const clasp = add(links, new RoundedBoxGeometry(1.9, 1.5, 0.14, 3, 0.05), mt.brush, { at: [0, 0, -4.21] });
  const layLinks = (k) => { const q = new THREE.Object3D(), mx = new THREE.Matrix4(); let c0 = 0, o0 = 0; for (const dir of [1, -1]) { const c = curve(k, dir), L = c.getLength(); for (let i = 0; i < ROWS; i++) { const d = 0.14 + i * 0.52; if (d > L - 0.2) break; const s = d / L, at = c.getPointAt(s), tg = c.getTangentAt(s).multiplyScalar(dir); nrm.crossVectors(X, tg).normalize(); mx.makeBasis(X, tg, nrm).setPosition(at); q.matrix.copy(mx); center.setMatrixAt(c0++, mx); for (const sx of [-0.67, 0.67]) { const m2 = mx.clone().multiply(new THREE.Matrix4().makeTranslation(sx, 0.03, -0.01)); outer.setMatrixAt(o0++, m2); } } } center.count = c0; outer.count = o0; center.instanceMatrix.needsUpdate = outer.instanceMatrix.needsUpdate = true; };
  const shadow = patch(5.2, 6.8, 0.85); shadow.position.set(0, -3.37, -1.95); W.add(shadow);
  progress(0.6); await rest();

  
  /* ---------- Behaviour ---------- */
  const api = { S, W, head, parts: P, crown, state, zone: "", chrono: null, speed: 1, picked: null };
  const want = { open: 0, explode: 0, night: 0, bare: 0, lift: 0 }, now = { ...want };
  api.want = want; api.now = now;
  // Camera: aimed at a point given in the watch's own space, from a direction given in the room's.
  api.view = { yaw: -0.5, pitch: 0.06, dist: 24, elev: 0.1, swing: 0, tx: 0, ty: -0.2, tz: -1.4, sx: 0, sy: 0 }; const cam = { ...api.view }; api.cam = cam; api.drag = { yaw: 0, pitch: 0 };
  api.jump = () => { Object.assign(cam, api.view); Object.assign(now, want); };
  let shiftWas = "";
  const aim = new THREE.Vector3(), q = new THREE.Quaternion();
  const look = () => { W.rotation.set(cam.pitch + api.drag.pitch, cam.yaw + api.drag.yaw + api.spin, 0, "YXZ"); W.updateMatrixWorld(); aim.set(cam.tx, cam.ty, cam.tz).applyMatrix4(W.matrixWorld); camera.position.set(aim.x + Math.sin(cam.swing) * Math.cos(cam.elev) * cam.dist, aim.y + Math.sin(cam.elev) * cam.dist, aim.z + Math.cos(cam.swing) * Math.cos(cam.elev) * cam.dist); camera.lookAt(aim); const sh = `${S.w} ${S.h} ${cam.sx.toFixed(4)} ${cam.sy.toFixed(4)}`; if (sh !== shiftWas && S.w) { shiftWas = sh; camera.setViewOffset(S.w, S.h, -cam.sx * S.w, cam.sy * S.h, S.w, S.h); } };
  S.resize = () => { shiftWas = ""; };

  api.setMetal = (id) => { const m = METALS[id]; if (!m) return; state.metal = id; mt.polish.color.set(m.case); mt.brush.color.set(m.case); mt.links.color.set(m.case).multiplyScalar(0.86); mt.links.roughness = Math.min(0.6, m.brush + 0.17); mt.polish.roughness = m.polish; mt.brush.roughness = m.brush; mt.hands.color.set(m.hands); backRing.material.color.set(m.case); paintBezel(bzx, 1024, m, F, mod()); bzt.needsUpdate = true; paintBack(bkx, 1024, m, state.words, F, mod()); backTex.needsUpdate = true; S.dirty = true; };
  api.setDial = (id) => { const d = DIALS[id]; if (!d) return; state.dial = id; paintDial(dx, 2048, d, METALS[state.metal], F, mod()); dialTex.needsUpdate = true; dialMat.metalness = d.metal; flange.material.color.set(d.edge); S.dirty = true; };
  api.setStrap = (id) => { const s = STRAPS[id]; if (!s) return; state.strap = id; strap.visible = !s.bracelet; links.visible = !!s.bracelet; if (!s.bracelet) { paintStrap(stx, s); strapTex.needsUpdate = true; leather.roughness = s.suede ? 0.92 : 0.58; leather.clearcoat = s.suede ? 0 : 0.15; leather.sheen = s.suede ? 1 : 0.35; } S.dirty = true; };
  api.setWords = (w) => { state.words = w; paintBack(bkx, 1024, METALS[state.metal], w, F, mod()); backTex.needsUpdate = true; S.dirty = true; };
  /** Everything a model owns, applied at once. */
  const applyModel = (id) => { const m = MODELS[id]; if (!m) return; state.model = id; insert.visible = m.bezel !== "smooth"; plain.visible = m.bezel === "smooth"; H.gmt.visible = !!m.gmt; dates.forEach((x) => (x.visible = !!m.date)); W.scale.setScalar(m.mm / 39); api.setMetal(m.metal); api.setDial(m.dial); api.setStrap(m.strap); };
  let swap = null; api.spin = 0;
  /** Changes model with a short turn of the wrist, so the change happens while the watch is edge-on. */
  api.setModel = (id, quick = false) => { if (!MODELS[id] || id === state.model && !swap) return; if (quick || calm()) { swap = null; applyModel(id); return; } swap = { id, t: 0, done: false }; };
  api.modelStep = (d) => { if (!swap) return false; swap.t = Math.min(1, swap.t + d / 1.1); const e = swap.t; api.spin = Math.sin(e * Math.PI) * 1.35; if (e >= 0.5 && !swap.done) { swap.done = true; applyModel(swap.id); } if (e >= 1) { swap = null; api.spin = 0; } return true; };
  { const m = base; insert.visible = m.bezel !== "smooth"; plain.visible = m.bezel === "smooth"; H.gmt.visible = !!m.gmt; dates.forEach((x) => (x.visible = !!m.date)); W.scale.setScalar(m.mm / 39); }
  api.setMetal(state.metal); api.setStrap(state.strap); api.MODELS = MODELS; api.model = () => state.model;

  // Time. The seconds hand beats eight times a second, like the movement inside.
  let off = 0, offAt = -1e9, gmtShown = null, secShown = 0, fly = 0, mtime = 0, rotA = 0, rotV = 0, ratchet = 0, lastSec = -1;
  const beat = (ms) => { const b = Math.floor(ms / 125), f = (ms % 125) / 125; return (b + ease(Math.min(1, f * 4))) / 8; };
  api.zoneNow = () => { const n = Date.now(); if (n - offAt > 15000) { off = zoneOffset(api.zone); offAt = n; } return new Date(n + (off + new Date(n).getTimezoneOffset()) * 60000); };
  api.setZone = (tz) => { api.zone = tz || ""; offAt = -1e9; };
  /** A stopwatch on the centre seconds hand: the crown starts, stops, and sends it flying back. */
  api.press = () => { const n = performance.now(), c = api.chrono; crownIn = 1; if (!c) { api.chrono = { run: true, from: n, kept: 0 }; fly = 0.4; } else if (c.run) { c.kept += n - c.from; c.run = false; } else { api.chrono = null; fly = 0.45; } S.dirty = true; return api.chrono ? (api.chrono.run ? "run" : "stop") : "off"; };
  api.elapsed = () => { const c = api.chrono; return !c ? 0 : c.kept + (c.run ? performance.now() - c.from : 0); };
  let crownIn = 0, crownAt = 0;
  const g = V3(0, 0, 0), inv = new THREE.Quaternion();

  S.frame = (t, d) => {
    let moved = false; const k = calm() ? 1 : 1 - Math.exp(-3.2 * d);
    for (const n of Object.keys(api.view)) { const v = cam[n] + (api.view[n] - cam[n]) * k; if (Math.abs(v - cam[n]) > 1e-5) moved = true; cam[n] = v; }
    for (const n of Object.keys(want)) { let v = now[n] + (want[n] - now[n]) * (calm() ? 1 : 1 - Math.exp(-2.6 * d)); if (Math.abs(want[n] - v) < 1e-3) v = want[n]; if (v !== now[n]) { moved = true; now[n] = v; } }
    if (api.each?.(t, d)) moved = true; if (api.modelStep(d)) moved = true;
    look();
    // Strap opens and closes along its own curve.
    if (now.open !== api._open) { api._open = now.open; buildStrap(now.open); layLinks(now.open); const shut = 1 - clamp(now.open * 3); buckle.visible = clasp.visible = shut > 0.02; buckle.scale.setScalar(Math.max(0.001, shut)); clasp.scale.setScalar(Math.max(0.001, shut)); }
    const bare = now.bare > 0.5; strap.visible = !bare && !STRAPS[state.strap].bracelet; links.visible = !bare && !!STRAPS[state.strap].bracelet;
    shadow.material.opacity = clamp(1 - now.open * 2.5 - now.bare * 3 - now.explode * 3); shadow.visible = shadow.material.opacity > 0.01;
    // Exploded view and the part picked on the movement page.
    for (const [id, grp] of Object.entries(P)) { const z = grp.userData.off * now.explode + (api.picked === id ? Math.sign(grp.userData.off || 1) * 0.45 * now.lift : 0); if (Math.abs(grp.position.z - z) > 1e-5) { grp.position.z = z; } }
    { const e = now.explode; H.gmt.position.z = 0.06; H.hour.position.z = 0.082 + e * 0.16; H.minute.position.z = 0.104 + e * 0.32; H.second.position.z = 0.128 + e * 0.48; }
    // Night: the studio lights go down and the lume comes up.
    const n = now.night; scene.environmentIntensity = lerp(1, 0.035, n); key.intensity = lerp(1.7, 0.04, n); fill.intensity = lerp(0.12, 0.01, n); rim.intensity = lerp(1.1, 0.02, n); mt.lume.emissiveIntensity = n * 2.6; mt.lume.color.setRGB(lerp(0.86, 0.16, n), lerp(0.89, 0.2, n), lerp(0.8, 0.18, n));
    if (Math.abs((api._bg ?? -1) - n) > 0.004) { api._bg = n; paintBg(n); }
    if (S.glow) { S.glow.enabled = n > 0.02; S.glow.strength = n * 0.55; }
    // Hands.
    const real = new Date(), ms = real.getMilliseconds(), s = real.getSeconds(), m = real.getMinutes(), h = real.getHours();
    if (s !== lastSec) { lastSec = s; if (real.getDate() !== shownDay) paintDate(real.getDate()); }
    H.hour.rotation.z = -(((h % 12) + m / 60 + s / 3600) / 12) * TAU; H.minute.rotation.z = -((m + s / 60 + ms / 60000) / 60) * TAU;
    let sec = api.chrono ? ((api.elapsed() / 1000) % 60) : s + beat(ms); if (api.chrono) { const e = api.elapsed(); sec = Math.floor(e / 1000) % 60 + beat(e % 1000); }
    let target = (sec / 60) * TAU; if (fly > 0) { fly -= d; const from = secShown; let diff = target - from; diff = ((diff % TAU) + TAU) % TAU; secShown = fly <= 0 ? target : from + diff * Math.min(1, d * 14); target = secShown; moved = true; } secShown = target; H.second.rotation.z = -secShown;
    const z = api.zoneNow(), gt = ((z.getHours() + z.getMinutes() / 60 + z.getSeconds() / 3600) / 24) * TAU; if (gmtShown === null) gmtShown = gt; { let df = gt - gmtShown; df = Math.atan2(Math.sin(df), Math.cos(df)); if (Math.abs(df) > 1e-4) { gmtShown += calm() ? df : df * Math.min(1, d * 3.2); moved = true; } else gmtShown = gt; } H.gmt.rotation.z = -gmtShown;
    // The movement keeps its own time, so it can be slowed down to look at.
    const showBack = Math.cos(W.rotation.y) * Math.cos(W.rotation.x) < 0.45 || now.explode > 0.02; mtime += d * api.speed;
    for (const id of INSIDE) P[id].visible = showBack;
    if (showBack) {
      const sw = Math.sin(TAU * 4 * mtime); bal.rotation.z = 4.4 * sw * 0.5; spring.scale.setScalar(1 + sw * 0.035); spring.rotation.z = bal.rotation.z * 0.12; fork.rotation.z = 0.14 * Math.tanh(sw * 5);
      G.escape.rotation.z = Math.floor(mtime * 8) * (TAU / 30); G.fourth.rotation.z = -(mtime / 60) * TAU; G.third.rotation.z = (mtime / 480) * TAU; G.centre.rotation.z = -(mtime / 3600) * TAU;
      W.getWorldQuaternion(q); inv.copy(q).invert(); g.set(Math.sin(t * 0.6) * 0.25, -1, Math.sin(t * 0.37) * 0.3).applyQuaternion(inv);
      const torque = Math.sin(rotA) * g.y + Math.cos(rotA) * g.x; rotV += (torque * 14 - rotV * 1.1) * Math.min(d, 0.05) * api.speed; rotV += (api.kick || 0); api.kick = 0; rotA += rotV * Math.min(d, 0.05) * api.speed; rotor.rotation.z = rotA; ratchet += Math.abs(rotV) * d * 0.02; G.ratchet.rotation.z = -ratchet; G.barrel.rotation.z = -ratchet * 0.1;
      moved = true;
    }
    // Crown pusher.
    if (crownIn > 0) { crownAt = Math.min(1, crownAt + d * 12); if (crownAt >= 1) crownIn = 0; moved = true; } else if (crownAt > 0) { crownAt = Math.max(0, crownAt - d * 6); moved = true; } crown.position.x = 1.94 - crownAt * 0.07;
    // Only redraw when something visible changed: an eighth of a second, a camera move, or a working movement.
    const tick = Math.floor(Date.now() / 125); if (tick !== api._tick) { api._tick = tick; moved = true; }
    key.position.set(-4.5, 7, 8); key.target.position.set(0, -0.4, -1);
    return moved;
  };

  // Screen positions for labels.
  const v = new THREE.Vector3();
  api.where = (id, local = [1.95, 0.2, 0]) => { const grp = P[id]; v.set(...local); v.z += grp.position.z; v.applyMatrix4(W.matrixWorld); v.project(camera); return [(v.x * 0.5 + 0.5) * S.w, (-v.y * 0.5 + 0.5) * S.h, v.z < 1]; };
  // Picking parts on the movement page.
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  api.pick = (x, y) => { mouse.set((x / S.w) * 2 - 1, -(y / S.h) * 2 + 1); ray.setFromCamera(mouse, camera); const hits = ray.intersectObjects(head.children, true).filter((h) => h.object.visible && h.object.material !== mt.glass); for (const h of hits) { let o = h.object, c = o; while (c) { if (c === crown) return "crown"; c = c.parent; } while (o && !o.userData.part) o = o.parent; if (o) return o.userData.part; } return null; };

  buildStrap(0); layLinks(0); api._open = 0; now.open = 0; look();
  progress(0.66);
  await S.go();
  if (bloom && !small) glowLater();
  return api;

  /**
   * Bloom is only for the lume chapter, and drawing every frame through it costs half the frame rate on a laptop.
   * So the page draws straight to the screen, and the glow is built after the watch is showing, its shaders made while the page is idle.
   */
  function glowLater() {
    const fx = new Composer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })), glow = new UnrealBloomPass(new THREE.Vector2(1, 1), 0, 0.4, 0.85), size = new THREE.Vector2();
    fx.addPass(new Render(scene, camera)); fx.addPass(glow); fx.addPass(new Output()); let sized = "", warm = false;
    const fit = () => { renderer.getSize(size); const k = `${size.x} ${size.y} ${renderer.getPixelRatio()}`; if (k !== sized) { sized = k; fx.setPixelRatio(renderer.getPixelRatio()); fx.setSize(size.x, size.y); } };
    const plain = S.draw; S.draw = () => (warm && glow.enabled ? (fit(), fx.render()) : plain());
    glow.enabled = false;
    const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 600));
    idle(() => { if (o.signal?.aborted) return; const was = renderer.getRenderTarget(); fit(); renderer.setRenderTarget(fx.renderTarget1); const job = renderer.compileAsync(scene, camera, scene); renderer.setRenderTarget(was);
      job.catch(() => {}).then(() => idle(() => { if (o.signal?.aborted) return; S.glow = glow; glow.enabled = true; fit(); fx.render(); glow.enabled = false; warm = true; S.dirty = true; })); });
    o.signal?.addEventListener("abort", () => { fx.dispose(); }, { once: true });
  }
}
