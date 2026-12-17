/*
 * The Karvane race, without any pictures: a circuit, five cars with real tyres, four drivers and a referee.
 * Every car, yours included, runs through the same model: weight that moves, tyres that let go, air that pushes back.
 * Plan view is x and z. Heading 0 looks along +z, and a positive angle turns left.
 */
import { kerbside } from "./town.js";
const G = 9.81, RHO = 1.2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- The circuit ---------- */
/** x, z, height. */
export const MAPS = {
  hill: { name: "Bakery Hill", points: [
    [0, -290, 1], [0, -170, 0], [0, -40, 0], [0, 100, 0], [4, 230, 1.5], [42, 340, 5], [132, 396, 9], [232, 368, 12], [282, 282, 12.5], [268, 196, 10], [318, 118, 9], [412, 112, 11], [488, 162, 14], [580, 150, 16.5], [632, 62, 15], [604, -44, 10],
    [510, -92, 5], [420, -74, 2], [346, -108, 0], [322, -196, 0], [384, -282, 2.5], [394, -378, 6], [314, -442, 8.5], [196, -452, 8], [84, -436, 5], [16, -382, 2.5]] },
  harbour: { name: "The Old Harbour", points: [
    [0, -210, 0], [0, -110, 0], [0, 0, 0], [0, 110, 0], [0, 205, 0], [22, 262, 0], [80, 278, 0], [134, 250, 0], [148, 190, 0], [146, 122, 0.4], [176, 76, 1.4], [236, 70, 2.6], [296, 84, 3], [346, 60, 2.4], [358, 4, 1.2], [350, -70, 0.3],
    [352, -150, 0], [336, -214, 0], [282, -236, 0], [228, -214, 0], [196, -166, 0], [146, -152, 0], [112, -190, 0], [104, -254, 0], [66, -292, 0], [22, -270, 0]] },
};
/** Not a circuit: a whole town to drive around in. */
MAPS.city = { name: "TEVANZA City", free: true, points: [] };
export const HALF = 7, EDGE = 12.5, STEP = 2;

export function circuit(id = "hill") {
  const P = MAPS[id].points, n = P.length, raw = [];
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]]; raw.push([0, 1, 2].map((j) => cr(a[j], b[j], c[j], d[j], k / 60))); }
  let len = 0; const at = raw.map((p, i) => { const q = raw[(i + 1) % raw.length], s = len; len += Math.hypot(q[0] - p[0], q[1] - p[1]); return s; });
  const N = Math.round(len / STEP), ds = len / N, f = () => new Float32Array(N), x = f(), z = f(), y = f(), tx = f(), tz = f(), nx = f(), nz = f(), bend = f();
  for (let i = 0, j = 0; i < N; i++) { const s = i * ds; while (j < raw.length - 1 && at[j + 1] <= s) j++; const a = raw[j], b = raw[(j + 1) % raw.length], e = j + 1 < raw.length ? at[j + 1] : len, k = (s - at[j]) / (e - at[j]); x[i] = lerp(a[0], b[0], k); z[i] = lerp(a[1], b[1], k); y[i] = lerp(a[2], b[2], k); }
  const I = (i) => ((i % N) + N) % N;
  for (let i = 0; i < N; i++) { const a = I(i - 1), b = I(i + 1), dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz); tx[i] = dx / l; tz[i] = dz / l; nx[i] = tz[i]; nz[i] = -tx[i]; }
  for (let i = 0; i < N; i++) { const a = I(i - 3), b = I(i + 3); bend[i] = wrap(Math.atan2(tx[b], tz[b]) - Math.atan2(tx[a], tz[a])) / (6 * ds); }
  // The racing line: let an elastic ruler find the smoothest way round, coarse first and then fine.
  const line = f(), room = HALF - 1.7;
  for (const s of [24, 12, 6, 3]) { const px = (i) => x[i] + nx[i] * line[i], pz = (i) => z[i] + nz[i] * line[i], ex = f(), ez = f();
    for (let it = 0; it < 130; it++) { for (let i = 0; i < N; i++) { const a = I(i - s), b = I(i + s); ex[i] = px(a) - 2 * px(i) + px(b); ez[i] = pz(a) - 2 * pz(i) + pz(b); } for (let i = 0; i < N; i++) { const a = I(i - s), b = I(i + s); const g = (ex[a] - 2 * ex[i] + ex[b]) * nx[i] + (ez[a] - 2 * ez[i] + ez[b]) * nz[i]; line[i] = clamp(line[i] - g * 0.055, -room, room); } } }
  // How fast the line can be driven: grip in the corners, then brakes backwards, then power forwards.
  const pace = f(), k = f(); for (let i = 0; i < N; i++) { const a = I(i - 5), b = I(i + 5), X = (j) => x[j] + nx[j] * line[j], Z = (j) => z[j] + nz[j] * line[j]; const h1 = Math.atan2(X(i) - X(a), Z(i) - Z(a)), h2 = Math.atan2(X(b) - X(i), Z(b) - Z(i)); k[i] = Math.abs(wrap(h2 - h1)) / (5 * ds); pace[i] = Math.min(88, Math.sqrt((1.46 * G) / Math.max(k[i] - 0.0007, 0.0008))); }
  for (let r = 0; r < 2; r++) { for (let i = N - 1; i >= 0; i--) pace[i] = Math.min(pace[i], Math.sqrt(pace[I(i + 1)] ** 2 + 2 * 10.5 * ds)); for (let i = 0; i < N; i++) { const v = pace[I(i - 1)]; pace[i] = Math.min(pace[i], Math.sqrt(v * v + 2 * Math.min(9.5, 300 / Math.max(v, 5)) * ds)); } }
  const T = { N, ds, len, x, z, y, tx, tz, nx, nz, bend, line, pace, I,
    /** Where a point is on the circuit: the nearest sample, searched outward from the last one known. */
    find(px, pz, from = -1) { let best = from, d2 = Infinity; const see = (i) => { const a = px - x[i], b = pz - z[i], d = a * a + b * b; if (d < d2) { d2 = d; best = i; } }; if (from < 0) for (let i = 0; i < N; i++) see(i); else for (let o = -14; o <= 14; o++) see(I(from + o)); return best; },
    /** Exact place between samples: along, and off to the left. */
    place(px, pz, i) { const a = px - x[i], b = pz - z[i]; return { along: a * tx[i] + b * tz[i], off: a * nx[i] + b * nz[i] }; },
    height(i, along) { const b = I(i + (along < 0 ? -1 : 1)); return lerp(y[i], y[b], clamp(Math.abs(along) / ds, 0, 1)); } };
  return T;
}

