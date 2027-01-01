/* The Quire Book in three dimensions, built from its own drawings: a unibody with a chamfered edge, a hinge,
   eighty keys that move, a lid with a working screen, and the desk it lives on. Every length is in metres. */
import { THREE, stage, model, texture, hdr, patch, calm, Buffers, CSS3DRenderer, CSS3DObject } from "/lib/three-kit.js";
import { W as PX, wallpaper } from "/sites/quire/os.js";

const AT = "/sites/quire/";
export const FINISH = {
  paper: { name: "Paper", c: "#a2a4a6", r: 0.42, mark: "#63666b" },
  pencil: { name: "Pencil", c: "#55575b", r: 0.36, mark: "#c9cbcf" },
  ink: { name: "Ink", c: "#263040", r: 0.34, mark: "#b4c0d8" },
  sage: { name: "Sage", c: "#87937f", r: 0.32, mark: "#c3cbbd" },
  clay: { name: "Clay", c: "#c29a83", r: 0.3, mark: "#ecd3c3" },
};
export const SIZES = { 13: { w: 0.2985, d: 0.2105 }, 14: { w: 0.3122, d: 0.2212 }, 16: { w: 0.3556, d: 0.2481 } };
export const LAYOUTS = { us: "English", de: "Deutsch", fr: "Français" };
const SWAP = { de: { KeyY: "Z", KeyZ: "Y", BracketLeft: "Ü", Semicolon: "Ö", Quote: "Ä", Minus: "ß" }, fr: { KeyQ: "A", KeyA: "Q", KeyW: "Z", KeyZ: "W", Semicolon: "M", KeyM: ["?", ","], Digit1: ["1", "&"], Digit2: ["2", "é"], Digit3: ["3", "\""], Digit4: ["4", "'"], Digit5: ["5", "("] } };
const font = (v, fall) => (getComputedStyle(document.documentElement).getPropertyValue(v).trim() || document.querySelector(".qr") && getComputedStyle(document.querySelector(".qr")).getPropertyValue(v).trim() || fall);

