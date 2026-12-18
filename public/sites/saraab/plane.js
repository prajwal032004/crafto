/* Saraab Air: a wide-body twin, built from numbers rather than a file. Nose is +z, the left wing is +x, metres throughout.
   About 70 m long and 65 m across, roughly the size of the real thing. */
import { THREE, Buffers } from "/lib/three-kit.js";

const TEAL = "#0d4a4f", SAND = "#d8bf98", WHITE = "#f3f1ec", DEEP = "#08292c";
const rad = (d) => (d * Math.PI) / 180;

/* ---------- paint ---------- */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
/** The mark: a low sun sitting on three lines of heat shimmer. Symmetric, so it reads the same from either side. */
function mark(x, cx, cy, r, sun = SAND, lines = SAND) {
  x.save(); x.fillStyle = sun; x.beginPath(); x.arc(cx, cy, r, Math.PI, 0); x.closePath(); x.fill();
  x.strokeStyle = lines; x.lineCap = "round"; x.lineWidth = r * 0.16;
  for (let i = 0; i < 3; i++) { const y = cy + r * (0.32 + i * 0.3), w = r * (1.05 - i * 0.28); x.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24, px = cx - w + t * 2 * w, py = y + Math.sin(t * Math.PI * 4) * r * 0.045; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  x.restore();
}
function liveryTexture(small) {
  const W = small ? 2048 : 4096, H = small ? 512 : 1024, [c, x] = canvas(W, H);
  // u (around, 0 bottom, .5 crown) runs down the canvas from the top edge = u 1; s (tail 0 to nose 1) runs across.
  const row = (u) => H * (1 - u), col = (s) => W * s, sOf = (z) => (z + 35) / 70;
  x.fillStyle = WHITE; x.fillRect(0, 0, W, H);
  // Warm sand belly, a teal pinstripe above it.
  const belly = 0.155;
  x.fillStyle = SAND; x.fillRect(0, row(belly), W, row(0) - row(belly)); x.fillRect(0, 0, W, row(1 - belly));
  x.fillStyle = TEAL; const pin = H * 0.006; x.fillRect(0, row(belly) - pin * 1.5, W, pin); x.fillRect(0, row(1 - belly) + pin * 0.5, W, pin);
  // The tail wrap: teal sweeping forward over the crown from the fin, with a sand edge.
  x.save(); x.beginPath(); x.moveTo(col(0), 0); x.lineTo(col(sOf(-16)), 0);
  for (let i = 0; i <= 40; i++) { const u = i / 40, s = sOf(-16) - Math.pow(Math.abs(u - 0.5) * 2, 1.6) * 0.17 - 0.02 * Math.sin(u * Math.PI); x.lineTo(col(s), row(1 - u)); }
  x.lineTo(col(0), H); x.closePath(); x.fillStyle = TEAL; x.fill(); x.lineWidth = W * 0.004; x.strokeStyle = SAND; x.stroke(); x.restore();
  // Panel lines, faint.
  x.strokeStyle = "rgba(60,60,60,.16)"; x.lineWidth = Math.max(1, W / 2048);
  for (let z = -30; z < 32; z += 2.2) { x.beginPath(); x.moveTo(col(sOf(z)), 0); x.lineTo(col(sOf(z)), H); x.stroke(); }
  for (const u of [0.25, 0.4, 0.5, 0.6, 0.75]) { x.beginPath(); x.moveTo(0, row(u)); x.lineTo(W, row(u)); x.stroke(); }
  // Windows and doors, both sides.
  const win = (u) => { x.fillStyle = "#1d2a33"; for (let z = -21; z < 23.5; z += 0.53) { if ([-17.2, -1.6, 9.8, 20.6].some((d) => Math.abs(z - d) < 1.1)) continue; const s = col(sOf(z)), w = W * 0.25 / 70, h = H * 0.021; x.beginPath(); x.roundRect(s - w / 2, row(u) - h / 2, w, h, w * 0.45); x.fill(); } };
  win(0.297); win(0.703);
  x.strokeStyle = "rgba(40,40,40,.45)"; x.lineWidth = Math.max(1.5, W / 1400);
  for (const d of [-17.2, -1.6, 9.8, 20.6]) for (const u of [0.29, 0.71]) { const w = W * 1.05 / 70, h = H * 0.11; x.beginPath(); x.roundRect(col(sOf(d)) - w / 2, row(u) - h * 0.62, w, h, w * 0.2); x.stroke(); }
  // Cockpit glazing.
  x.fillStyle = "#121b22"; for (const side of [-1, 1]) { x.beginPath(); const u0 = 0.5 + side * 0.07, u1 = 0.5 + side * 0.2; x.moveTo(col(0.948), row(u0)); x.lineTo(col(0.962), row(u0)); x.lineTo(col(0.958), row(u1)); x.lineTo(col(0.94), row(u1 - side * 0.01)); x.closePath(); x.fill(); }
  // Titles: mirrored for one side so both read nose-first.
  const title = (u, flipX, flipY) => { x.save(); x.translate(col(sOf(9)), row(u)); x.scale(flipX ? -1 : 1, flipY ? -1 : 1); x.font = `600 ${H * 0.07}px Michroma, Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = TEAL; x.fillText("SARAAB", 0, 0); x.font = `500 ${H * 0.03}px Arial, sans-serif`; x.fillStyle = "#8a7353"; x.fillText("A I R", W * 0.06 * (flipX ? 1 : 1), H * 0.0); x.restore(); };
  // Clear the 'AIR' overlap: draw it after the title, offset along the length.
  const titles = (u, fx, fy) => { x.save(); x.translate(col(sOf(9)), row(u)); x.scale(fx ? -1 : 1, fy ? -1 : 1); x.textBaseline = "middle"; x.textAlign = "center"; x.fillStyle = TEAL; x.font = `600 ${H * 0.068}px Michroma, Arial, sans-serif`; x.fillText("SARAAB", 0, 0); x.fillStyle = "#9a7f5a"; x.font = `600 ${H * 0.04}px Michroma, Arial, sans-serif`; x.fillText("AIR", W * 0.085, H * 0.008); x.restore(); };
  void title; titles(0.365, true, false); titles(0.635, false, true);
  // A small mark by the forward door.
  for (const [u, fy] of [[0.36, false], [0.64, true]]) { x.save(); x.translate(col(sOf(22.5)), row(u)); x.scale(1, fy ? -1 : 1); mark(x, 0, -H * 0.01, H * 0.025, TEAL, TEAL); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function finTexture() {
  const [c, x] = canvas(1024, 1024); x.fillStyle = TEAL; x.fillRect(0, 0, 1024, 1024);
  const g = x.createLinearGradient(0, 1024, 0, 0); g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(0.6, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  // u: along chord (0 trailing edge, 1 leading edge); v: up the fin.
  mark(x, 470, 470, 210);
  x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 2; for (let y = 60; y < 1024; y += 90) { x.beginPath(); x.moveTo(0, y); x.lineTo(1024, y); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function wingTexture(teal = false) {
  const [c, x] = canvas(1024, 512); x.fillStyle = teal ? TEAL : "#d9dcdf"; x.fillRect(0, 0, 1024, 512);
  // u across the span (root 0, tip 1), v along the chord (leading edge 0, trailing edge 1); canvas y = 512 * (1 - v).
  if (!teal) {
    const y = (v) => 512 * (1 - v); x.fillStyle = "#c4c8cc"; x.fillRect(0, y(1), 1024, y(0.78) - y(1)); // flaps and ailerons, a touch darker
    x.fillStyle = "#bfc3c6"; x.fillRect(0, y(0.07), 1024, y(0) - y(0.07)); // slats
    x.strokeStyle = "rgba(40,44,48,.35)"; x.lineWidth = 2;
    for (const u of [0.18, 0.34, 0.52, 0.66, 0.8, 0.9]) { x.beginPath(); x.moveTo(u * 1024, y(0.78)); x.lineTo(u * 1024, y(1)); x.stroke(); }
    for (let i = 0; i < 6; i++) { const u = 0.12 + i * 0.075; x.strokeRect(u * 1024, y(0.78), 0.07 * 1024, y(0.66) - y(0.78)); } // spoilers
    x.beginPath(); x.moveTo(0, y(0.78)); x.lineTo(1024, y(0.78)); x.moveTo(0, y(0.07)); x.lineTo(1024, y(0.07)); x.stroke();
    x.strokeStyle = "rgba(40,44,48,.12)"; x.lineWidth = 1; for (let u = 0; u < 1; u += 0.025) { x.beginPath(); x.moveTo(u * 1024, y(0.07)); x.lineTo(u * 1024, y(0.78)); x.stroke(); }
    x.strokeStyle = "rgba(30,30,30,.5)"; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(0, y(0.2)); x.lineTo(150, y(0.2)); x.moveTo(0, y(0.6)); x.lineTo(150, y(0.6)); x.stroke(); // walkway
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- shapes ---------- */
const R = 3.1;
/** Centre height and radius of the fuselage at station z. */
function section(z) {
  let r = R, cy = 0;
  if (z > 25) { const k = Math.min(1, (z - 25) / 10); r = R * Math.pow(Math.max(0, 1 - k * k), 0.55) ; cy = -0.75 * k * k; }
  if (z < -15) { const k = Math.min(1, (-15 - z) / 20); r = R * (1 - 0.86 * Math.pow(k, 1.25)); cy = 1.95 * Math.pow(k, 1.55); }
  return { r, cy };
}
function fuselage() {
  const rings = 120, seg = 56, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const s = i / rings, z = -35 + s * 70, { r, cy } = section(z);
    for (let j = 0; j <= seg; j++) { const th = (j / seg) * Math.PI * 2; pos.push(r * Math.sin(th), cy - r * 1.04 * Math.cos(th), z); uv.push(s, j / seg); }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A lofted lifting surface. `spine` gives leading-edge points, chords, thickness and the spanwise direction. */
function loft(spine, M = 22) {
  const pos = [], uv = [], idx = [], n = spine.length;
  spine.forEach((p, i) => {
    const { at, chord, tc, d, u } = p, nrm = new THREE.Vector3(-d.y, d.x, 0).normalize();
    for (let k = 0; k <= M; k++) {
      // around the aerofoil: trailing edge, over the top to the nose, under the bottom back to the trailing edge.
      const w = k / M, top = w < 0.5, t = top ? 1 - w * 2 : (w - 0.5) * 2, tt = Math.max(0, Math.min(1, t));
      const yt = 5 * tc * (0.2969 * Math.sqrt(tt) - 0.126 * tt - 0.3516 * tt * tt + 0.2843 * tt ** 3 - 0.1036 * tt ** 4), camber = 0.02 * Math.sin(Math.PI * tt);
      const off = (top ? yt + camber : -yt * 0.75 + camber) * chord;
      pos.push(at.x + nrm.x * off, at.y + nrm.y * off, at.z - tt * chord); uv.push(u, top ? tt : tt);
    }
    void i;
  });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function mirror(g) { const m = g.clone(); m.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); const i = m.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 2]; i[k + 2] = t; } m.computeVertexNormals(); return m; }
function wingSpine() {
  const out = [], sweep = Math.tan(rad(32)), dih = rad(6), y0 = -1.75, zLE = 8.2, span = 31.2;
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, x = k * span, yehudi = Math.max(0, 11 - x) * 0.42;
    out.push({ at: new THREE.Vector3(x, y0 + x * Math.tan(dih), zLE - x * sweep), chord: 3.0 + (1 - k) * 9.4 + yehudi, tc: 0.14 - k * 0.05, d: new THREE.Vector3(Math.cos(dih), Math.sin(dih), 0), u: k * 0.92 });
  }
  // A blended winglet: bends up through a short radius and rises about four metres.
  const tip = out[out.length - 1]; let { x, y } = tip.at, z = tip.at.z, ang = dih;
  for (let j = 1; j <= 7; j++) {
    const target = j <= 4 ? dih + (rad(78) - dih) * (j / 4) : rad(78), step = j <= 4 ? 0.55 : 1.05; ang = target;
    x += Math.cos(ang) * step; y += Math.sin(ang) * step; z -= step * 0.95;
    out.push({ at: new THREE.Vector3(x, y, z), chord: Math.max(0.9, 3.0 - j * 0.3), tc: 0.08, d: new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0), u: 0.92 + j * 0.0114 });
  }
  return out;
}
function tailSpine() {
  const out = [], sweep = Math.tan(rad(36)), dih = rad(7);
  for (let i = 0; i <= 8; i++) { const k = i / 8, x = 0.4 + k * 10.4; out.push({ at: new THREE.Vector3(x, 0.55 + x * Math.tan(dih), -25.8 - x * sweep), chord: 7.4 - k * 4.9, tc: 0.1, d: new THREE.Vector3(Math.cos(dih), Math.sin(dih), 0), u: k }); }
  return out;
}
function finSpine() {
  const out = [], sweep = Math.tan(rad(40));
  for (let i = 0; i <= 8; i++) { const k = i / 8, y = 1.6 + k * 10.6; out.push({ at: new THREE.Vector3(0, y, -22.6 - (y - 1.6) * sweep), chord: 11.6 - k * 7.6, tc: 0.1, d: new THREE.Vector3(0, 1, 0), u: k }); }
  return out;
}
function nacelle() {
  const p = [];
  const prof = [[0, 1.0], [0.08, 1.56], [0.25, 1.72], [0.9, 1.86], [3.2, 1.86], [5.4, 1.66], [6.6, 1.3], [6.62, 1.05], [7.6, 0.95], [8.8, 0.5], [9.4, 0.06]];
  prof.forEach(([z, r]) => p.push(new THREE.Vector2(r, -z)));
  const g = new THREE.LatheGeometry(p, 48); g.rotateX(Math.PI / 2); // axis along z, inlet at z = 0 facing +z, exhaust behind
  return g;
}

/* ---------- the aircraft ---------- */
/**
 * Returns { group, step(t, d, { dusk, gear, bank }), seats } . `env` is optional and lights the paint.
 */
export function airliner({ small = false, seats = false } = {}) {
  const group = new THREE.Group(); group.name = "saraab-787";
  const paint = new THREE.MeshStandardMaterial({ map: liveryTexture(small), roughness: 0.3, metalness: 0.05 });
  const body = new THREE.Mesh(fuselage(), paint); body.castShadow = true; body.receiveShadow = true; group.add(body);

  // The wing bends a little in flight: tips lift with the load and breathe with the air.
  const flex = { value: 0 }, flexing = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.uFlex = flex; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uFlex;").replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat sx = max(0.0, abs(position.x) - 3.0) / 30.0; transformed.y += uFlex * sx * sx * 1.6;"); }; m.customProgramCacheKey = () => "flex"; return m; };
  const wingMat = flexing(new THREE.MeshStandardMaterial({ map: wingTexture(), roughness: 0.45, metalness: 0.35 }));
  const tealMat = new THREE.MeshStandardMaterial({ color: TEAL, roughness: 0.35, metalness: 0.1 });
  const wingL = wingSpine(), wl = loft(wingL), wr = mirror(wl);
  const wings = new THREE.Mesh(Buffers.mergeGeometries([wl, wr]), wingMat); wings.castShadow = wings.receiveShadow = true; group.add(wings);
  // Teal winglets, painted by lifting the last stations into their own mesh.
  const wlt = loft(wingL.slice(-8)), wlet = new THREE.Mesh(Buffers.mergeGeometries([wlt, mirror(wlt)]), flexing(new THREE.MeshStandardMaterial({ map: wingTexture(true), roughness: 0.35, metalness: 0.1 }))); wlet.castShadow = true; wlet.scale.setScalar(1.002); group.add(wlet);
  const ts = loft(tailSpine()), tail = new THREE.Mesh(Buffers.mergeGeometries([ts, mirror(ts)]), new THREE.MeshStandardMaterial({ map: wingTexture(), roughness: 0.42, metalness: 0.3 })); tail.castShadow = true; group.add(tail);
  const fin = new THREE.Mesh(loft(finSpine()), new THREE.MeshStandardMaterial({ map: finTexture(), roughness: 0.3 }));
  // Planar mapping for the fin so the mark sits upright on both sides.
  { const a = fin.geometry.attributes.position, uvA = fin.geometry.attributes.uv; for (let i = 0; i < a.count; i++) uvA.setXY(i, (a.getZ(i) + 36) / 15, (a.getY(i) - 1.6) / 10.6); }
  fin.castShadow = true; group.add(fin);
  // Wing-to-body fairing: a flattened pod under the wing root.
  const fair = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: SAND, roughness: 0.4 })); fair.scale.set(3.6, 1.5, 15); fair.position.set(0, -2.35, 1.2); fair.castShadow = true; group.add(fair);

  const nac = nacelle(), nacMat = new THREE.MeshStandardMaterial({ color: TEAL, roughness: 0.3, metalness: 0.15 }), lip = new THREE.MeshStandardMaterial({ color: "#c9ccd0", metalness: 0.9, roughness: 0.25 }), dark = new THREE.MeshStandardMaterial({ color: "#16191c", roughness: 0.6, metalness: 0.4 });
  const engines = [];
  for (const sx of [1, -1]) {
    const e = new THREE.Group(), x = 10.4 * sx, wy = -1.75 + 10.4 * Math.tan(rad(6)), wz = 8.2 - 10.4 * Math.tan(rad(32));
    e.position.set(x, wy - 2.15, wz + 4.4);
    const n = new THREE.Mesh(nac, nacMat); n.castShadow = true; e.add(n);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 12, 48), lip); ring.position.z = 0.02; e.add(ring);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), dark); fan.position.z = -0.35; e.add(fan);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 24), new THREE.MeshStandardMaterial({ color: "#2a2d30", metalness: 0.7, roughness: 0.3 })); spin.rotation.x = Math.PI / 2; spin.position.z = 0.1; e.add(spin);
    const sand = new THREE.Mesh(new THREE.TorusGeometry(1.84, 0.05, 6, 64), new THREE.MeshStandardMaterial({ color: SAND, roughness: 0.5 })); sand.position.z = -2.4; e.add(sand);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 6.5), new THREE.MeshStandardMaterial({ color: "#d9dcdf", roughness: 0.45, metalness: 0.3 })); pylon.position.set(0, 1.7, -2.4); pylon.rotation.x = -0.05; pylon.castShadow = true; e.add(pylon);
    engines.push(e); group.add(e);
  }

  // Undercarriage, for the approach.
  const gear = new THREE.Group(), tyre = new THREE.MeshStandardMaterial({ color: "#161616", roughness: 0.9 }), strut = new THREE.MeshStandardMaterial({ color: "#b9bcc0", metalness: 0.8, roughness: 0.35 });
  const wheel = new THREE.CylinderGeometry(0.64, 0.64, 0.5, 20); wheel.rotateZ(Math.PI / 2);
  const leg = (x, z, rows, len) => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, len, 10), strut); s.position.y = -len / 2; g.add(s); for (let r = 0; r < rows; r++) for (const side of [-0.42, 0.42]) { const w = new THREE.Mesh(wheel, tyre); w.position.set(side, -len, (r - (rows - 1) / 2) * 1.45); w.castShadow = true; g.add(w); } g.position.set(x, -2.6, z); return g; };
  gear.add(leg(5.4, -1.6, 3, 2.9), leg(-5.4, -1.6, 3, 2.9), leg(0, 25.6, 1, 2.4)); gear.visible = false; group.add(gear);

  // Lights: red to port (left, +x), green to starboard, white strobes on the tips and tail, red beacons top and bottom.
  const glow = (colour, size) => { const [c, x] = canvas(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.2, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: colour, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s; };
  const tipL = wingL[16].at, lights = {
    port: glow("#ff2a2a", 5), star: glow("#22ff77", 5), strobeL: glow("#ffffff", 9), strobeR: glow("#ffffff", 9), tail: glow("#ffffff", 6), beaconTop: glow("#ff3030", 5), beaconBot: glow("#ff3030", 5),
  };
  lights.port.position.set(tipL.x + 0.6, tipL.y, tipL.z - 0.5); lights.star.position.set(-tipL.x - 0.6, tipL.y, tipL.z - 0.5);
  lights.strobeL.position.copy(lights.port.position).add(new THREE.Vector3(0, 0, -1.2)); lights.strobeR.position.copy(lights.star.position).add(new THREE.Vector3(0, 0, -1.2));
  lights.tail.position.set(0, 2.3, -35.3); lights.beaconTop.position.set(0, 3.3, 2); lights.beaconBot.position.set(0, -3.4, 4);
  // Landing lights in the wing roots, on for the approach.
  lights.landL = glow("#fff4dc", 7); lights.landR = glow("#fff4dc", 7); lights.landL.position.set(4.2, -0.9, 6.5); lights.landR.position.set(-4.2, -0.9, 6.5);
  const lamp = new THREE.Group(); Object.values(lights).forEach((l) => lamp.add(l)); group.add(lamp);
  // Vapour: soft trails off the wingtips and behind the engines, thinning out as the aircraft gets lower.
  const [vc, vx] = canvas(16, 256); { const g = vx.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.06, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); vx.fillStyle = g; vx.fillRect(0, 0, 16, 256); const h = vx.createLinearGradient(0, 0, 16, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); vx.globalCompositeOperation = "destination-out"; vx.fillStyle = h; vx.fillRect(0, 0, 16, 256); }
  const vMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(vc), transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide, fog: true });
  const trails = new THREE.Group();
  const trail = (x, y, z, w, len) => { const g = new THREE.PlaneGeometry(w, len); g.rotateX(-Math.PI / 2); g.translate(x, y, z - len / 2); const m = new THREE.Mesh(g, vMat); m.renderOrder = 2; trails.add(m); };
  trail(tipL.x + 0.4, tipL.y, tipL.z - 1, 1.4, 34); trail(-tipL.x - 0.4, tipL.y, tipL.z - 1, 1.4, 34);
  group.add(trails);

  // Optional cabin, for the fleet page's cutaway.
  let cabin = null;
  if (seats) {
    cabin = new THREE.Group(); cabin.name = "cabin";
    const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 47), new THREE.MeshStandardMaterial({ color: "#3a3833", roughness: 0.9 })); floor.position.set(0, -0.62, 0.5); cabin.add(floor);
    const classes = [
      { id: "first", colour: "#c9a46a", z1: 22.6, rows: 2, first: 1, pitch: 2.4, cols: [-1.95, 0, 1.95], letters: "AEK", w: 1.05, d: 2.0 },
      { id: "business", colour: "#1f6b70", z1: 19.0, rows: 7, first: 3, pitch: 1.45, cols: [-2.05, -0.6, 0.6, 2.05], letters: "ADGK", w: 0.8, d: 1.3 },
      { id: "economy", colour: "#d6cbb8", z1: 7.6, rows: 27, first: 11, pitch: 0.8, cols: [-2.45, -1.95, -1.45, -0.75, -0.25, 0.25, 0.75, 1.45, 1.95, 2.45], letters: "ABCDEFGHJK", w: 0.46, d: 0.56 },
    ];
    cabin.userData.classes = {}; cabin.userData.seats = {};
    for (const c of classes) {
      const n = c.rows * c.cols.length;
      const m = new THREE.InstancedMesh(new THREE.BoxGeometry(c.w, 0.6, c.d), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.7 }), n);
      const o = new THREE.Object3D(), col = new THREE.Color(c.colour); let i = 0;
      for (let r = 0; r < c.rows; r++) c.cols.forEach((x, k) => { o.position.set(x, -0.3, c.z1 - r * c.pitch); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col); cabin.userData.seats[`${c.first + r}${c.letters[k]}`] = { mesh: m, i, colour: col }; i++; });
      m.userData.count = n; m.userData.colour = col; cabin.add(m); cabin.userData.classes[c.id] = m;
    }
    cabin.visible = false; group.add(cabin);
  }

  let blink = 0;
  const step = (t, d, { dusk = 0, gearDown = false, load = 1, vapour = 0, landing = false } = {}) => {
    vMat.opacity = vapour * 0.32; trails.visible = vapour > 0.01;
    lights.landL.visible = lights.landR.visible = landing; lights.landL.material.opacity = lights.landR.material.opacity = 0.7 + 0.3 * Math.min(1, dusk * 2);
    flex.value = 0.85 * load + Math.sin(t * 1.7) * 0.12 + Math.sin(t * 3.1) * 0.05;
    gear.visible = gearDown; blink = t;
    const on = dusk > 0.02, k = Math.min(1, dusk * 1.4) * (on ? 1 : 0), strobe = (t % 1.2) < 0.06 || ((t % 1.2) > 0.16 && (t % 1.2) < 0.21), beacon = (t % 1.0) < 0.12;
    lights.port.material.opacity = lights.star.material.opacity = lights.tail.material.opacity = 0.35 + k * 0.65;
    lights.strobeL.visible = lights.strobeR.visible = strobe; lights.strobeL.material.opacity = lights.strobeR.material.opacity = 0.6 + k * 0.4;
    lights.beaconTop.visible = lights.beaconBot.visible = beacon; lights.beaconTop.material.opacity = lights.beaconBot.material.opacity = 0.5 + k * 0.5;
    void d; return true;
  };
  return { group, step, cabin, body, paint, gear, lights, engines, flex, trails };
}