/* ---------- A car ---------- */
export const CARS = {
  one: { name: "One", mass: 1640, power: 540e3, cda: 0.43, lift: 1.9, grip: 1.72 },
  aperta: { name: "Aperta", mass: 1655, power: 540e3, cda: 0.51, lift: 1.7, grip: 1.72 },
  corsa: { name: "Corsa", mass: 1540, power: 680e3, cda: 0.64, lift: 3.3, grip: 1.78 },
};
const FRONT = 1.45, REAR = 1.35, BASE = FRONT + REAR, HIGH = 0.4; export const LONG = 2.24, WIDE = 0.99;

export function makeCar(kind = "one") {
  const k = CARS[kind]; return { kind, k, inertia: k.mass * 1.85, x: 0, z: 0, y: 0, h: 0, vx: 0, vz: 0, r: 0, steer: 0, ax: 0, ay: 0, fwd: 0, side: 0, speed: 0, spin: 0, wheel: 0, slipF: 0, slipR: 0, grass: 0, slope: 0, idx: 0, off: 0, along: 0, lap: 0, done: 0, best: 0, lapAt: 0, times: [], finish: 0, stuck: 0, hurt: 0, wrong: 0, in: { gas: 0, brake: 0, steer: 0, hand: 0 } };
}
export function put(c, T, i, off) { i = T.I(i); c.idx = i; c.x = T.x[i] + T.nx[i] * off; c.z = T.z[i] + T.nz[i] * off; c.y = T.y[i]; c.h = Math.atan2(T.tx[i], T.tz[i]); c.vx = c.vz = c.r = c.steer = c.ax = c.ay = c.fwd = c.side = c.speed = 0; c.off = off; }

/** The most the wheels are ever turned: just enough to use all of the tyre, at any speed, and never so much that it slides wide. */
const lockAt = (c, v) => clamp((BASE * c.k.grip * G) / Math.max(v * v, 1) + 0.145, 0.145, 0.58);

/**
 * Your hands. Nothing here knows where the road goes: the car turns when you turn it and only then.
 * A key is all or nothing, so the wheel is wound on and off at the speed of real hands, slower when you are going fast. That makes a tap
 * a small correction and a held key a proper corner. What you ask for is a rate of turn, up to what the tyres can give at that speed.
 */
export function hands(c, T, dt) {
  const w = c.want, o = c.in, v = Math.max(c.fwd, 0); Object.assign(o, w); /* the brake always wins, even with the other pedal still down */ if (o.brake > 0.05) o.gas = 0; const fast = clamp(v / 75, 0, 1), now = c.hold ?? 0, back = Math.abs(w.steer) < Math.abs(now) || w.steer * now < 0, rate = w.smooth ? 16 : back ? 13 - fast * 2 : 10.5 - fast * 2.5; c.hold = now + clamp(w.steer - now, -rate * dt, rate * dt);
  const bite = c.hold * (0.72 + 0.28 * Math.abs(c.hold)), k = clamp((v - 7) / 9, 0, 1); if (c.fwd < 0 || w.hand) { o.steer = c.hold; }
  else { const air = (0.5 * RHO * c.k.lift * v * v) / c.k.mass, grip = c.k.grip * (c.soft ? 1.26 : 1.02), most = ((grip * (G + air)) / Math.max(v, 6)) * (1 - 0.22 * c.grass) * (w.brake ? 0.92 : 1), turn = bite * most, slip = Math.atan2(c.side, Math.max(v, 5));
    // Catch a slide the way a good driver would, and unwind in time so that the car does not swing back
    const ask = Math.atan((turn * (BASE + 0.8 + 0.0009 * v * v)) / Math.max(v, 4)) + (turn - c.r) * 0.06 + (Math.abs(slip) > 0.16 ? (slip - Math.sign(slip) * 0.16) * 0.65 : 0); o.steer = clamp(lerp(c.hold, ask / lockAt(c, v), k), -1, 1); }
  if (!c.aid) return;
  // Braking help, a separate switch: only when the corner ahead cannot be made at this speed
  const n = c.idx, top = Math.min(T.pace[T.I(n + 2)], T.pace[T.I(n + 2 + Math.round((v * 0.2) / T.ds))]) * (0.95 - 0.1 * c.grass), e = v - top; if (e > 0) { o.gas *= clamp(1 - e / 2.5, 0, 1); if (e > 1) o.brake = Math.max(o.brake, clamp((e - 1) * 0.2, 0, 0.95)); }
}