/* ---------- Shapes ---------- */
function rect(w, h, r, x = 0, y = 0, s = new THREE.Shape()) {
  const l = x - w / 2, b = y - h / 2; r = Math.min(r, w / 2 - 1e-6, h / 2 - 1e-6);
  s.moveTo(l + r, b); s.lineTo(l + w - r, b); s.absarc(l + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(l + w, b + h - r); s.absarc(l + w - r, b + h - r, r, 0, Math.PI / 2);
  s.lineTo(l + r, b + h); s.absarc(l + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(l, b + r); s.absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5); return s;
}
const hole = (w, h, r, x, y) => rect(w, h, r, x, y, new THREE.Path());
/** The outline of the base seen from above, with the slot at the back where the hinge lives. */
function outline(w, d, R, hw, hd, i = 0) {
  const s = new THREE.Shape(), l = -w / 2 + i, r = w / 2 - i, b = -d / 2 + i, t = d / 2 - i, n = 0.0009, R2 = R - i, a = hw / 2 + i, low = d / 2 - hd - i, P = Math.PI;
  s.moveTo(l + R2, b); s.lineTo(r - R2, b); s.absarc(r - R2, b + R2, R2, -P / 2, 0); s.lineTo(r, t - R2); s.absarc(r - R2, t - R2, R2, 0, P / 2);
  s.lineTo(a + n, t); s.absarc(a + n, t - n, n, P / 2, P); s.lineTo(a, low + n); s.absarc(a - n, low + n, n, 0, -P / 2, true); s.lineTo(-a + n, low); s.absarc(-a + n, low + n, n, -P / 2, -P, true);
  s.lineTo(-a, t - n); s.absarc(-a - n, t - n, n, 0, P / 2); s.lineTo(l + R2, t); s.absarc(l + R2, t - R2, R2, P / 2, P); s.lineTo(l, b + R2); s.absarc(l + R2, b + R2, R2, P, P * 1.5); return s;
}
/** A flat part `h` thick, lying on y = 0, with an edge that is cut at 45 degrees and then polished. */
function slab(shape, h, bevel = 0, { seg = 1, curve = 10, crease = 0.6 } = {}) {
  const b = Math.min(bevel, h / 2 - 1e-6), g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return crease ? Buffers.toCreasedNormals(g, crease) : g;
}
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/* ---------- The keyboard ---------- */
const U = 0.0187, GAP = 0.0021, FH = 0.0098, KW = 14.5 * U, KD = FH + 5 * U;
const letters = (s) => [...s].map((c) => [c, 1, `Key${c}`]);
const pair = (list) => list.map(([a, b, code]) => [[a, b], 1, code]);
const ROWS = [
  [["esc", 1.5, "Escape"], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1, `F${i + 1}`]), ["●", 1, "Power"]],
  [...pair([["~", "`", "Backquote"], ["!", "1", "Digit1"], ["@", "2", "Digit2"], ["#", "3", "Digit3"], ["$", "4", "Digit4"], ["%", "5", "Digit5"], ["^", "6", "Digit6"], ["&", "7", "Digit7"], ["*", "8", "Digit8"], ["(", "9", "Digit9"], [")", "0", "Digit0"], ["_", "-", "Minus"], ["+", "=", "Equal"]]), ["delete", 1.5, "Backspace"]],
  [["tab", 1.5, "Tab"], ...letters("QWERTYUIOP"), ...pair([["{", "[", "BracketLeft"], ["}", "]", "BracketRight"], ["|", "\\", "Backslash"]])],
  [["caps", 1.75, "CapsLock"], ...letters("ASDFGHJKL"), ...pair([[":", ";", "Semicolon"], ["\"", "'", "Quote"]]), ["return", 1.75, "Enter"]],
  [["shift", 2.25, "ShiftLeft"], ...letters("ZXCVBNM"), ...pair([["<", ",", "Comma"], [">", ".", "Period"], ["?", "/", "Slash"]]), ["shift", 2.25, "ShiftRight"]],
  [["fn", 1, "Fn"], ["ctrl", 1, "ControlLeft"], ["alt", 1, "AltLeft"], ["◆", 1.25, "MetaLeft"], ["", 5, "Space"], ["◆", 1.25, "MetaRight"], ["alt", 1, "AltRight"]],
];
/** Where every key is: centre and size, in keyboard space, which starts at its back left corner. */
function keys() {
  const out = [];
  ROWS.forEach((row, r) => {
    const top = r ? FH + GAP + (r - 1) * U : 0, deep = r ? U - GAP : FH; let x = 0;
    for (const [legend, n, code] of row) { out.push({ legend, code, x: x + (n * U) / 2, z: top + deep / 2, w: n * U - GAP, d: deep, side: x > KW / 2 ? 1 : 0 }); x += n * U; }
    if (r === 5) { const h2 = (U - GAP - GAP / 2) / 2, low = top + h2 + GAP / 2 + h2 / 2; [["◀", "ArrowLeft", 0, low], ["▲", "ArrowUp", 1, top + h2 / 2], ["▼", "ArrowDown", 1, low], ["▶", "ArrowRight", 2, low]].forEach(([l, code, c, z]) => out.push({ legend: l, code, x: x + (c + 0.5) * U, z, w: U - GAP, d: h2, side: 1, small: true })); }
  });
  return out;
}
function legends(list, layout, sans) {
  const S = 2048 / KW, [c, x] = canvas(2048, Math.ceil(KD * S)), [g, y] = canvas(c.width, c.height), swap = SWAP[layout] || {};
  x.fillStyle = "#151618"; x.fillRect(0, 0, c.width, c.height); y.fillStyle = "#000"; y.fillRect(0, 0, c.width, c.height);
  for (const k of list) {
    let L = swap[k.code] ?? k.legend; const cx = k.x * S, cz = k.z * S, w = k.w * S, d = k.d * S;
    for (const [ctx, col] of [[x, "#d8d9dc"], [y, "#fff"]]) {
      ctx.fillStyle = col; ctx.textBaseline = "middle";
      if (Array.isArray(L)) { ctx.textAlign = "center"; ctx.font = `500 ${d * 0.27}px ${sans}`; ctx.fillText(L[0], cx, cz - d * 0.2); ctx.fillText(L[1], cx, cz + d * 0.2); }
      else if (L.length === 1 || /^[▲▼◀▶●◆]$/.test(L)) { ctx.textAlign = "center"; ctx.font = `${L === "◆" ? 400 : 500} ${d * (k.small ? 0.5 : L === "◆" ? 0.3 : 0.36)}px ${sans}`; ctx.fillText(L, cx, cz + (L === "◆" ? -d * 0.18 : 0)); if (L === "◆") { ctx.font = `500 ${d * 0.2}px ${sans}`; ctx.fillText("quire", cx, cz + d * 0.22); } }
      else if (/^F\d/.test(L) || L === "esc" && k.d < 0.012) { ctx.textAlign = "center"; ctx.font = `500 ${d * 0.34}px ${sans}`; ctx.fillText(L, cx, cz); }
      else if (L) { ctx.font = `500 ${Math.min(d * 0.21, 26)}px ${sans}`; ctx.textAlign = k.side ? "right" : "left"; ctx.fillText(L, k.side ? cx + w / 2 - d * 0.16 : cx - w / 2 + d * 0.16, cz + d * 0.28); }
    }
  }
  const t = new THREE.CanvasTexture(c), e = new THREE.CanvasTexture(g); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = e.anisotropy = 8; return [t, e];
}

