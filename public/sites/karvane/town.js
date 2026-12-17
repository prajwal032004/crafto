/*
 * TEVANZA City, without any pictures: a whole network of streets instead of one circuit, land to drive on, things to bump into,
 * and loops for the traffic. Plan view is x (east) and z (south); north is up on the map. Everybody drives on the left.
 */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const PATH_W = 2.2;
/** The towers are a plus from above. This is how wide an arm is. */
export const arm = (v) => Math.min(11.5, v * 0.44);
export const STEP = 2, HALF = 7, LAND = { wide: 6400, mid: [1250, 0], n: 1024, div: 32 };

/** A thing that hands out everything near a point, quickly. */
function shelves(size = 16) {
  const m = new Map(), key = (i, j) => i * 100003 + j;
  return { put(x0, z0, x1, z1, v) { for (let i = Math.floor(x0 / size); i <= Math.floor(x1 / size); i++) for (let j = Math.floor(z0 / size); j <= Math.floor(z1 / size); j++) { const k = key(i, j); if (!m.has(k)) m.set(k, []); m.get(k).push(v); } }, at(x, z) { return m.get(key(Math.floor(x / size), Math.floor(z / size))) || NONE; } };
}
const NONE = [];

/** `J` is city.json, `H` the measured heights. */
export function town(J, H) {
  const { wide, mid, n } = LAND;
  const land = (x, z) => { const a = clamp(((x - mid[0]) / wide + 0.5) * n - 0.5, 0, n - 1.001), b = clamp(((z - mid[1]) / wide + 0.5) * n - 0.5, 0, n - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * n + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v; };
  /* The causeway: a low deck across the river, just above the water, whatever the ground below it does */
  const low = J.roads.filter((r) => r.bridge).map((r) => { const p = r.p, at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), len = at.at(-1); return { p, at, len, half: r.w / 2 + 0.75, x0: Math.min(...xs) - 5, x1: Math.max(...xs) + 5, z0: Math.min(...zs) - 5, z1: Math.max(...zs) + 5, a: land(...p[0]), b: land(...p.at(-1)), deck: J.water + 1.55 }; });
  { /* and the roadway over the gates of the dam */ const r = J.roads.find((q) => q.n === "Dam Road"), k = (q) => r.p.reduce((m, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(r.p[m][0] - q[0], r.p[m][1] - q[1]) ? i : m), 0), L = Math.hypot(J.dam.b[0] - J.dam.a[0], J.dam.b[1] - J.dam.a[1]), e = [(J.dam.b[0] - J.dam.a[0]) / L, (J.dam.b[1] - J.dam.a[1]) / L], a = [J.dam.a[0] - e[0] * 40, J.dam.a[1] - e[1] * 40], b = [J.dam.b[0] + e[0] * 40, J.dam.b[1] + e[1] * 40], p = r.p.filter((q) => q[1] < a[1] && q[1] > b[1]); void k; if (p.length < 2) p.splice(0, p.length, a, b); else { p.unshift(a); p.push(b); } const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); low.push({ p, at, len: at.at(-1), half: 5.4, x0: Math.min(a[0], b[0]) - 8, x1: Math.max(a[0], b[0]) + 8, z0: b[1] - 6, z1: a[1] + 6, a: land(...a), b: land(...b), deck: J.dam.top }); }
  const height = (x, z) => { for (const b of low) { if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue; let d = 1e9, s = 0; for (let i = 1; i < b.p.length; i++) { const [ax, az] = b.p[i - 1], dx = b.p[i][0] - ax, dz = b.p[i][1] - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), q = Math.hypot(x - ax - dx * k, z - az - dz * k); if (q < d) { d = q; s = b.at[i - 1] + k * (b.at[i] - b.at[i - 1]); } } if (d > b.half) continue; const e = (k) => { const t = clamp(k / 34, 0, 1); return t * t * (3 - 2 * t); }; return s < b.len / 2 ? lerp(b.a, b.deck, e(s)) : lerp(b.b, b.deck, e(b.len - s)); } return land(x, z); };
  /** The level of the water at a point: the lake held back by the dam, or the river below it. */
  const shore = J.dam.crest.map(([x, z]) => [z, x]).reverse().concat([[-3, 2551], [320, 2760], [1600, 2760]]), level = (x, z) => { if (x < 2545) return J.water; let i = 1; while (i < shore.length - 1 && shore[i][0] < z) i++; const [a, u] = shore[i - 1], [b, v] = shore[i]; return x > lerp(u, v, clamp((z - a) / (b - a), 0, 1)) ? J.dam.level : J.water; };
  /* Every street as a row of points two metres apart */
  const X = [], Z = [], TX = [], TZ = [], W = [], ROAD = [], roads = J.roads.map((r, id) => {
    const p = r.p, at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = at.at(-1), m = Math.max(2, Math.round(len / STEP)), from = X.length;
    for (let i = 0, j = 0; i <= m; i++) { const s = (i / m) * len; while (j < p.length - 2 && at[j + 1] < s) j++; const k = clamp((s - at[j]) / Math.max(1e-6, at[j + 1] - at[j]), 0, 1); X.push(lerp(p[j][0], p[j + 1][0], k)); Z.push(lerp(p[j][1], p[j + 1][1], k)); W.push(r.w); ROAD.push(id); }
    for (let i = 0; i <= m; i++) { const a = from + Math.max(0, i - 2), b = from + Math.min(m, i + 2), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; TX.push(dx / l); TZ.push(dz / l); }
    return { ...r, id, len, from, to: from + m };
  });
  const N = X.length, grid = shelves(24); for (let i = 0; i < N; i++) grid.put(X[i] - 24, Z[i] - 24, X[i] + 24, Z[i] + 24, i);
  const nx = TZ, nz = TX.map((v) => -v), y = X.map((x, i) => height(x, Z[i]) + 0.05);
  /** The nearest point of any street. Nothing nearer than 24 metres: -1. */
  const near = (x, z) => { let best = -1, d = Infinity; for (const i of grid.at(x, z)) { const a = x - X[i], b = z - Z[i], q = a * a + b * b - W[i] * W[i] * 0.1; if (q < d) { d = q; best = i; } } return best; };
  /* Courts, squares and pitches: which of them can be driven on */
  const inside = (q, x, z, more = 0) => { const a = (q[4] * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = x - q[0], dz = z - q[1]; return Math.abs(dx * c + dz * s) < q[2] / 2 + more && Math.abs(-dx * s + dz * c) < q[3] / 2 + more; };
  const hard = J.grounds.filter((g) => g[5] === "court" || g[5] === "paving");
  /* Solid things */
  const boxes = shelves(16), posts = shelves(16), block = (x, z, w, d, turn, what) => { const a = (turn * Math.PI) / 180, r = Math.hypot(w, d) / 2 + 3; boxes.put(x - r, z - r, x + r, z + r, { x, z, w: w / 2, d: d / 2, c: Math.cos(a), s: Math.sin(a), what }); };
  for (const b of J.builds) if (b[6] === "tower" && Math.abs(b[4]) !== 35) { block(b[0], b[1], b[2], arm(b[3]), b[4], b[6]); block(b[0], b[1], arm(b[2]), b[3], b[4], b[6]); } else block(b[0], b[1], b[2], b[3], b[4], b[6]);
  const T = {
    free: true, J, H, N, close: near, ds: STEP, x: X, z: Z, y, tx: TX, tz: TZ, nx, nz, w: W, road: ROAD, roads, height, land, level, inside, block,
    /* Things that give way. `falls`: signs and parked bikes, which tip over and lie there; `loose`: parked cars, which are shoved along */
    falls: [], down: [], loose: [], shoved: [],
    topple(points, r, set) { const f = { a: 0, v: 0, dx: 0, dz: 1, slide: 0, vs: 0, set, x: points[0][0], z: points[0][1], rest: 0 }; T.falls.push(f); for (const [x, z] of points) posts.put(x - 4, z - 4, x + 4, z + 4, { x, z, r, what: "sign", f }); return f; },
    shove(x, z, w, d, yaw, set) { const b = { x, z, w: w / 2, d: d / 2, c: Math.cos(yaw), s: -Math.sin(yaw), h: yaw, vx: 0, vz: 0, r: 0, loose: true, set, what: "parked car", x0: x, z0: z, h0: yaw }, r = Math.hypot(w, d) / 2 + 7; boxes.put(x - r, z - r, x + r, z + r, b); T.loose.push(b); return b; },
    /** Gives what has been hit its next moment. */
    settle(dt, me) {
      T.eye = me;
      for (let i = T.down.length; i--; ) { const f = T.down[i]; if (f.a < 1.5 || f.vs > 0.02) { f.v += 11 * Math.sin(Math.max(f.a, 0.12)) * dt; f.a += f.v * dt; if (f.a > 1.5) { f.a = 1.5; f.v = f.v > 0.9 ? -f.v * 0.22 : 0; } f.slide += f.vs * dt; f.vs = Math.max(0, f.vs - 7 * dt); f.moved = true; } else if ((f.rest += dt) > 25 && Math.hypot(me.x - f.x, me.z - f.z) > 90) { f.a = f.v = f.slide = f.rest = 0; f.moved = true; f.fallen = false; T.down.splice(i, 1); T.late.push(f); } }
      for (let i = T.shoved.length; i--; ) { const b = T.shoved[i], v = Math.hypot(b.vx, b.vz), k = v > 0.01 ? Math.max(0, v - 6.5 * dt) / v : 0; b.vx *= k; b.vz *= k; b.r *= Math.exp(-3.2 * dt); let nx = b.x + b.vx * dt, nz = b.z + b.vz * dt; const far = Math.hypot(nx - b.x0, nz - b.z0); if (far > 6) { nx = b.x; nz = b.z; b.vx = b.vz = 0; } b.x = nx; b.z = nz; b.h += b.r * dt; b.c = Math.cos(b.h); b.s = -Math.sin(b.h); b.moved = true; if (v < 0.02 && Math.abs(b.r) < 0.02) { b.vx = b.vz = b.r = 0; b.on = false; T.shoved.splice(i, 1); T.late.push(b); } }
    }, late: [],
    show() { for (const l of [T.down, T.shoved, T.late]) for (const q of l) if (q.moved) { q.moved = false; q.set(q); } T.late.length = 0; },
    post(x, z, r, what = "tree") { posts.put(x - 4, z - 4, x + 4, z + 4, { x, z, r, what }); },
    I: (i) => clamp(i, 0, N - 1), len: 1e9, bend: new Float32Array(1),
    find: (x, z) => { let i = near(x, z); if (i < 0) { let d = Infinity; for (let k = 0; k < N; k += 3) { const q = (x - X[k]) ** 2 + (z - Z[k]) ** 2; if (q < d) { d = q; i = k; } } } return i; },
    /** What is under a point: 0 on tarmac, 1 in the rough. */
    rough(x, z, c) { const i = near(x, z); if (i < 0) { c.far = (c.far || 0) + 1; return 1; } c.far = 0; c.idx = i; const d = Math.hypot(x - X[i], z - Z[i]) - W[i] / 2, dirt = roads[ROAD[i]].k === "dirt" ? 0.3 : 0; if (d <= 0) return dirt; if (d < PATH_W && T.kerb(x, z) > 0) return 0.12; for (const g of hard) if (Math.abs(g[0] - x) < 60 && Math.abs(g[1] - z) < 60 && inside(g, x, z)) return 0; return Math.max(dirt, clamp(d / 1.2, 0, 1) * 0.8); },
    /** Keeps a car out of walls and trees. `push(px, pz, nx, nz, deep, what)` does the pushing. */
    solid(c, LONG, WIDE, push) {
      const s = Math.sin(c.h), k = Math.cos(c.h);
      const still = boxes.at(c.x, c.z), moving = T.movers.filter((b) => Math.abs(b.x - c.x) < 9 && Math.abs(b.z - c.z) < 9);
      for (const b of moving.length ? still.concat(moving) : still) {
        let best = null; const test = (px, pz) => { const u = (px - b.x) * b.c + (pz - b.z) * b.s, v = -(px - b.x) * b.s + (pz - b.z) * b.c, du = b.w - Math.abs(u), dv = b.d - Math.abs(v); if (du <= 0 || dv <= 0) return; const m = Math.min(du, dv); if (best && best[4] >= m) return; const [a, e] = du < dv ? [Math.sign(u), 0] : [0, Math.sign(v)]; best = [px, pz, a * b.c - e * b.s, a * b.s + e * b.c, m]; };
        for (const a of [1, 0.5, 0, -0.5, -1]) for (const e of [1, -1]) test(c.x + s * LONG * a + k * WIDE * e, c.z + k * LONG * a - s * WIDE * e);
        // a corner of the house that has found its way into the side of the car
        if (!best) for (const a of [1, -1]) for (const e of [1, -1]) { const px = b.x + a * b.w * b.c - e * b.d * b.s, pz = b.z + a * b.w * b.s + e * b.d * b.c, dx = px - c.x, dz = pz - c.z, l = dx * s + dz * k, o = dx * k - dz * s, dl = LONG - Math.abs(l), dq = WIDE - Math.abs(o); if (dl > 0 && dq > 0) best = dl < dq ? [px, pz, -s * Math.sign(l), -k * Math.sign(l), dl] : [px, pz, -k * Math.sign(o), s * Math.sign(o), dq]; }
        if (best) push(...best, b.what, b);
      }
      for (const t of posts.at(c.x, c.z)) { const dx = t.x - c.x, dz = t.z - c.z, l = dx * s + dz * k, o = dx * k - dz * s, a = clamp(l, -LONG, LONG), e = clamp(o, -WIDE, WIDE); let gx = l - a, gz = o - e, d = Math.hypot(gx, gz); if (d >= t.r) continue; if (t.f) { const f = t.f; if (f.fallen) continue; const v = Math.hypot(c.vx, c.vz); f.fallen = true; f.rest = 0; f.dx = v > 0.5 ? c.vx / v : s; f.dz = v > 0.5 ? c.vz / v : k; f.v = 0.8 + Math.min(v * 0.22, 5); f.vs = Math.min(v * 0.45, 9); T.down.push(f); c.vx *= 0.985; c.vz *= 0.985; T.onfall?.(c, t, v); continue; } if (d < 1e-4) { gx = Math.sign(l) || 1; gz = 0; d = 1; } const ux = -(gx * s + gz * k) / d, uz = -(gx * k - gz * s) / d; push(c.x + s * a + k * e, c.z + k * a - s * e, ux, uz, t.r - (d === 1 ? 0 : d), t.what); }
    },
    /** Turns and tilts with the ground. */
    ground(c, s, k) { const up = (x, z) => height(x, z) + T.kerb(x, z), f = up(c.x + s * 1.4, c.z + k * 1.4), b = up(c.x - s * 1.4, c.z - k * 1.4), r = up(c.x + k, c.z - s), l = up(c.x - k, c.z + s), mid = height(c.x, c.z) + (T.kerb(c.x + k, c.z - s) + T.kerb(c.x - k, c.z + s)) / 2; c.bump = (c.bump || 0) + (mid - height(c.x, c.z) - (c.bump || 0)) * 0.16; c.y = height(c.x, c.z) + c.bump + 0.05; const ahead = (f - b) / 2.8, over = (r - l) / 2; c.slope += (ahead - c.slope) * 0.12; c.tilt = (c.tilt || 0) + (over - (c.tilt || 0)) * 0.12; },
  };
  /* The main road, and every street of the two colonies, has a raised footpath on both sides, open wherever a street comes in or a house stands in the way */
  const main = roads.find((r) => r.k === "main"), path = new Uint8Array(N), PATH = 2, RISE = 0.17; T.main = main; T.path = path; T.PATH = PATH;
  const colony = (i) => { const r = roads[ROAD[i]]; return r.k === "main" || ((r.k === "street" || r.k === "lane") && X[i] > 235 && X[i] < 995 && Z[i] < -836); }, deepOf = (i) => (ROAD[i] === main.id ? PATH : 1.5); T.deepOf = deepOf; T.paved = roads.filter((r) => r === main || colony((r.from + r.to) >> 1));
  for (const own of T.paved) for (let i = own.from + 1; i < own.to; i++) for (const s of colony(i) ? [1, -1] : []) { const o = W[i] / 2 + deepOf(i) / 2, px = X[i] + nx[i] * o * s, pz = Z[i] + nz[i] * o * s; let free = true; for (const k of grid.at(px, pz)) if (ROAD[k] !== own.id && Math.hypot(X[k] - px, Z[k] - pz) < W[k] / 2 + deepOf(i) / 2 + 0.9) { free = false; break; } if (free) for (const b of J.builds) if (Math.abs(b[0] - px) < 60 && Math.abs(b[1] - pz) < 60 && inside(b, px, pz, 1.1)) { free = false; break; } if (free) path[i] |= s > 0 ? 1 : 2; }
  for (const own of T.paved) for (const bit of [1, 2]) for (let i = own.from, a = -1; i <= own.to; i++) { if (path[i] & bit) { if (a < 0) a = i; } else if (a >= 0) { if (i - a < 5) for (let k = a; k < i; k++) path[k] &= ~bit; a = -1; } }
  /** How far a point on the footpath is above the road: a short ramp up the kerb, then flat. */
  T.kerb = (x, z) => { const i = near(x, z); if (i < 0 || !path[i]) return 0; const o = (x - X[i]) * nx[i] + (z - Z[i]) * nz[i], d = Math.abs(o) - W[i] / 2; const deep = deepOf(i); return d > 0 && d < deep + 0.3 && path[i] & (o > 0 ? 1 : 2) ? RISE * clamp(d / 0.25, 0, 1) * clamp((deep + 0.3 - d) / 0.3, 0, 1) : 0; };
  /* Gates with two leaves that swing away as you come near. `at` is how far along its road, `half` the width of one leaf */
  const road = (n) => roads.find((r) => r.n === n); T.movers = []; T.gates = [];
  const gate = (name, i, half, turn = 1, tall = 1.75) => { const r = road(name); if (!r) return; if (Array.isArray(i)) { const [gx, gz] = i; i = r.from + 1; for (let k = i; k < r.to; k++) if (Math.hypot(X[k] - gx, Z[k] - gz) < Math.hypot(X[i] - gx, Z[i] - gz)) i = k; } const g = { name, i, x: X[i], z: Z[i], half, tall, turn, a: 0, want: 0, tx: TX[i] * turn, tz: TZ[i] * turn, leaves: [1, -1].map((s) => ({ side: s, x: 0, z: 0, w: half / 2, d: 0.32, c: 1, s: 0, what: "gate", px: X[i] + nx[i] * half * s, pz: Z[i] + nz[i] * half * s })) }; T.gates.push(g); T.movers.push(...g.leaves); T.swing(g); };
  /** Sets both leaves for `g.a`: 0 shut, 1 open. */
  T.swing = (g) => { const a = g.a * 1.62, c = Math.cos(a), s = Math.sin(a); for (const l of g.leaves) { const ux = -nx[g.i] * l.side, uz = -nz[g.i] * l.side, ex = ux * c + g.tx * s, ez = uz * c + g.tz * s; l.x = l.px + (ex * g.half) / 2; l.z = l.pz + (ez * g.half) / 2; l.c = ex; l.s = ez; } };
  gate("Tevanza Road", main.from + 9, W[main.from] / 2 + 1.15); for (const [n, w] of [["Temple Street", 1]]) { const r = road(n); if (r) gate(n, r.to - 8, r.w / 2 + w, -1); } gate("Stadium Gate", J.sgate, 4.1); gate("River Link", J.ngate, 4.4); gate("Hotel Road", J.hgate, 4.5); gate("Riverside", J.rgate, 4.5);
  for (const [x, z, w, t] of J.rails) block(x, z, w + 0.1, 0.5, t, "railing"); for (const [x, z, w, t] of J.fence) block(x, z, w + 0.1, 0.5, t, "fence"); for (const [x, z, w, t] of J.wall) block(x, z, w + 0.1, 0.5, t, "wall"); for (const [x, z, w, t] of J.picket) block(x, z, w + 0.1, 0.3, t, "fence"); for (const [x, z, w, t] of J.stairs) block(x, z, w, 3.4, t, "steps");
  /* Along the top of the dam a wall on either side; along the causeway a row of striped posts */
  { const r = road("Dam Road"); T.top = [0, 0]; if (r) { let a = -1, b = 0; for (let i = r.from; i <= r.to; i++) if (Z[i] < -150 && Z[i] > -1060) { if (a < 0) a = i; b = i; } T.top = [a, b]; for (let i = a; i < b; i += 4) for (const s of [1, -1]) block(X[i + 2] + nx[i + 2] * s * 4.9, Z[i + 2] + nz[i + 2] * s * 4.9, 8.6, 0.5, (Math.atan2(TZ[i + 2], TX[i + 2]) * 180) / Math.PI, "parapet"); } }
  T.stripes = []; { const r = road("Causeway"); if (r) for (let i = r.from + 6; i < r.to - 4; i += 2) for (const s of [1, -1]) { const o = (r.w / 2 + 0.46) * s, p = [X[i] + nx[i] * o, Z[i] + nz[i] * o]; T.stripes.push(p); const j = Math.min(i + 2, r.to), q = [X[j] + nx[j] * o, Z[j] + nz[j] * o], l = Math.hypot(q[0] - p[0], q[1] - p[1]); /* the posts act as one rail, so that a car slides along them and is never caught on one */ if (l > 0.3) T.block((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, l + 0.3, 0.24, (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, "post"); } }
  T.loops = loops(T);
  return T;
}

/** Puts a car on the left of a street, facing the way it was already facing. */
export function kerbside(c, T, i, away = 0) { const go = Math.cos(c.h - Math.atan2(T.tx[i], T.tz[i])) >= 0 ? 1 : -1, off = Math.min(2, T.w[i] / 4) + away; c.idx = i; c.x = T.x[i] + T.nx[i] * off * go; c.z = T.z[i] + T.nz[i] * off * go; c.h = Math.atan2(T.tx[i] * go, T.tz[i] * go); c.vx = c.vz = c.r = c.steer = c.ax = c.ay = c.fwd = c.side = c.speed = c.slope = c.tilt = 0; c.off = 0; c.y = T.height(c.x, c.z) + 0.05; }

/* ---------- Where the traffic goes ---------- */
function loops(T) {
  const { x, z, N, roads } = T, next = Array.from({ length: N }, () => []), join = (a, b, d) => { next[a].push([b, d]); next[b].push([a, d]); };
  for (const r of roads) for (let i = r.from; i < r.to; i++) join(i, i + 1, STEP);
  for (const r of roads) for (const e of [r.from, r.to]) { let best = -1, d = 25; for (let i = 0; i < N; i++) { if (T.road[i] === r.id) continue; const q = (x[i] - x[e]) ** 2 + (z[i] - z[e]) ** 2; if (q < d) { d = q; best = i; } } if (best >= 0) join(e, best, Math.sqrt(d)); }
  const on = (name, k) => { const r = roads.find((q) => q.n === name); return Math.round(r.from + (r.to - r.from) * k); };
  const by = (name, px, pz) => { const r = roads.find((q) => q.n === name); let best = r.from, d = Infinity; for (let i = r.from; i <= r.to; i++) { const q = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (q < d) { d = q; best = i; } } return best; };
  const way = (a, b) => { const D = new Float64Array(N).fill(Infinity), P = new Int32Array(N).fill(-1), heap = [[0, a]]; D[a] = 0; while (heap.length) { const [d, i] = heap.shift(); if (i === b) break; if (d > D[i]) continue; for (const [j, c] of next[i]) { const e = d + c; if (e < D[j]) { D[j] = e; P[j] = i; let k = heap.length; while (k > 0 && heap[k - 1][0] > e) k--; heap.splice(k, 0, [e, j]); } } } const o = []; for (let i = b; i >= 0; i = P[i]) o.push(i); return o.reverse(); };
  const ring = (...stops) => { const ids = stops.flatMap((s, i) => way(s, stops[(i + 1) % stops.length]).slice(0, -1)); return circle(ids.map((i) => [x[i], z[i]]), T.height); };
  return [
    ring(on("School Street", 0.5), on("Stadium Ring", 0.5), on("Tevanza Road", 0.6)),
    ring(on("East Avenue", 0.5), on("Colony Link", 0.5), on("Valley Road", 0.5), on("Tevanza Road", 0.66)),
    ring(by("Highway 6", 480, -824), on("Market Street", 0.5), on("Riverside", 0.2), on("River Link", 0.5)),
    ring(on("Tevanza Road", 0.66), on("Valley Road", 0.5), on("Colony Link", 0.5), on("East Avenue", 0.5)),
    // the long bus route: in at the main gate, round the colony, out again, down to the river and back along the highway
    ring(by("Highway 6", 355, -832), on("Tevanza Road", 0.2), on("East Avenue", 0.5), on("Colony Link", 0.5), on("Valley Road", 0.5), on("Tevanza Road", 0.5), on("Tevanza Road", 0.1), on("River Link", 0.5), on("Riverside", 0.2), on("Market Street", 0.5), by("Highway 6", 480, -824)),
    // round the dam: over the causeway and back along the top
    ring(by("Highway 6", 2200, -530), on("Power House Road", 0.3), on("Causeway", 0.5), on("Garden Street", 0.5), on("North Bank Road", 0.08), on("Dam Road", 0.5), by("Highway 6", 2420, -114)),
  ];
}
/** A closed loop, in the same form as a race track, driven on the left and without hurry. */
function circle(pts, height) {
  for (let k = 0; k < 5; k++) pts = pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  const at = [0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; at.push(at[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const len = at.at(-1), N = Math.round(len / STEP), ds = len / N, I = (i) => ((i % N) + N) % N, x = [], z = []; for (let i = 0, j = 0; i < N; i++) { const s = i * ds; while (at[j + 1] < s) j++; const k = (s - at[j]) / Math.max(1e-6, at[j + 1] - at[j]), a = pts[j], b = pts[(j + 1) % pts.length]; x.push(lerp(a[0], b[0], k)); z.push(lerp(a[1], b[1], k)); }
  const tx = [], tz = [], nx = [], nz = [], line = new Float32Array(N).fill(1.85), pace = new Float32Array(N), y = x.map((v, i) => height(v, z[i])); for (let i = 0; i < N; i++) { const a = I(i - 1), b = I(i + 1), dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1; tx.push(dx / l); tz.push(dz / l); nx.push(dz / l); nz.push(-dx / l); }
  for (let i = 0; i < N; i++) { const a = I(i - 3), b = I(i + 3), k = Math.abs(wrap(Math.atan2(tx[b], tz[b]) - Math.atan2(tx[a], tz[a]))) / (6 * ds); pace[i] = Math.min(13.5, Math.sqrt(1.6 / Math.max(k, 0.001))); } for (let r = 0; r < 2; r++) for (let i = N - 1; i >= 0; i--) pace[i] = Math.min(pace[i], Math.sqrt(pace[I(i + 1)] ** 2 + 2 * 2.6 * ds));
  return { N, ds, len, I, x, z, y, tx, tz, nx, nz, line, pace, find(px, pz, from = -1) { let best = from, d2 = Infinity; const see = (i) => { const d = (px - x[i]) ** 2 + (pz - z[i]) ** 2; if (d < d2) { d2 = d; best = i; } }; if (from < 0) for (let i = 0; i < N; i++) see(i); else for (let o = -14; o <= 14; o++) see(I(from + o)); return best; }, place(px, pz, i) { const a = px - x[i], b = pz - z[i]; return { along: a * tx[i] + b * tz[i], off: a * nx[i] + b * nz[i] }; } };
}