export function drive(c, T, dt, help = 0) {
  const { k } = c, m = k.mass, sh = Math.sin(c.h), ch = Math.cos(c.h); let f = c.vx * sh + c.vz * ch, s = c.vx * ch - c.vz * sh; const v = Math.abs(f), input = c.in;
  // Steering turns less the faster you go, as hands do, but always enough to catch a slide.
  const catchIt = clamp(Math.abs(Math.atan2(s, Math.max(v, 4))) - 0.06, 0, 0.5), top0 = lockAt(c, v), lock = top0 + catchIt * 0.9, want = input.steer * lock, easing = Math.abs(want) < Math.abs(c.steer) || want * c.steer < 0, rate = (c.want ? top0 / 0.045 : easing ? 5.5 : 2.9) * dt; c.steer += clamp(want - c.steer, -rate, rate);
  const dir = f >= -0.5 ? 1 : -1, low = Math.max(v, 3.2), aF = Math.atan2(s + FRONT * c.r, low) - c.steer * dir, aR = Math.atan2(s - REAR * c.r, low);
  const down = 0.5 * RHO * k.lift * v * v, W = m * G + down, move = (m * c.ax * HIGH) / BASE, nF = Math.max(500, (W * REAR) / BASE - move), nR = Math.max(500, (W * FRONT) / BASE + move);
  const out = Math.abs(c.off) - HALF; c.grass = T.free ? T.rough(c.x, c.z, c) : clamp(out / 1.4, 0, 1); const mu = k.grip * (c.soft ? 1.26 : 1) * (1 - (c.soft ? 0.22 : 0.42) * c.grass);
  // Pedals
  let pull = 0, stopF = 0, stopR = 0; const back = input.brake > 0 && f < 1.2 && !input.gas;
  if (back) pull = f > -11 ? -m * (c.want ? 6.5 : 4.5) * input.brake : 0; else { if (input.gas) pull = f < 87 ? input.gas * Math.min(k.power / Math.max(v, 12), m * 11.5) : 0; const b = input.brake * m * 14.5; stopF = b * 0.62; stopR = b * 0.38; }
  // Traction control: the engine only gets the grip that the corner has left over.
  if (help && !input.hand && pull > 0) { const lat = Math.abs(Math.sin(1.38 * Math.atan(12.5 * aR))); pull = Math.min(pull, mu * nR * Math.max(0.3, Math.sqrt(Math.max(0, 1 - lat * lat)))); }
  const roomR = mu * nR, grab = help ? 0.93 : 0.98; c.spin = clamp(Math.abs(pull) / roomR - grab, 0, 1) * (f < 40 ? 1 : 0); let xR = clamp(pull, -roomR * grab, roomR * grab), xF = 0; const still = clamp(v / 1.5, 0, 1) * Math.sign(f || 1);
  xF -= Math.min(stopF, mu * nF * (help ? 0.95 - 0.35 * Math.abs(input.steer) : 0.95)) * still; xR -= Math.min(stopR, mu * nR * (help ? 0.85 * Math.max(0.15, 1 - Math.abs(Math.sin(1.38 * Math.atan(12.5 * aR)))) : 0.92)) * still; if (input.hand) xR = -mu * nR * 0.75 * still;
  const leftF = Math.sqrt(Math.max(0.08, 1 - (xF / (mu * nF)) ** 2)), leftR = input.hand ? 0.42 : Math.sqrt(Math.max(help ? 0.3 : 0.16, 1 - (xR / (mu * nR)) ** 2));
  const yF = -mu * nF * leftF * Math.sin(1.42 * Math.atan(10.5 * aF)), yR = -mu * nR * (help && !input.hand ? 1.05 : 1) * leftR * Math.sin(1.38 * Math.atan(12.5 * aR));
  const air = 0.5 * RHO * k.cda * f * v, roll = (0.012 * W + c.grass * (1500 + 75 * v)) * still, cs = Math.cos(c.steer), sn = Math.sin(c.steer);
  /* your own car has bigger brakes than the tyres would allow, and slows when you lift off; neither takes grip from the corner */ const extra = c.want && !back ? m * (input.brake * 7.5 + (input.gas || input.brake ? 0 : 1.3)) * still : 0, fx = xF * cs - yF * sn * dir + xR - air - roll - extra - m * G * c.slope, fy = yF * cs + xF * sn + yR; let turn = FRONT * (yF * cs + xF * sn) - REAR * yR;
  // Stability: a quiet hand on the car's shoulder, never when you ask for a slide.
  if (help && !input.hand && v > 6) { const top = (mu * (W / m) * 1.12) / v, ask = clamp((f * Math.tan(c.steer)) / (BASE + 0.8 + 0.0009 * f * f), -top, top); turn -= clamp((c.r - ask) * c.inertia * 4.2 * help, -15000, 15000); }
  turn -= c.r * c.inertia * 0.25;
  c.ax = lerp(c.ax, fx / m, 0.2); c.ay = lerp(c.ay, fy / m, 0.2); f += (fx / m + s * c.r) * dt; s += (fy / m - f * c.r) * dt; c.r += (turn / c.inertia) * dt;
  if (v < 3) { const q = 1 - v / 3, ask = (f * Math.tan(c.steer)) / BASE; c.r = lerp(c.r, ask, q * 0.5); s *= 1 - q * 0.2; if (!input.gas && !back && v < (input.brake ? 1 : 0.35)) f *= 0.8; }
  c.h = wrap(c.h + c.r * dt); const s2 = Math.sin(c.h), c2 = Math.cos(c.h); c.vx = f * s2 + s * c2; c.vz = f * c2 - s * s2; c.x += c.vx * dt; c.z += c.vz * dt;
  c.fwd = f; c.side = s; c.speed = Math.hypot(f, s); c.slipF = Math.abs(aF) * clamp(v / 6, 0, 1); c.slipR = (Math.abs(aR) + c.spin * 0.5 + (input.hand ? 0.4 : 0)) * clamp(v / 6, 0, 1) + c.spin * 0.25; c.wheel += ((input.hand ? 0 : f) / 0.375) * dt;
  if (T.free) { T.ground(c, s2, c2); return; }
  const was = c.idx; c.idx = T.find(c.x, c.z, c.idx); const p = T.place(c.x, c.z, c.idx); c.off = p.off; c.along = p.along; let step = c.idx - was; if (step > T.N / 2) step -= T.N; if (step < -T.N / 2) step += T.N; c.done += step;
  const i = c.idx, a = T.I(i - 2), b = T.I(i + 2), up = (T.y[b] - T.y[a]) / (4 * T.ds); c.slope = up * (s2 * T.tx[i] + c2 * T.tz[i]); c.y = T.height(i, c.along); c.wrong = s2 * T.tx[i] + c2 * T.tz[i] < -0.3 && f > 4 ? c.wrong + dt : 0;
}