/* ---------- Materials ---------- */
function metal(f) { return new THREE.MeshStandardMaterial({ color: f.c, metalness: 1, roughness: f.r, envMapIntensity: 1 }); }
const dark = (c = "#0b0b0c", r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

/**
 * One Quire Book. `inside` adds the parts under the skin, for the page that takes it apart.
 * Returns the group and the handles to move it: the lid, the keys, the screen, the paint.
 */
export function book({ size = 14, finish = "paper", layout = "us", inside = false, screen = true, small = false } = {}) {
  const { w, d } = SIZES[size], F = 0.0008, BOT = 0.0011, BODY = 0.0078, PLATE = 0.00035, H = BOT + BODY + PLATE, TOP = F + H, R = 0.0095;
  const r = 0.0044, hw = w - 0.062, hd = 2 * r + 0.0003, ay = F + H / 2, az = -d / 2 + r, TL = 0.0046, L = d - r - 0.0004, y0 = TOP + 0.0009 - ay;
  const sw = w - 0.016, sh = sw / (PX / 930), sans = font("--f-geist", "system-ui, sans-serif"), serif = font("--f-newsreader", "Georgia, serif");
  const g = new THREE.Group(), base = new THREE.Group(), skin = metal(FINISH[finish]), part = (name) => { const p = new THREE.Group(); p.name = name; base.add(p); return p; };
  const mesh = (geo, mat, parent, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  g.add(base);

  /* Bottom case, feet, top case and the hinge. */
  const bottom = part("bottom"), top = part("top"), deck = part("deck");
  mesh(slab(outline(w, d, R, hw, hd, 0.00015), BOT, 0.00045, { seg: 2 }), skin, bottom).position.y = F;
  const rubber = dark("#151515", 0.92); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = mesh(new THREE.CylinderGeometry(0.0062, 0.0066, F, 24), rubber, bottom, false); f.position.set(sx * (w / 2 - 0.024), F / 2, sz * (d / 2 - 0.022)); }
  mesh(slab(outline(w, d, R, hw, hd), BODY, 0.0009, { seg: 1, curve: 12 }), skin, top).position.y = F + BOT;
  const hingeMat = dark("#1d1e21", 0.42, 0.7), hinge = mesh(new THREE.CylinderGeometry(r, r, hw - 0.0009, 40).rotateZ(Math.PI / 2), hingeMat, top); hinge.position.set(0, ay, az);

  /* Ports, cut into the sides. */
  const portMat = new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }), rimMat = new THREE.MeshStandardMaterial({ color: "#2b2c2f", roughness: 0.35, metalness: 0.8, polygonOffset: true, polygonOffsetFactor: -1 });
  const port = (side, z, pw, ph, pr) => { for (const [m, k, o] of [[rimMat, 0.0004, 0], [portMat, 0, 0.00001]]) { const p = mesh(new THREE.ShapeGeometry(rect(pw + k, ph + k, pr + k / 2), 6).rotateY(side * Math.PI / 2), m, top, false); p.position.set(side * (w / 2 + 0.00004 + o), F + BOT + BODY * 0.48, z); } };
  port(-1, -d / 2 + 0.032, 0.0124, 0.0026, 0.0012); port(-1, -d / 2 + 0.052, 0.0086, 0.0028, 0.0014); port(-1, -d / 2 + 0.067, 0.0086, 0.0028, 0.0014); port(1, -d / 2 + 0.05, 0.0086, 0.0028, 0.0014); port(1, -d / 2 + 0.08, 0.024, 0.0018, 0.0006); port(1, d / 2 - 0.05, 0.0038, 0.0038, 0.0019);

  /* The deck: a sheet with eighty holes, keys in the holes, a trackpad and two speaker grilles. */
  const list = keys(), kz0 = -d / 2 + 0.0145, TW = Math.min(0.134, w * 0.43), TD = 0.081, tz = kz0 + KD + 0.0105 + TD / 2;
  const plate = outline(w, d, R, hw, hd, 0.0012);
  for (const k of list) plate.holes.push(hole(k.w + 0.0008, k.d + 0.0008, 0.0017, k.x - KW / 2, -(kz0 + k.z)));
  plate.holes.push(hole(TW + 0.0006, TD + 0.0006, 0.0058, 0, -tz));
  mesh(slab(plate, PLATE, 0, { curve: 4, crease: 0 }), skin, deck).position.y = F + BOT + BODY;
  const floor = new THREE.MeshStandardMaterial({ color: "#09090a", roughness: 0.85 });
  for (const [pw, pd, pz] of [[KW + 0.002, KD + 0.002, kz0 + KD / 2], [TW + 0.002, TD + 0.002, tz]]) { const p = mesh(new THREE.PlaneGeometry(pw, pd).rotateX(-Math.PI / 2), floor, deck, false); p.position.set(0, F + BOT + BODY + 0.00003, pz); }
  const pad = mesh(slab(rect(TW, TD, 0.0055), 0.0003, 0.00008, { curve: 8 }), new THREE.MeshStandardMaterial({ color: FINISH[finish].c, metalness: 0.9, roughness: 0.38 }), deck, false); pad.position.set(0, F + BOT + BODY + 0.00002, tz);
  {
    const [c, x] = canvas(64, 512); x.fillStyle = "#000"; for (let i = 0; i < 9; i++) for (let j = 0; j < 82; j++) { x.beginPath(); x.arc(5 + i * 6.75 + (j % 2) * 3.3, 4 + j * 6.2, 1.6, 0, 7); x.fill(); }
    const dots = new THREE.CanvasTexture(c), gw = (w - KW) / 2 - 0.0085, mat = new THREE.MeshBasicMaterial({ color: "#000", alphaMap: dots, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    if (gw > 0.006) for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(gw, KD * 0.98).rotateX(-Math.PI / 2), mat, deck, false); p.position.set(s * (KW / 2 + 0.0042 + gw / 2), TOP + 0.00002, kz0 + KD / 2); }
  }
  const cache = new Map(), geos = list.map((k, i) => {
    const id = `${k.w.toFixed(5)} ${k.d.toFixed(5)}`; if (!cache.has(id)) cache.set(id, slab(rect(k.w, k.d, Math.min(0.0014, k.d * 0.16)), 0.0007, 0.00018, { seg: 2, curve: 3, crease: 1.2 }));
    const one = cache.get(id).clone().translate(k.x - KW / 2, F + BOT + BODY + 0.00005, kz0 + k.z), n = one.attributes.position.count; one.setAttribute("ki", new THREE.BufferAttribute(new Float32Array(n).fill(i), 1)); return one;
  });
  const keyGeo = Buffers.mergeGeometries(geos), pos = keyGeo.attributes.position, uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) { uv[i * 2] = (pos.getX(i) + KW / 2) / KW; uv[i * 2 + 1] = 1 - (pos.getZ(i) - kz0) / KD; } keyGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  let [map, glowMap] = legends(list, layout, sans); const press = new Float32Array(list.length), want = new Float32Array(list.length);
  const keyMat = new THREE.MeshStandardMaterial({ map, emissiveMap: glowMap, emissive: "#fff6e8", emissiveIntensity: 0, roughness: 0.62, metalness: 0 });
  keyMat.onBeforeCompile = (s) => { s.uniforms.press = { value: press }; s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute float ki; uniform float press[${list.length}];`).replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y -= press[int(ki + .5)] * .00055;"); };
  mesh(keyGeo, keyMat, deck, false);
  const index = new Map(list.map((k, i) => [k.code, i]));

  /* The lid: a shell, a sheet of black glass, a screen, a camera, and a name on the back. */
  const hingeAt = new THREE.Group(); hingeAt.position.set(0, ay, az); base.add(hingeAt); const lid = new THREE.Group(); hingeAt.add(lid);
  const shell = part("lid"); base.remove(shell); lid.add(shell);
  mesh(slab(rect(w, L, R), TL, 0.0008, { curve: 12 }), skin, shell).position.set(0, y0, 0);
  shell.children[0].geometry.translate(0, 0, L / 2);
  const glassMat = new THREE.MeshStandardMaterial({ color: "#040405", roughness: 0.05, metalness: 0.2, envMapIntensity: 1.3 });
  const panel = new THREE.Group(); panel.name = "display"; lid.add(panel);
  const glass = mesh(slab(rect(w - 0.0017, L - 0.0032, R - 0.0009), 0.00045, 0, { curve: 10, crease: 0 }), glassMat, panel, false); glass.geometry.translate(0, 0, (L - 0.0032) / 2 + 0.0024); glass.position.y = y0 - 0.0003;
  const zs = L - 0.0085 - sh / 2, [pc, px] = canvas(2, 2); px.fillStyle = "#222"; px.fillRect(0, 0, 2, 2);
  const shown = new THREE.CanvasTexture(pc); shown.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: shown, toneMapped: false, color: new THREE.Color(0.86, 0.86, 0.86) });
  const face = mesh(new THREE.PlaneGeometry(sw, sh).rotateX(Math.PI / 2), screenMat, panel, false); face.position.set(0, y0 - 0.0006, zs);
  { const nw = (sw * 160) / PX, nh = (sh * 29) / 930, notch = mesh(new THREE.PlaneGeometry(nw, nh).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000" }), panel, false); notch.position.set(0, y0 - 0.00065, L - 0.0085 - nh / 2); }
  const cam = mesh(new THREE.CircleGeometry(0.0011, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#10141c", roughness: 0.1, metalness: 0.3 }), panel, false); cam.position.set(0, y0 - 0.0006, L - 0.0043);
  {
    const [c, x] = canvas(512, 64); x.fillStyle = "#fff"; x.font = `500 30px ${sans}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("quire", 256, 34);
    const t = new THREE.CanvasTexture(c), chin = mesh(new THREE.PlaneGeometry(0.03, 0.00375).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#5c5d61", alphaMap: t, transparent: true, depthWrite: false }), panel, false); chin.position.set(0, y0 - 0.0006, zs - sh / 2 - 0.0062);
  }
  const anchor = new THREE.Object3D(); anchor.position.set(0, y0 - 0.0008, zs); anchor.rotation.x = Math.PI / 2; panel.add(anchor);
  const [mc, mx] = canvas(1024, 512), markTex = new THREE.CanvasTexture(mc), markMat = new THREE.MeshStandardMaterial({ color: FINISH[finish].mark, metalness: 0.45, roughness: 0.3, alphaMap: markTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const mark = mesh(new THREE.PlaneGeometry(0.12, 0.06).rotateX(-Math.PI / 2), markMat, shell, false); mark.position.set(0, y0 + TL + 0.00002, L * 0.5);
  const engrave = (text = "") => { mx.fillStyle = "#000"; mx.fillRect(0, 0, 1024, 512); mx.fillStyle = "#fff"; mx.textAlign = "center"; mx.textBaseline = "middle"; mx.font = `italic 400 120px ${serif}`; mx.fillText("quire", 512, 230); if (text) { mx.font = `400 46px ${sans}`; mx.fillStyle = "#fff"; mx.fillText(text, 512, 400); } markTex.needsUpdate = true; };
  engrave();

  /* Inside: battery, board, speakers. Only built for the page that opens it up. */
  const inner = {};
  if (inside) {
    const cells = part("battery"), board = part("board"), speakers = part("speakers");
    const [c, x] = canvas(256, 384); x.fillStyle = "#bfc2c6"; x.fillRect(0, 0, 256, 384); x.fillStyle = "#2a2c30"; x.font = `600 34px ${sans}`; x.fillText("Q-CELL", 24, 60); x.font = `400 20px ${sans}`; ["18 Wh, 3.86 V", "Do not puncture.", "We mean it."].forEach((l, i) => x.fillText(l, 24, 110 + i * 30)); x.strokeStyle = "#8d9095"; x.lineWidth = 3; x.strokeRect(14, 14, 228, 356);
    const foil = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), metalness: 0.55, roughness: 0.38 }); foil.map.colorSpace = THREE.SRGBColorSpace;
    const cw = (w - 0.06) / 4; for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(cw - 0.004, 0.0048, 0.096), foil, cells); b.position.set(-w / 2 + 0.03 + cw * (i + 0.5), F + BOT + 0.0026, d / 2 - 0.016 - 0.048); }
    const pcb = new THREE.MeshStandardMaterial({ color: "#14231c", roughness: 0.55, metalness: 0.1 }), chip = dark("#101012", 0.35, 0.2), copper = new THREE.MeshStandardMaterial({ color: "#c27b4f", metalness: 1, roughness: 0.28 });
    const bw = w * 0.5, bz = -d / 2 + 0.017 + 0.037; mesh(slab(rect(bw, 0.074, 0.004), 0.0012, 0, { crease: 0 }), pcb, board).position.set(0, F + BOT + 0.0008, bz);
    [[-0.035, 0, 0.034, 0.03, 0.0016, chip], [0.0, -0.02, 0.012, 0.016, 0.0012, chip], [0.0, 0.02, 0.012, 0.016, 0.0012, chip], [0.04, 0.002, 0.026, 0.02, 0.0011, chip], [0.07, -0.02, 0.01, 0.01, 0.0009, chip], [-0.075, 0.02, 0.012, 0.008, 0.0009, chip]].forEach(([x1, z1, a, b, h, m]) => { const q = mesh(new THREE.BoxGeometry(a, h, b), m, board); q.position.set(x1, F + BOT + 0.002 + h / 2, bz + z1); });
    const spread = mesh(slab(rect(0.07, 0.05, 0.004), 0.0007, 0.0002, { crease: 0.6 }), copper, board); spread.position.set(-0.035, F + BOT + 0.0037, bz);
    const spk = dark("#18181a", 0.6); for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.03, 0.0055, 0.07), spk, speakers); b.position.set(s * (w / 2 - 0.028), F + BOT + 0.003, bz); }
    Object.assign(inner, { cells, board, speakers });
  }
  const parts = { bottom, top, deck, ...inner };

  /* Handles. */
  let coat = null;
  const handle = {
    group: g, base, lid, hingeAt, panel, anchor, face, screenMat, shown, keyMat, w, d, sw, sh, size, angle: 0, parts,
    open(a) { handle.angle = a; hingeAt.rotation.x = -a; },
    paint(id, now = calm()) { const f = FINISH[id]; coat = { c: new THREE.Color(f.c), r: f.r, m: new THREE.Color(f.mark), t: 0 }; if (now) { skin.color.copy(coat.c); skin.roughness = f.r; pad.material.color.copy(coat.c); markMat.color.copy(coat.m); coat = null; } },
    layout(id) { const [m, e] = legends(list, id, sans); keyMat.map.dispose(); keyMat.emissiveMap.dispose(); keyMat.map = m; keyMat.emissiveMap = e; keyMat.needsUpdate = true; },
    engrave,
    light(k) { keyMat.emissiveIntensity = k * 1.5; },
    /** Push a key down (or let it up). Codes are the physical ones, so every layout works. */
    press(code, down = true) { const i = index.get(code); if (i === undefined) return false; want[i] = down ? 1 : 0; if (down) press[i] = Math.max(press[i], 0.35); return true; },
    tap(code) { const i = index.get(code); if (i !== undefined) { want[i] = 0; press[i] = 1; } },
    /** Moves the keys towards where they want to be. Returns whether anything moved. */
    step(dt) { let moved = false; if (coat) { coat.t += dt; const q = coat.t > 1.4 ? 1 : 1 - Math.exp(-dt * 5.5); skin.color.lerp(coat.c, q); pad.material.color.lerp(coat.c, q); markMat.color.lerp(coat.m, q); skin.roughness += (coat.r - skin.roughness) * q; if (q === 1) coat = null; moved = true; } const k = 1 - Math.exp(-dt * 38); for (let i = 0; i < press.length; i++) { const t = want[i], p = press[i]; if (Math.abs(t - p) > 0.002) { press[i] = p + (t - p) * k; moved = true; } else if (p !== t) { press[i] = t; moved = true; } } return moved; },
    keyAt: (code) => { const k = list[index.get(code)]; return k && new THREE.Vector3(k.x - KW / 2, TOP, kz0 + k.z); },
    dims: { TOP, H: TOP + 0.0009 + TL, F, BOT, BODY, PLATE, kz0, KD, KW, tz, TD, TW, L, y0, TL, R, hw },
    /** Lets the CSS screen or a painted wallpaper show on the glass. */
    paper(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; screenMat.map?.dispose(); screenMat.map = t; screenMat.needsUpdate = true; },
  };
  if (screen) handle.paper(wallpaper("dune", 1024, 643));
  handle.open(0);
  return handle;
}

