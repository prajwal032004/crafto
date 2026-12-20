/* Saraab Air: unpacks city.bin and builds the building and road geometry off the main thread. */
const TILE = 1500, BOX = [-16400, 16000, -14200, 13600];
const key = (x, z) => `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
/** Ear clipping, for roofs. Enough for building outlines, which have no holes here. */
function earcut(xs, zs) {
  const n = xs.length, idx = [...Array(n).keys()], out = [];
  const cross = (a, b, c) => (xs[b] - xs[a]) * (zs[c] - zs[a]) - (zs[b] - zs[a]) * (xs[c] - xs[a]);
  const inTri = (a, b, c, p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
  let guard = 0;
  while (idx.length > 3 && guard++ < n * n) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
      if (cross(a, b, c) <= 0) continue;
      let ok = true; for (const p of idx) if (p !== a && p !== b && p !== c && inTri(a, b, c, p)) { ok = false; break; }
      if (!ok) continue;
      out.push([a, b, c]); idx.splice(i, 1); cut = true; break;
    }
    if (!cut) break;
  }
  if (idx.length === 3) out.push([idx[0], idx[1], idx[2]]);
  return out;
}
const hash = (n) => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
const PALETTE = {
  glass: [[0.26, 0.33, 0.37], [0.32, 0.36, 0.35], [0.22, 0.28, 0.33], [0.38, 0.35, 0.3], [0.3, 0.32, 0.35]],
  stone: [[0.66, 0.58, 0.47], [0.6, 0.52, 0.42], [0.7, 0.66, 0.6], [0.56, 0.5, 0.41], [0.5, 0.48, 0.45], [0.68, 0.6, 0.5]],
  villa: [[0.76, 0.69, 0.57], [0.72, 0.62, 0.49], [0.78, 0.74, 0.67], [0.66, 0.56, 0.43]],
  tile: [[0.56, 0.32, 0.23], [0.48, 0.28, 0.2], [0.4, 0.36, 0.32]],
};
function buildTile(list, heads, verts) {
  // Recess the mechanical level on simple high rises. Keep both
  // the mapped base footprint and the original top elevation.
  const recessed = b => heads.n[b] === 4 && heads.h[b] - heads.mh[b] > 65;
  let nv = 0, ni = 0;
  for (const b of list) { const n = heads.n[b]; const bands = recessed(b) ? 3 : 1; nv += n * 4 * bands + n; ni += n * 6 * bands + (n - 2) * 3; }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), uv = new Float32Array(nv * 2), tint = new Uint8Array(nv * 3), meta = new Uint8Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, i = 0; const xs = [], zs = [];
  for (const b of list) {
    const n = heads.n[b], top = heads.h[b], bot = heads.mh[b], o = heads.off[b], villa = heads.f[b] & 2;
    xs.length = zs.length = 0;
    for (let k = 0; k < n; k++) { xs.push(verts[(o + k) * 2]); zs.push(verts[(o + k) * 2 + 1]); }
    let area = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n; area += xs[k] * zs[j] - xs[j] * zs[k]; }
    if (area < 0) { xs.reverse(); zs.reverse(); }
    const r = hash(b * 7 + 3), r2 = hash(b * 13 + 1), tall = top > 55;
    const glass = villa ? 0.05 : tall ? (r < 0.72 ? 0.6 + r2 * 0.4 : 0.15 + r2 * 0.2) : (r < 0.15 ? 0.55 : 0.12 + r2 * 0.2);
    const pal = villa ? PALETTE.villa : glass > 0.5 ? PALETTE.glass : PALETTE.stone, c = pal[Math.floor(r2 * pal.length) % pal.length];
    const roofC = villa && r > 0.62 ? PALETTE.tile[Math.floor(r * 7) % 3] : c.map((x) => x * 0.95);
    const g8 = Math.round(glass * 255), s8 = Math.round(r * 255);
    const setback = recessed(b);
    const shoulder = setback ? top - Math.min(22, (top - bot) * (.035 + .055 * r)) : top;
    // Walls
    let run = r * 40;
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, ax = xs[k], az = zs[k], bx = xs[j], bz = zs[j], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = dz / L, nz = -dx / L;
      const base = v;
      for (const [x, y, z, u] of [[ax, bot, az, run], [bx, bot, bz, run + L], [bx, shoulder, bz, run + L], [ax, shoulder, az, run]]) {
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; nor[v * 3] = Math.round(nx * 127); nor[v * 3 + 1] = 0; nor[v * 3 + 2] = Math.round(nz * 127);
        uv[v * 2] = u; uv[v * 2 + 1] = y - bot + (bot > 0 ? 0 : 0); tint[v * 3] = c[0] * 255; tint[v * 3 + 1] = c[1] * 255; tint[v * 3 + 2] = c[2] * 255; meta[v * 2] = g8; meta[v * 2 + 1] = s8; v++;
      }
      // a0 b0 b1 a1  ->  (a0, b1, b0) (a0, a1, b1)
      idx[i++] = base; idx[i++] = base + 2; idx[i++] = base + 1; idx[i++] = base; idx[i++] = base + 3; idx[i++] = base + 2;
      run += L;
    }
    if (setback) {
      const cx = (xs[0] + xs[2]) / 2, cz = (zs[0] + zs[2]) / 2;
      const insetX = xs.map(x => cx + (x - cx) * (.52 + .33 * r2));
      const insetZ = zs.map(z => cz + (z - cz) * (.52 + .33 * r2));
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n, dx = xs[j] - xs[k], dz = zs[j] - zs[k], len = Math.hypot(dx, dz) || 1;
        for (const ledge of [true, false]) {
          const base = v;
          for (const [a, inner] of [[k,false],[j,false],[j,true],[k,true]]) {
            const x = ledge && !inner ? xs[a] : insetX[a], z = ledge && !inner ? zs[a] : insetZ[a];
            const y = !ledge && inner ? top : shoulder;
            pos.set([x,y,z], v * 3);
            nor.set(ledge ? [0,127,0] : [Math.round(127 * dz / len),0,Math.round(-127 * dx / len)], v * 3);
            uv.set([a === k ? 0 : len, y - shoulder], v * 2);
            tint.set(c.map(value => value * (ledge ? 255 : 180)), v * 3);
            meta.set([ledge ? 0 : g8,s8], v * 2);
            v++;
          }
          idx.set([base,base+2,base+1,base,base+3,base+2], i);
          i += 6;
        }
      }
      for (let k = 0; k < n; k++) { xs[k] = insetX[k]; zs[k] = insetZ[k]; }
    }
    // Roof
    const rb = v;
    for (let k = 0; k < n; k++) { pos[v * 3] = xs[k]; pos[v * 3 + 1] = top; pos[v * 3 + 2] = zs[k]; nor[v * 3 + 1] = 127; uv[v * 2] = xs[k]; uv[v * 2 + 1] = zs[k]; tint[v * 3] = roofC[0] * 255; tint[v * 3 + 1] = roofC[1] * 255; tint[v * 3 + 2] = roofC[2] * 255; meta[v * 2] = 0; meta[v * 2 + 1] = s8; v++; }
    let tris;
    if (n === 4 || n === 3) tris = n === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]];
    else { tris = earcut(xs, zs); }
    let used = 0;
    for (const [a, b2, c2] of tris) { if (used >= n - 2) break; idx[i++] = rb + a; idx[i++] = rb + c2; idx[i++] = rb + b2; used++; }
    for (; used < n - 2; used++) { idx[i++] = rb; idx[i++] = rb; idx[i++] = rb; }
  }
  return { pos, nor, uv, tint, meta, idx };
}

const ROADW = [3.7, 3.6, 3.5, 3.4, 3.3, 3.6, 3.4];
function ribbon(pts, width, lift, kind, lanes, bridge, out) {
  const n = pts.length / 2; if (n < 2) return;
  const lens = [0]; for (let k = 1; k < n; k++) lens.push(lens[k - 1] + Math.hypot(pts[k * 2] - pts[k * 2 - 2], pts[k * 2 + 1] - pts[k * 2 - 1]));
  const total = lens[n - 1], base = out.pos.length / 3;
  for (let k = 0; k < n; k++) {
    const p = k > 0 ? k - 1 : k, q = k < n - 1 ? k + 1 : k;
    let dx = pts[q * 2] - pts[p * 2], dz = pts[q * 2 + 1] - pts[p * 2 + 1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    let nx = -dz, nz = dx, miter = 1;
    if (k > 0 && k < n - 1) { const ax = pts[k * 2] - pts[p * 2], az = pts[k * 2 + 1] - pts[p * 2 + 1], al = Math.hypot(ax, az) || 1, bx = pts[q * 2] - pts[k * 2], bz = pts[q * 2 + 1] - pts[k * 2 + 1], bl = Math.hypot(bx, bz) || 1; const cos = (ax * bx + az * bz) / (al * bl); miter = Math.min(2.2, 1 / Math.sqrt(Math.max(0.2, (1 + cos) / 2))); }
    const ramp = bridge ? Math.min(1, lens[k] / 70, (total - lens[k]) / 70) : 0, y = lift + bridge * 7 * Math.max(0, ramp);
    for (const s of [-0.5, 0.5]) { out.pos.push(pts[k * 2] + nx * width * s * miter, y, pts[k * 2 + 1] + nz * width * s * miter); out.uv.push(s + 0.5, lens[k]); out.road.push(kind, lanes, width, total); }
  }
  for (let k = 0; k < n - 1; k++) { const a = base + k * 2; out.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
}


self.onmessage = ({ data: bin }) => {
  const send = [];
  // Parse the packed city: boxes (most villas and blocks), outlines (everything else), roads.
  const dv = new DataView(bin), [nrect, npoly, nv, nr, np] = [4, 8, 12, 16, 20].map((o) => dv.getUint32(o, true));
  const X0 = BOX[0], Z0 = BOX[2]; let off = 24;
  const nb = nrect + npoly, heads = { x: new Float32Array(nb), z: new Float32Array(nb), h: new Float32Array(nb), mh: new Float32Array(nb), n: new Uint16Array(nb), f: new Uint8Array(nb), off: new Uint32Array(nb) };
  const verts = new Float32Array((nrect * 4 + nv) * 2); let vo = 0;
  for (let b = 0; b < nrect; b++, off += 8) {
    const cx = dv.getUint16(off, true) / 2 + X0, cz = dv.getUint16(off + 2, true) / 2 + Z0, w = dv.getUint8(off + 4) / 4, d = dv.getUint8(off + 5) / 4, a = (dv.getUint8(off + 6) / 255) * Math.PI, h = dv.getUint8(off + 7) / 4;
    const ux = Math.cos(a), uz = Math.sin(a);
    heads.x[b] = cx; heads.z[b] = cz; heads.h[b] = h; heads.n[b] = 4; heads.f[b] = h <= 10 && w * d < 700 ? 2 : 0; heads.off[b] = vo;
    for (const [s1, s2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { verts[vo * 2] = cx + (ux * w * s1 - uz * d * s2) / 2; verts[vo * 2 + 1] = cz + (uz * w * s1 + ux * d * s2) / 2; vo++; }
  }
  const pstart = off + npoly * 10; let vp = pstart;
  for (let i = 0; i < npoly; i++, off += 10) {
    const b = nrect + i, ox = dv.getUint16(off, true) / 2 + X0, oz = dv.getUint16(off + 2, true) / 2 + Z0, n = dv.getUint8(off + 8);
    heads.x[b] = ox; heads.z[b] = oz; heads.h[b] = dv.getUint16(off + 4, true) / 10; heads.mh[b] = dv.getUint16(off + 6, true) / 10; heads.n[b] = n; heads.f[b] = dv.getUint8(off + 9); heads.off[b] = vo;
    let px = ox, pz = oz; for (let k = 0; k < n; k++, vp += 4) { px += dv.getInt16(vp, true) / 5; pz += dv.getInt16(vp + 2, true) / 5; verts[vo * 2] = px; verts[vo * 2 + 1] = pz; vo++; }
  }
  off = pstart + nv * 4;
  const roads = []; for (let r = 0; r < nr; r++, off += 6) roads.push({ c: dv.getUint8(off), lanes: dv.getUint8(off + 1), layer: dv.getUint8(off + 2), one: dv.getUint8(off + 3), n: dv.getUint16(off + 4, true) });
  { let ro = off; for (const r of roads) { r.pts = new Float32Array(r.n * 2); for (let k = 0; k < r.n; k++, ro += 4) { r.pts[k * 2] = dv.getUint16(ro, true) / 2 + X0; r.pts[k * 2 + 1] = dv.getUint16(ro + 2, true) / 2 + Z0; } } }
  void np;


  const tiles = new Map();
  for (let b = 0; b < nb; b++) { const k = key(heads.x[b], heads.z[b]); if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(b); }
  const built = [];
  for (const list of tiles.values()) { const t = buildTile(list, heads, verts); built.push(t); send.push(t.pos.buffer, t.nor.buffer, t.uv.buffer, t.tint.buffer, t.meta.buffer, t.idx.buffer); }
  // Roads by tile, cut into pieces so each tile stays compact.
  const rt = new Map();
  const bucket = (k) => { if (!rt.has(k)) rt.set(k, { pos: [], uv: [], road: [], idx: [] }); return rt.get(k); };
  const LIFT = [0.55, 0.5, 0.45, 0.4, 0.35, 0.6, 0.5, 0.22, 0.18];
  for (const r of roads) {
    const width = r.c === 7 ? r.lanes : r.c === 8 ? Math.min(r.lanes, 23) : r.lanes * ROADW[r.c] + 1.2, lanes = r.c >= 7 ? 1 : r.lanes;
    for (let s = 0; s < r.n - 1; s += 24) {
      const piece = r.pts.subarray(s * 2, Math.min(r.n, s + 25) * 2), m = Math.floor(piece.length / 4) * 2;
      ribbon(piece, width, LIFT[r.c] + (r.c < 7 ? 0.02 * (6 - r.c) : 0), r.c, lanes, r.layer, bucket(key(piece[m], piece[m + 1])));
    }
  }

  const roadTiles = [];
  for (const t of rt.values()) { const r = { pos: new Float32Array(t.pos), uv: new Float32Array(t.uv), road: new Float32Array(t.road), idx: new Uint32Array(t.idx) }; roadTiles.push(r); send.push(r.pos.buffer, r.uv.buffer, r.road.buffer, r.idx.buffer); }
  const lines = roads.filter((r) => r.c <= 2).map((r) => ({ c: r.c, lanes: r.lanes, n: r.n, pts: r.pts }));
  self.postMessage({ built, roadTiles, lines, count: nb }, send);
};