/** A push at a point. Returns how hard it was, in metres per second of closing speed. */
function push(c, px, pz, jx, jz) { const rx = px - c.x, rz = pz - c.z; c.vx += jx / c.k.mass; c.vz += jz / c.k.mass; c.r += (rz * jx - rx * jz) / c.inertia; }
const speedAt = (c, px, pz) => [c.vx + c.r * (pz - c.z), c.vz - c.r * (px - c.x)];
const corners = (c) => { const s = Math.sin(c.h), k = Math.cos(c.h); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [c.x + s * LONG * a + k * WIDE * b, c.z + k * LONG * a - s * WIDE * b]); };

/** Metal that folds: the part of the car that hits stops there. It may slide along the wall, but nothing ever throws it back. */
function strike(c, px, pz, nx, nz, vn, vt, keep) {
  const rx = px - c.x, rz = pz - c.z, lever = rz * nx - rx * nz, j = -vn / (1 / c.k.mass + (lever * lever) / c.inertia), tx = -nz, tz = nx, jt = clamp(-vt * c.k.mass * 0.35, -0.16 * j, 0.16 * j), r0 = c.r, was = Math.min(0, c.vx * nx + c.vz * nz); void was;
  push(c, px, pz, nx * j + tx * jt, nz * j + tz * jt); const out = c.vx * nx + c.vz * nz; if (out > 0) { c.vx -= nx * out; c.vz -= nz * out; } c.r = lerp(r0, c.r, keep) * (1 - clamp(-vn / 40, 0, 0.6)); const [ux, uz] = speedAt(c, px, pz), left = ux * nx + uz * nz; if (left < 0) { c.vx -= nx * left; c.vz -= nz * left; } c.ax = c.ay = 0;
}

function rails(c, T, hit) {
  if (Math.abs(c.off) < EDGE - 2.8) return;
  for (const [px, pz] of corners(c)) {
    const i = T.find(px, pz, c.idx), { off } = T.place(px, pz, i), deep = Math.abs(off) - EDGE; if (deep <= 0) continue; const side = Math.sign(off), nx = -T.nx[i] * side, nz = -T.nz[i] * side;
    c.x += nx * deep; c.z += nz * deep; const [ux, uz] = speedAt(c, px, pz), vn = ux * nx + uz * nz; if (vn >= 0) continue;
    const vt = -ux * nz + uz * nx; strike(c, px, pz, nx, nz, vn, vt, c.soft ? 0.25 : 0.8); if (c.soft) { const way = wrap(Math.atan2(T.tx[i], T.tz[i]) - c.h); if (Math.abs(way) < 1) c.h += way * 0.2; } hit({ a: c, x: px, z: pz, nx, nz, hard: -vn, rub: Math.abs(vt), rail: true });
  }
}
function bump(a, b, hit) {
  const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 24.5) return; const A = corners(a), B = corners(b); let deep = Infinity, nx = 0, nz = 0;
  for (const c of [a, b]) for (const [ex, ez] of [[Math.sin(c.h), Math.cos(c.h)], [Math.cos(c.h), -Math.sin(c.h)]]) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of A) { const d = p[0] * ex + p[1] * ez; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const p of B) { const d = p[0] * ex + p[1] * ez; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } const o = Math.min(a1, b1) - Math.max(a0, b0); if (o <= 0) return; if (o < deep) { deep = o; const s = dx * ex + dz * ez < 0 ? -1 : 1; nx = ex * s; nz = ez * s; } }
  // The point of contact: corners of one car that are inside the other.
  let px = 0, pz = 0, n = 0; const inside = (c, [x, z]) => { const s = Math.sin(c.h), k = Math.cos(c.h), u = x - c.x, w = z - c.z; return Math.abs(u * s + w * k) < LONG + 0.02 && Math.abs(u * k - w * s) < WIDE + 0.02; }; for (const p of A) if (inside(b, p)) { px += p[0]; pz += p[1]; n++; } for (const p of B) if (inside(a, p)) { px += p[0]; pz += p[1]; n++; } if (n) { px /= n; pz /= n; } else { px = (a.x + b.x) / 2; pz = (a.z + b.z) / 2; }
  const ma = a.k.mass, mb = b.k.mass, share = mb / (ma + mb); a.x -= nx * deep * share; a.z -= nz * deep * share; b.x += nx * deep * (1 - share); b.z += nz * deep * (1 - share);
  const [ax, az] = speedAt(a, px, pz), [bx, bz] = speedAt(b, px, pz), rx = bx - ax, rz = bz - az, vn = rx * nx + rz * nz; if (vn >= 0) return;
  const la = (pz - a.z) * nx - (px - a.x) * nz, lb = (pz - b.z) * nx - (px - b.x) * nz, j = (-1.02 * vn) / (1 / ma + 1 / mb + (la * la) / a.inertia + (lb * lb) / b.inertia), tx = -nz, tz = nx, vt = rx * tx + rz * tz, jt = clamp(-vt * 500, -0.25 * j, 0.25 * j);
  push(a, px, pz, -(nx * j + tx * jt), -(nz * j + tz * jt)); push(b, px, pz, nx * j + tx * jt, nz * j + tz * jt); hit({ a, b, x: px, z: pz, nx, nz, hard: -vn, rub: Math.abs(vt) });
}