/* ---------- The desk ---------- */
const mugGeo = () => {
  const pts = [[0, 0], [0.036, 0], [0.039, 0.003], [0.041, 0.012], [0.041, 0.094], [0.0395, 0.0955], [0.037, 0.094], [0.037, 0.008], [0, 0.007]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 48);
};
/** A desk by a window: oak, a plaster wall, a lamp, a plant, a mug, a notebook and a pencil, in afternoon sun. */
export async function desk(S, { props = true, wall = "#d9d2c7", top = "#b5a08a", span = 0.75 } = {}) {
  const { scene, renderer, small } = S;
  const models = props ? Promise.all([model(`${AT}lamp.glb`), model(`${AT}plant.glb`), model(`${AT}notebook.glb`)]) : null; models?.catch(() => {});
  const [env, oak, oakN, oakR] = await Promise.all([hdr(`${AT}room.hdr`), texture(`${AT}oak.webp`), texture(`${AT}oak-n.webp`, false), texture(`${AT}oak-r.webp`, false)]); scene.environment = env; scene.environmentIntensity = 0.7; scene.environmentRotation.set(0, 2.2, 0);
  scene.background = new THREE.Color(wall).multiplyScalar(0.82); scene.fog = new THREE.Fog(scene.background, 2.4, 5.5);
  for (const t of [oak, oakN, oakR]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.6, 1.6); }
  const wood = new THREE.MeshStandardMaterial({ map: oak, normalMap: oakN, normalScale: new THREE.Vector2(0.4, 0.4), roughnessMap: oakR, roughness: 1.9, envMapIntensity: 0.55, color: top });
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 1.15), wood); table.position.set(0, -0.02, -0.02); table.receiveShadow = true; scene.add(table);
  const plaster = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.96 }); const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), plaster); back.position.set(0, 1.2, -0.6); back.receiveShadow = true; scene.add(back);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#8d7f70", roughness: 1 })); under.position.y = -0.74; scene.add(under);

  const sun = new THREE.DirectionalLight("#fff2e2", 2.5); sun.position.set(-1.5, 2.1, 1.25); sun.target.position.set(0.05, 0, -0.1); sun.castShadow = true;
  const sm = small ? 1536 : 2048; sun.shadow.mapSize.set(sm, sm); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.3, far: 5 }); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.006; sun.shadow.radius = 3; sun.shadow.blurSamples = 12;
  scene.add(sun, sun.target);
  const fill = new THREE.HemisphereLight("#fff4e6", "#a08060", 0.35); scene.add(fill); sun.intensity = 2.15; scene.environmentIntensity = 0.5; fill.intensity = 0.22;
  const lamp = { bulb: null, spot: null, glass: [] }, things = [];
  if (props) {
    const shadowy = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
    const [lampM, plantM, bookM] = await models;
    const l = lampM.scene.clone(true); shadowy(l); l.position.set(-0.53, 0, -0.5); l.rotation.y = -0.55; scene.add(l); things.push(l);
    l.traverse((m) => { if (m.isMesh && /light/.test(m.material.name)) { m.material = m.material.clone(); lamp.glass.push(m.material); m.castShadow = false; } });
    l.updateMatrixWorld(true); const bb = new THREE.Box3(); l.traverse((m) => { if (m.isMesh && lamp.glass.includes(m.material)) bb.expandByObject(m); });
    const at = bb.isEmpty() ? new THREE.Vector3(-0.42, 0.5, -0.2) : bb.getCenter(new THREE.Vector3());
    const spot = new THREE.SpotLight("#ffcf94", 0, 2.4, 0.75, 0.55, 1.4); spot.position.copy(at); spot.target.position.set(at.x + 0.25, 0, at.z + 0.35); spot.castShadow = !small; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; spot.shadow.radius = 4; scene.add(spot, spot.target); lamp.spot = spot;
    const p = plantM.scene.clone(true); shadowy(p); p.scale.setScalar(0.4); p.position.set(0.6, 0, -0.36); p.rotation.y = 0.7; scene.add(p); things.push(p);
    const bk = bookM.scene.getObjectByName("binder_notebook_closed")?.clone(true) || bookM.scene.clone(true); shadowy(bk); bk.position.set(0, 0, 0); const bg = new THREE.Group(); bk.updateMatrixWorld(true); const bb2 = new THREE.Box3().setFromObject(bk); const bc = bb2.getCenter(new THREE.Vector3()); bk.position.set(-bc.x, -bb2.min.y, -bc.z); bg.add(bk); bg.position.set(0.44, 0, 0.13); bg.rotation.y = -0.38; scene.add(bg); things.push(bg);
    const glaze = new THREE.MeshStandardMaterial({ color: "#a9b3a1", roughness: 0.22 }), mug = new THREE.Group();
    const body = new THREE.Mesh(mugGeo(), glaze); body.material.side = THREE.DoubleSide; const handle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 14, 32, Math.PI * 1.15), glaze); handle.rotation.z = -Math.PI * 0.575; handle.position.set(0.041, 0.05, 0);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.0368, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3a1f10", roughness: 0.05 })); tea.position.y = 0.074;
    mug.add(body, handle, tea); shadowy(mug); mug.position.set(-0.44, 0, -0.1); mug.rotation.y = 2.1; scene.add(mug); things.push(mug);
    const pencil = new THREE.Group(), lead = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.15, 6), new THREE.MeshStandardMaterial({ color: "#2f5d50", roughness: 0.45 })), tip = new THREE.Mesh(new THREE.ConeGeometry(0.0036, 0.017, 6), new THREE.MeshStandardMaterial({ color: "#d9b58a", roughness: 0.8 })), nib = new THREE.Mesh(new THREE.ConeGeometry(0.0011, 0.005, 8), dark("#222", 0.5));
    tip.position.y = 0.0835; nib.position.y = 0.0897; pencil.add(lead, tip, nib); pencil.rotation.set(Math.PI / 2, 0, 1.25); pencil.position.set(0.3, 0.0036, 0.25); shadowy(pencil); scene.add(pencil); things.push(pencil);
    for (const [x, z, sx, sz] of [[-0.44, -0.1, 0.16, 0.16], [0.6, -0.36, 0.42, 0.4], [0.44, 0.13, 0.3, 0.34]]) { const s = patch(sx, sz, 0.5, "35,25,15"); s.position.set(x, 0.0008, z); scene.add(s); }
  }
  /* Day to evening. 1 is the afternoon, 0 is the lamp on and the sun gone. */
  const day = { k: 1, want: 1, set(k) { day.k = k; const e = 1 - k; sun.intensity = 2.15 * k; scene.environmentIntensity = 0.08 + 0.42 * k; fill.intensity = 0.05 + 0.17 * k; scene.background.set(wall).multiplyScalar(0.16 + 0.66 * k); scene.fog.color.copy(scene.background); if (lamp.spot) lamp.spot.intensity = 7 * e; lamp.glass.forEach((m) => { m.emissive?.set("#ffd9a8"); m.emissiveIntensity = 3 * e; }); },
    step(d) { if (Math.abs(day.want - day.k) < 0.003) { if (day.k !== day.want) { day.set(day.want); return true; } return false; } day.set(day.k + (day.want - day.k) * (calm() ? 1 : 1 - Math.exp(-2.4 * d))); return true; } };
  return { sun, fill, lamp, day, table, things };
}