/** Walls, trunks and posts in the city. */
function walls(c, T, hit) {
  T.solid(c, LONG, WIDE, (px, pz, nx, nz, deep, what, b) => {
    // A parked car is another car: it takes its share of the blow and goes where it is pushed
    if (b?.loose) { const mb = 1150, ma = c.k.mass, ib = mb * 1.9, k = mb / (ma + mb); c.x += nx * deep * k; c.z += nz * deep * k; b.x -= nx * deep * (1 - k); b.z -= nz * deep * (1 - k); b.moved = true; const [ux, uz] = speedAt(c, px, pz), lb = (pz - b.z) * nx - (px - b.x) * nz, bx = b.vx + b.r * (pz - b.z), bz = b.vz - b.r * (px - b.x), vn = (ux - bx) * nx + (uz - bz) * nz; if (!b.on) { b.on = true; T.shoved.push(b); } if (vn >= 0) return; const la = (pz - c.z) * nx - (px - c.x) * nz, j = (-1.04 * vn) / (1 / ma + 1 / mb + (la * la) / c.inertia + (lb * lb) / ib), tx = -nz, tz = nx, vt = (ux - bx) * tx + (uz - bz) * tz, jt = clamp(-vt * 400, -0.22 * j, 0.22 * j); push(c, px, pz, nx * j + tx * jt, nz * j + tz * jt); b.vx -= (nx * j + tx * jt) / mb; b.vz -= (nz * j + tz * jt) / mb; b.r -= ((pz - b.z) * (nx * j + tx * jt) - (px - b.x) * (nz * j + tz * jt)) / ib; hit({ a: c, x: px, z: pz, nx, nz, hard: -vn, rub: Math.abs(vt), rail: true, what }); return; }
    // A bus is moving too: what counts is how fast you meet it, and it feels the blow
    if (b?.ride) { const m = b.ride, wx = Math.sin(m.h) * m.v, wz = Math.cos(m.h) * m.v, mb = m.bike ? 260 : 9500; c.x += nx * deep; c.z += nz * deep; c.vx -= wx; c.vz -= wz; const [ux, uz] = speedAt(c, px, pz), vn = ux * nx + uz * nz; if (vn < 0) { const vt = -ux * nz + uz * nx, keepX = c.vx, keepZ = c.vz; strike(c, px, pz, nx, nz, vn, vt, 0.45); const share = c.k.mass / (c.k.mass + mb); c.vx = lerp(c.vx, keepX, share * 0.9); c.vz = lerp(c.vz, keepZ, share * 0.9); const along = -vn * share * (nx * -Math.sin(m.h) + nz * -Math.cos(m.h)); m.v = clamp(m.v + along, 0, 14); m.rest = Math.max(m.rest, m.bike ? 2.5 : -vn > 3 ? 2 : 0.4); m.shake = Math.min(1, (m.shake || 0) - vn * 0.06); hit({ a: c, x: px, z: pz, nx, nz, hard: -vn * (m.bike ? 0.35 : 1), rub: Math.abs(vt), rail: true, what }); } c.vx += wx; c.vz += wz; return; }
    c.x += nx * deep; c.z += nz * deep; const [ux, uz] = speedAt(c, px, pz), vn = ux * nx + uz * nz; if (vn >= 0) return;
    const vt = -ux * nz + uz * nx; strike(c, px, pz, nx, nz, vn, vt, 0.4); hit({ a: c, x: px, z: pz, nx, nz, hard: -vn, rub: Math.abs(vt), rail: true, what });
  });
}

/* ---------- Drivers ---------- */
export function think(c, T, all, dt, boost = 1) {
  const d = (c.mind ??= { lane: 0, skill: 0.95, habit: 0, patience: 0 }), v = Math.max(c.fwd, 0), I = T.I; let lane = d.habit, hold = Infinity;
  for (const o of all) { if (o === c) continue; let gap = (o.idx - c.idx) * T.ds; if (gap > T.len / 2) gap -= T.len; if (gap < -T.len / 2) gap += T.len; const near = 7 + Math.max(0, v - o.fwd) * 1.5; if (gap > -5.5 && gap < near + 9) { const apart = o.off - c.off; if (gap > 3.8) { if (Math.abs(apart) < 2.5) { const side = o.off > 0.4 ? -1 : o.off < -0.4 ? 1 : d.side ?? 1; lane = o.off + side * 2.9 - T.line[c.idx]; if (gap < near * 0.75) hold = Math.min(hold, o.fwd + Math.max(0.5, (gap - 5) * 0.9)); } } else if (Math.abs(apart) < 2.8) lane = o.off - Math.sign(apart || 1) * 3 - T.line[c.idx]; } }
  d.lane += clamp(lane - d.lane, -3.4 * dt, 3.4 * dt); const far = 7 + v * 0.36, i = I(c.idx + Math.round(far / T.ds)), off = clamp(T.line[i] + d.lane, -HALF + 1.25, HALF - 1.25), tx = T.x[i] + T.nx[i] * off - c.x, tz = T.z[i] + T.nz[i] * off - c.z, a = wrap(Math.atan2(tx, tz) - c.h), L = Math.hypot(tx, tz), turn = Math.atan((2 * BASE * Math.sin(a)) / L) * (1 + v * v * 0.00048) - c.r * 0.05, lock = lockAt(c, v);
  c.in.steer = clamp(turn / lock, -1, 1); const aim = Math.min(hold, T.pace[I(c.idx + 2 + Math.round((v * 0.12) / T.ds))] * d.skill * boost * (c.k === CARS.corsa ? 1.04 : 1)), e = aim - v; const used = clamp((v * Math.abs(c.r)) / (1.6 * G), 0, 0.98); c.in.gas = e > 0 ? clamp(e * 0.6 + 0.12, 0, 1) * Math.sqrt(1 - used * used) * (Math.abs(c.off) > HALF ? 0.5 : 1) : 0; c.in.brake = e < -0.8 ? clamp(-e * 0.28, 0, 1) : 0; c.in.hand = 0;
  if (Math.abs(a) > 1.9 && v < 8) { c.in.gas = 0.6; c.in.steer = Math.sign(a); }
}

/* ---------- The race ---------- */
export function race(T, { kinds, laps = 2, level = 1, auto = false, seed = 1, aid = true, hit = () => {} }) {
  let s = seed * 9301 + 7; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; const cars = kinds.map(makeCar), me = cars[0], R = { T, cars, me, laps, time: 0, state: "grid", order: [...cars], auto };
  // Two by two. You start last, which is the only place a race is interesting from.
  const spots = [4, 0, 1, 2, 3]; cars.forEach((c, i) => { const q = spots[i]; put(c, T, -6 - q * 5, q % 2 ? -2.6 : 2.6); c.done = -6 - q * 5; c.lapAt = 0; c.id = i; c.mind = { lane: 0, habit: (rnd() - 0.5) * 1.6, side: rnd() > 0.5 ? 1 : -1, skill: [0.84, 0.92, 0.985][level] + (rnd() - 0.5) * 0.04 }; });
  const reset = (c) => { const i = c.idx; let side = 0; for (const t of [0, 3.4, -3.4, 5, -5]) if (cars.every((o) => o === c || Math.hypot(T.x[i] + T.nx[i] * t - o.x, T.z[i] + T.nz[i] * t - o.z) > 5)) { side = t; break; } const done = c.done; put(c, T, i, side); c.done = done; c.stuck = 0; c.wrong = 0; };
  R.order.sort((a, b) => b.done - a.done); me.soft = !auto; me.aid = aid && !auto; R.reset = reset; R.go = () => { R.state = "race"; };
  R.step = (dt) => {
    if (R.state === "grid") { for (const c of cars) { c.in.gas = 0; } return; } R.time += dt;
    for (const c of cars) { const bot = c !== me || R.auto || c.finish; if (bot) think(c, T, cars, dt, c === me ? 1 : 1 + clamp((me.done - c.done) * T.ds * 0.00022, -0.035, 0.03)); if (c.finish && R.time > c.finish + 0.1) { c.in.gas = Math.min(c.in.gas, c.fwd < 22 ? 0.4 : 0); if (c.fwd > 26) c.in.brake = 0.25; } const mine = c === me && !R.auto && !c.finish; if (mine && c.want) hands(c, T, dt); drive(c, T, dt, mine ? 0.85 : 1); }
    for (const c of cars) rails(c, T, hit); for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) bump(cars[i], cars[j], hit);
    for (const c of cars) { const lap = Math.floor(c.done / T.N); if (lap > c.lap && !c.finish) { const t = R.time - c.lapAt; c.lap = lap; c.times.push(t); c.lapAt = R.time; c.best = c.best ? Math.min(c.best, t) : t; R.onlap?.(c, t); if (lap >= laps) { c.finish = R.time; R.onfinish?.(c); } } if (c !== me || R.auto) { c.stuck = c.speed < 2.2 && !c.finish ? c.stuck + dt : 0; if (c.stuck > 2.6 || c.wrong > 2.2) reset(c); } }
    R.order = [...cars].sort((a, b) => (a.finish && b.finish ? a.finish - b.finish : b.finish ? 1 : a.finish ? -1 : b.done - a.done || b.along - a.along));
  };
  return R;
}