/** The CSS layer that carries the live screen, drawn by the same camera as the scene underneath it. */
export function glassLayer(S, b, el, { signal } = {}) {
  const css = new CSS3DRenderer(); css.domElement.className = "q-css"; S.box.append(css.domElement);
  const obj = new CSS3DObject(el); obj.scale.setScalar(b.sw / PX); b.anchor.add(obj);
  const draw = S.draw; S.draw = () => { draw(); css.render(S.scene, S.camera); };
  /* The DOM screen must be projected with exactly the canvas's own size, or it slides against the glass. */
  const cv = S.renderer.domElement, size = () => { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; css.setSize(r.width, r.height); css.render(S.scene, S.camera); };
  size(); const watch = new ResizeObserver(size); watch.observe(cv); watch.observe(S.box); signal?.addEventListener("abort", () => { watch.disconnect(); css.domElement.remove(); });
  const n = new THREE.Vector3(), c = new THREE.Vector3(), v = new THREE.Vector3();
  /** Shows the CSS screen only when it faces the camera and the lid is open enough to see it. */
  const check = () => { b.anchor.getWorldPosition(c); n.set(0, 0, 1).transformDirection(b.anchor.matrixWorld); v.copy(S.camera.position).sub(c).normalize(); const f = n.dot(v), k = Math.min(1, Math.max(0, (f - 0.06) / 0.12)) * Math.min(1, Math.max(0, (b.angle - 1.05) / 0.25)); obj.visible = k > 0.01; el.style.opacity = k.toFixed(3); el.style.setProperty("--tilt", (1 - f).toFixed(3)); return k; };
  return { css, obj, check };
}

export { stage, calm, THREE, patch };