/* ---------- No race at all ---------- */
/** A city to drive around in. The other four are out for a drive as well, on the left and in no hurry. */
export function roam(T, { kinds, auto = false, hit = () => {} }) {
  const cars = kinds.map(makeCar), me = cars[0], R = { T, cars, me, laps: Infinity, time: 0, state: "race", order: cars, auto, free: true, met: new Set() };
  const home = (c, i) => { const L = T.loops[i - 1], at = L.I(Math.round(L.N * (0.18 + i * 0.17))); c.li = at; c.x = L.x[at] + L.nx[at] * 1.85; c.z = L.z[at] + L.nz[at] * 1.85; c.h = Math.atan2(L.tx[at], L.tz[at]); c.vx = c.vz = c.r = 0; c.y = T.height(c.x, c.z) + 0.05; c.stuck = 0; c.hurt = 0; };
  cars.forEach((c, i) => { c.id = i; c.idx = 0; c.tilt = 0; c.mind = { lane: 0, habit: 0, side: 1, skill: 1 }; if (i) home(c, i); else { const r = T.roads[1]; c.h = 0; kerbside(c, T, r.from + 26); c.h = Math.atan2(T.tx[c.idx], T.tz[c.idx]); const q = c.idx; c.x = T.x[q] + T.nx[q] * 2; c.z = T.z[q] + T.nz[q] * 2; c.y = T.height(c.x, c.z) + 0.05; } });
  /* Buses keep to a timetable rather than to physics: along their route, round the bends slowly, and a pause at every stop */
  const buses = [[4, 0.02], [4, 0.5], [2, 0.6], [0, 0.35], [5, 0.12], [5, 0.62], [2, 0.15, 1], [4, 0.27, 1], [0, 0.8, 1], [5, 0.4, 1], [1, 0.55, 1], [4, 0.77, 1]].map(([l, at, bike], id) => { const L = T.loops[l]; return { id, bike, L, s: L.len * at, v: 6, rest: 0, next: 240, held: 0, x: 0, z: 0, h: 0, y: 0, slope: 0, roll: 0, box: { x: 0, z: 0, w: bike ? 0.42 : 1.16, d: bike ? 1.05 : 5.36, c: 1, s: 0, what: "bus" } }; }), spot = (L, s, o = 1.85) => { const f = (((s / L.ds) % L.N) + L.N) % L.N, i = Math.floor(f) % L.N, j = (i + 1) % L.N, k = f - Math.floor(f); return [lerp(L.x[i] + L.nx[i] * o, L.x[j] + L.nx[j] * o, k), lerp(L.z[i] + L.nz[i] * o, L.z[j] + L.nz[j] * o, k)]; };
  const park = (b) => { const g = b.bike ? 0.8 : 3, o = b.bike ? 2.3 : 1.85, a = spot(b.L, b.s + g, o), e = spot(b.L, b.s - g, o), ya = T.height(a[0], a[1]), ye = T.height(e[0], e[1]); b.x = (a[0] + e[0]) / 2; b.z = (a[1] + e[1]) / 2; b.h = Math.atan2(a[0] - e[0], a[1] - e[1]); b.y = (ya + ye) / 2 + 0.05; b.slope = (ya - ye) / (g * 2); Object.assign(b.box, { x: b.x, z: b.z, c: Math.cos(b.h), s: -Math.sin(b.h) }); };
  const ride = (b, dt) => { const L = b.L, i = L.I(Math.round((b.s + 3 + b.v * 1.2) / L.ds)); let aim = b.bike ? Math.min(12.5, L.pace[i] * 0.8) : Math.min(10.5, L.pace[i] * 0.74), s = Math.sin(b.h), k = Math.cos(b.h), why = null; for (const o of cars.concat(buses)) { if (o === b) continue; const a = (o.x - b.x) * s + (o.z - b.z) * k, e = Math.abs((o.x - b.x) * k - (o.z - b.z) * s), meets = Math.cos(o.h - b.h) < -0.3; if (a > 2 && a < 10 + b.v * 1.5 + (o.box ? 5 : 0) && e < (meets ? 1.5 : 2.4)) { aim = 0; why = o; } } for (const g of T.gates) { const a = (g.x - b.x) * s + (g.z - b.z) * k; if (a > 0 && a < 12 && g.a < 0.9 && Math.hypot(g.x - b.x, g.z - b.z) < 13) aim = 0; }
    if (why && b.v < 0.4) b.held += dt; else if (!why) b.held = Math.max(0, b.held - dt); if (why && why !== me && b.held > 7) { aim = 3; if (b.held > 11) b.held = 0; } if (b.rest > 0) { b.rest -= dt; aim = 0; } else if (!b.bike && (b.next -= b.v * dt) < 0) { b.rest = 4.5; b.next = 260 + b.id * 30; } const was = b.v; b.v = Math.max(0, b.v + clamp(aim - b.v, -4.2 * dt, 1.3 * dt)); b.slow = was > b.v + 0.001 || b.v < 0.2; b.s = (b.s + b.v * dt) % L.len; b.roll += b.v * dt; b.px = b.x; b.pz = b.z; b.py = b.y; b.ph = b.h; park(b); };
  buses.forEach((b) => { park(b); b.px = b.x; b.pz = b.z; b.py = b.y; b.ph = b.h; }); T.movers = T.movers.filter((m) => m.what !== "bus").concat(buses.map((b) => { b.box.ride = b; return b.box; })); T.buses = R.buses = buses; for (const g of T.gates) { g.a = g.want = 0; T.swing(g); }
  if (auto) me.li = T.loops[0].find(me.x, me.z);
  me.soft = true; me.aid = false; R.go = () => {}; R.reset = (c) => { if (c !== me) return home(c, c.id); const i = T.find(c.x, c.z); let o = 0; for (const t of [0, 7, -7]) { const q = T.I(i + t); if (T.road[q] === T.road[i] && cars.every((e) => e === c || Math.hypot(T.x[q] - e.x, T.z[q] - e.z) > 5.5)) { o = t; break; } } kerbside(c, T, T.I(i + o)); c.stuck = c.far = 0; };
  /* Into the water: it holds the car back, then lifts it, the current takes it along, and after a moment you are put back on the road */
  const wade = (c, dt) => { const top = T.level(c.x, c.z), deep = top - T.height(c.x, c.z); if (deep <= 0.05) { c.deep = 0; c.wet = Math.max(0, (c.wet || 0) - dt); return; } if (!c.deep && c.speed > 2) R.onwater?.(c, c.speed); c.deep = deep; const hold = Math.exp(-dt * (0.7 + Math.min(deep, 1.2) * 2.6)); c.vx *= hold; c.vz *= hold; c.r *= hold; if (deep > 0.8) { c.wet = (c.wet || 0) + dt; const sunk = clamp(0.62 + c.wet * 0.16, 0, 1.1); c.y = Math.max(c.y, top - sunk + Math.sin(R.time * 2.4) * 0.05); c.slope *= 0.9; c.tilt *= 0.9; if (top < 10) { c.vx -= 1.5 * dt; c.vz -= 0.3 * dt; } if (c.wet > 2.6) { c.wet = c.deep = 0; R.onsplash?.(c); R.reset(c); } } };
  /* The tank lasts about fourteen kilometres. Stop at the pumps to fill it; they will straighten the car as well */
  R.fuel = 1; const fill = (c, dt) => { const [fx, fz] = T.J.fuel, at = Math.hypot(c.x - fx, c.z - fz) < 12; R.fuel = Math.max(0, R.fuel - (c.speed * dt) / 14000 - (c.in.gas * dt) / 5200); R.pump = at; if (at && c.speed < 1.2 && R.fuel < 0.995) { R.fuel = Math.min(1, R.fuel + dt * 0.2); if (!R.filling) R.onfuel?.("start"); R.filling = true; if (R.fuel >= 0.995) { R.filling = false; c.hurt = 0; R.onfuel?.("full"); } } else if (R.filling) { R.filling = false; R.onfuel?.("stop"); } if (R.fuel <= 0 && c.fwd > 8) c.in.gas = 0; };
  R.step = (dt) => {
    R.time += dt; buses.forEach((b) => ride(b, dt)); T.settle(dt, me);
    for (const g of T.gates) { let near = false; for (const o of cars) if (Math.hypot(o.x - g.x, o.z - g.z) < 13 + o.speed * 1.5) near = true; for (const o of buses) if (Math.hypot(o.x - g.x, o.z - g.z) < 24) near = true; const to = clamp(g.a + (near ? 1.5 : -0.7) * dt, 0, 1); if (to !== g.a) { g.a = to; T.swing(g); } }
    for (const c of cars) {
      const bot = c !== me; if (bot) {
        const L = T.loops[c.id - 1], far = Math.hypot(c.x - me.x, c.z - me.z) > 420; c.li = L.find(c.x, c.z, c.li); const p = L.place(c.x, c.z, c.li);
        if (far) { const v = L.pace[c.li]; c.away = (c.away || 0) + (v * dt) / L.ds; if (c.away >= 1) { c.away -= 1; c.li = L.I(c.li + 1); const a = L.I(c.li + 1); c.h = Math.atan2(L.tx[c.li], L.tz[c.li]); c.x = L.x[c.li] + L.nx[c.li] * 1.85; c.z = L.z[c.li] + L.nz[c.li] * 1.85; c.vx = L.tx[a] * v; c.vz = L.tz[a] * v; c.y = T.height(c.x, c.z) + 0.05; } c.fwd = c.speed = v; c.wheel += (v / 0.375) * dt; continue; }
        const was = c.idx; c.idx = c.li; c.off = p.off; think(c, L, [c], dt); c.idx = was; c.off = 0;
        // Give way to anything close in front
        const s = Math.sin(c.h), k = Math.cos(c.h); for (const o of cars.concat(buses.flatMap((b) => [4, 0, -4].map((q) => ({ x: b.x + Math.sin(b.h) * q, z: b.z + Math.cos(b.h) * q }))))) { if (o === c) continue; const a = (o.x - c.x) * s + (o.z - c.z) * k, e = (o.x - c.x) * k - (o.z - c.z) * s; if (a > 1 && a < 7 + c.fwd * 1.1 && Math.abs(e) < 2.3) { c.in.gas = 0; c.in.brake = Math.max(c.in.brake, a < 7 ? 1 : 0.45); } }
        c.stuck = c.speed < 1 ? c.stuck + dt : 0; if (c.stuck > 9 || Math.abs(p.off) > 14) { if (Math.hypot(c.x - me.x, c.z - me.z) > 60) home(c, c.id); else c.stuck = 0; }
      } else if (c.want) hands(c, T, dt);
      drive(c, T, dt, bot ? 1 : 0.85); if (!bot && c.grass > 0.75) { const top = c.far ? 11 : 17, v = Math.hypot(c.vx, c.vz); if (v > top) { const q = 1 - Math.min(0.5, (v - top) * 0.05) * dt * 4; c.vx *= q; c.vz *= q; } }
      walls(c, T, hit); if (c === me) { wade(c, dt); fill(c, dt); }
    }
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) bump(cars[i], cars[j], hit);
    for (const [name, x, z] of T.J.places) if (!R.met.has(name) && Math.hypot(me.x - x, me.z - z) < 34) { R.met.add(name); R.onplace?.(name, R.met.size, T.J.places.length); }
  };
  return R;
}
