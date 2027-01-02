/** A small flight model: gravity, air, thrust and propellant in the plane of the climb, round a spherical Earth. Metres, seconds, kilograms. */
export const RE = 6371e3, MU = 3.986e14, G0 = 9.80665;
export type Stage = { id: string; name: string; prop: number; dry: number; thrust: number; /** share of vacuum thrust left at sea level */ sl: number; isp: number; /** liquid engines can be throttled and shut down, solid motors cannot */ liquid: boolean; /** thrust falls from 1+k to 1-k over the burn */ k?: number; /** propellant kept back for landing */ keep?: number; /** seconds between separation and ignition */ gap?: number };
export type Rocket = { id: 'pslv' | 'falcon9'; name: string; height: number; width: number; site: string; water: string; pad: string; lat: number; lon: number; heading: string; /** ground speed gained from the Earth's spin in the launch direction */ spin: number; stages: Stage[]; boost?: { n: number; prop: number; dry: number; thrust: number; sl: number; isp: number; /** ignition times after lift-off */ at: number[]; name: string }; fairing: number; fairingAlt: number; payload: number; target: number; turn: [speed: number, angle: number][]; payloadName: string };
export const ROCKETS: Record<'pslv' | 'falcon9', Rocket> = {
  pslv: {
    id: 'pslv', name: 'PSLV-XL', height: 44.4, width: 2.8, site: 'Satish Dhawan Space Centre, Sriharikota', water: 'the Bay of Bengal', pad: 'Sriharikota, India', lat: 13.73, lon: 80.235, heading: 'South over the Bay of Bengal', spin: 0, payloadName: 'satellite',
    boost: { n: 6, prop: 12200, dry: 2010, thrust: 448e3, sl: 0.9, isp: 262, at: [0, 0, 0, 0, 25, 25], name: 'Strap-on motors' },
    stages: [
      { id: 'ps1', name: 'First stage, PS1', prop: 139000, dry: 30200, thrust: 3400e3, sl: 0.9, isp: 269, liquid: false, k: 0.24 },
      { id: 'ps2', name: 'Second stage, PS2', prop: 42000, dry: 5400, thrust: 804e3, sl: 0.8, isp: 293, liquid: true, gap: 0.6 },
      { id: 'ps3', name: 'Third stage, PS3', prop: 7600, dry: 1100, thrust: 196e3, sl: 0.5, isp: 295, liquid: false, k: 0.16, gap: 1.5 },
      { id: 'ps4', name: 'Fourth stage, PS4', prop: 2500, dry: 920, thrust: 14.6e3, sl: 0.3, isp: 308, liquid: true, gap: 12 },
    ], fairing: 1150, fairingAlt: 115e3, payload: 1050, target: 505e3, turn: [[0, 0], [60, 0], [120, 6], [300, 20], [600, 34], [1000, 45], [1600, 55], [2400, 62]],
  },
  falcon9: {
    id: 'falcon9', name: 'Falcon 9', height: 70, width: 3.7, site: 'Launch Complex 39A, Kennedy Space Center', water: 'the Atlantic Ocean', pad: 'Florida, United States', lat: 28.61, lon: -80.6, heading: 'East over the Atlantic', spin: 408, payloadName: 'satellite',
    stages: [
      { id: 's1', name: 'First stage', prop: 411000, dry: 25600, thrust: 8227e3, sl: 0.924, isp: 311, liquid: true, keep: 32000 },
      { id: 's2', name: 'Second stage', prop: 107500, dry: 4000, thrust: 981e3, sl: 0.2, isp: 348, liquid: true, gap: 7 },
    ], fairing: 1900, fairingAlt: 112e3, payload: 13000, target: 400e3, turn: [[0, 0], [55, 0], [120, 7], [300, 22], [600, 38], [1000, 50], [1600, 60], [2400, 67]],
  },
};
export type Phase = 'pad' | 'climb' | 'orbit' | 'falling' | 'splash' | 'land';
export type Ev = { t: number; id: string; text: string };
export type Sim = {
  r: Rocket; t: number; phase: Phase; x: number; y: number; vx: number; vy: number; /** nose direction, radians from inertial up */ att: number; /** commanded angle from the local vertical, degrees */ cmd: number;
  stage: number; prop: number[]; boostProp: number[]; boostOn: boolean; fairing: boolean; released: boolean; /** where the lever is set */ throttle: number; /** what the engine really gives now: it follows the lever, never jumps */ power: number; burning: boolean; ignite: number; auto: boolean; spent: boolean; tumble: number; aborted: boolean; broke: boolean; cut: boolean; push: number; /** abort asked for too close to the pad: carried out once the vehicle is clear of it */ pend: boolean;
  ev: Ev[]; maxAlt: number; maxG: number; maxQ: number; g: number; q: number; thrust: number; impact: number;
};
const rho = (h: number) => (h > 130e3 ? 0 : 1.225 * Math.exp(-h / 7400));
export const SHORE = 420, /** seconds of flight before the engines may be cut, so a failed vehicle never falls back on its pad */ CLEAR = 7;
export function start(r: Rocket): Sim { return { r, t: 0, phase: 'pad', x: 0, y: RE, vx: r.spin, vy: 0, att: 0, cmd: 0, stage: 0, prop: r.stages.map((s) => s.prop), boostProp: r.boost ? Array(r.boost.n).fill(r.boost.prop) : [], boostOn: !!r.boost, fairing: true, released: false, throttle: 1, power: 0, burning: false, ignite: -1, auto: true, spent: false, tumble: 0, aborted: false, broke: false, cut: false, push: 0, pend: false, ev: [], maxAlt: 0, maxG: 1, maxQ: 0, g: 1, q: 0, thrust: 0, impact: 0 }; }
const say = (s: Sim, id: string, text: string) => s.ev.push({ t: s.t, id, text });
export const mass = (s: Sim) => { const r = s.r; let m = s.released ? 0 : r.payload; if (s.fairing) m += r.fairing; for (let i = s.stage; i < r.stages.length; i++) m += r.stages[i].dry + s.prop[i]; if (s.boostOn && r.boost) m += r.boost.n * r.boost.dry + s.boostProp.reduce((a, b) => a + b, 0); return m; };
/** Numbers for the screen, measured against the turning Earth. */
export function view(s: Sim) {
  const R = Math.hypot(s.x, s.y), up = Math.atan2(s.x, s.y), ux = s.x / R, uy = s.y / R, vr = s.vx * ux + s.vy * uy, vt = s.vx * uy - s.vy * ux, w = s.r.spin / RE, gt = vt - w * R, E = (s.vx ** 2 + s.vy ** 2) / 2 - MU / R, h = R * vt, a = -MU / (2 * E), e = Math.sqrt(Math.max(0, 1 + (2 * E * h * h) / (MU * MU)));
  return { alt: R - RE, up, vr, vt, gt, speed: Math.hypot(vr, gt), down: (up - w * s.t) * RE, pitch: ((s.att - up) * 180) / Math.PI, peri: a * (1 - e) - RE, apo: a * (1 + e) - RE, a, e, R };
}
export function ignite(s: Sim) { if (s.phase !== 'pad') return; s.phase = 'climb'; s.burning = true; s.power = s.r.stages[0].liquid ? 1 : 0.75; s.ignite = s.t; say(s, 'lift', 'Lift-off'); }
/** Drops the spent stage and arms the next one. */
export function separate(s: Sim) { if (s.phase !== 'climb' || s.stage >= s.r.stages.length - 1 || (!s.spent && !s.r.stages[s.stage].liquid)) return false; if (s.boostOn) return false; say(s, 'sep', `${s.r.stages[s.stage].name.split(',')[0]} separates`); s.stage++; s.burning = false; s.power = 0; s.spent = false; s.cut = false; s.ignite = s.t + (s.r.stages[s.stage].gap ?? 1); return true; }
export function dropFairing(s: Sim) { if (!s.fairing || view(s).alt < 80e3) return false; s.fairing = false; say(s, 'fairing', s.r.id === 'pslv' ? 'Heat shield opens' : 'Fairing opens'); return true; }
export function cutoff(s: Sim) { if (!s.r.stages[s.stage].liquid || !s.burning) return false; s.burning = false; s.cut = true; say(s, 'cut', 'Engine shut down'); return true; }
export function relight(s: Sim) { if (!s.cut || s.prop[s.stage] <= 0) return false; s.cut = false; s.burning = true; say(s, 'relight', 'Engine restarts'); return true; }
export function abort(s: Sim, broke = false) { if (s.phase !== 'climb') return; if (!broke && s.t < CLEAR) { if (!s.pend) { s.pend = true; say(s, 'pend', 'Abort accepted. Clearing the pad first'); } return; } s.pend = false; s.aborted = !broke; s.broke = broke; s.phase = 'falling'; s.burning = false; s.power = 0; s.boostOn = s.boostOn && !broke; s.push = 3; s.auto = false; say(s, broke ? 'lost' : 'abort', broke ? 'Vehicle lost' : 'Abort. Engines shut down'); }
export function release(s: Sim) { if (s.phase !== 'orbit' || s.released) return false; s.released = true; say(s, 'release', 'Satellite released'); return true; }
const lerp = (tab: [number, number][], v: number) => { for (let i = 1; i < tab.length; i++) if (v < tab[i][0]) { const [a, b] = tab[i - 1], [c, d] = tab[i]; return b + ((d - b) * (v - a)) / (c - a); } return tab[tab.length - 1][1]; };
/** Seconds of burn and speed still available from the stages on board. */
function left(s: Sim, need: number) { let m = mass(s), T = 0, dv = 0; if (s.ignite > s.t) T += s.ignite - s.t; for (let i = s.stage; i < s.r.stages.length; i++) { const st = s.r.stages[i], p = Math.max(0, s.prop[i] - (st.keep ?? 0)), ve = st.isp * G0, d = ve * Math.log(m / (m - p)), b = (p * ve) / st.thrust; if (dv + d >= need) { T += b * ((1 - Math.exp(-(need - dv) / ve)) / (1 - Math.exp(-d / ve))); return { T, dv: dv + d, ok: true }; } dv += d; T += b + (s.r.stages[i + 1]?.gap ?? 0); m -= s.prop[i] + st.dry; } return { T, dv, ok: false }; }
export function guide(s: Sim) {
  const v = view(s), st = s.r.stages[s.stage], m = mass(s), vc = Math.sqrt(MU / (RE + s.r.target));
  if (s.stage === 0) return lerp(s.r.turn, v.speed);
  const last = s.r.stages.length - 1, weak = s.r.stages[last].thrust < 50e3, T = Math.max(weak && s.stage === last ? 90 : 6, left(s, Math.max(0, vc - v.vt) + 60).T - (weak && s.stage < last ? (s.prop[last] * s.r.stages[last].isp * G0) / s.r.stages[last].thrust * 0.62 : 0)), dh = s.r.target - v.alt, ar = (6 * dh) / (T * T) - (4 * v.vr) / T + MU / (v.R * v.R) - (v.vt * v.vt) / v.R, a = (st.thrust * (s.burning ? s.throttle : 1)) / m, q = Math.max(-0.6, Math.min(0.94, ar / a)); return (Math.acos(q) * 180) / Math.PI;
}
export function step(s: Sim, dt: number) {
  if (s.phase === 'pad' || s.phase === 'splash' || s.phase === 'land') return; const r = s.r, st = r.stages[s.stage], v = view(s), ux = Math.sin(v.up), uy = Math.cos(v.up), m = mass(s), air = rho(v.alt), R2 = v.R * v.R;
  let ax = (-MU / R2) * ux, ay = (-MU / R2) * uy, F = 0;
  if (s.phase === 'climb' && s.pend && s.t >= CLEAR) { abort(s); return; }
  if (s.phase === 'climb') {
    if (!s.burning && !s.cut && !s.spent && s.ignite >= 0 && s.t >= s.ignite && s.stage > 0) { s.burning = true; say(s, 'ignite', `${st.name.split(',')[0]} ignites`); }
    if (s.auto) s.cmd = guide(s);
    // The engine takes a moment to build up, to answer the lever and to die away.
    const f = 1 - s.prop[s.stage] / st.prop, full = st.thrust * (st.k ? 1 + st.k * (1 - 2 * f) : 1), goal = !s.burning ? 0 : st.liquid ? Math.min(s.throttle, s.auto ? Math.max(0.4, (4.4 * G0 * m) / full) : 1) : 1, /** near the ground the computer will not let the rocket sink back onto its pad */ floor = s.burning && st.liquid && s.stage === 0 && v.alt < 400 ? Math.min(1, (1.18 * m * G0) / (full * st.sl)) : 0, rate = !s.burning ? 2.4 : !st.liquid ? 4 : s.power < 0.4 ? 0.9 : 0.5; s.power += Math.max(-rate * dt, Math.min(rate * dt, Math.max(goal, floor) - s.power));
    if (s.power > 0.001 && s.prop[s.stage] > 0) { const T = full * s.power; F += T * (1 - (1 - st.sl) * Math.min(1, air / 1.225)); s.prop[s.stage] -= (T / (st.isp * G0)) * dt; if (s.burning && s.prop[s.stage] <= (s.auto ? st.keep ?? 0 : 0)) { s.prop[s.stage] = Math.max(0, s.prop[s.stage]); s.burning = false; s.spent = true; say(s, 'burnout', `${st.name.split(',')[0]} burn ends`); } }
    if (s.boostOn && r.boost) { const b = r.boost; let any = false; for (let i = 0; i < b.n; i++) { if (s.boostProp[i] <= 0) continue; any = true; if (s.t - 0 < b.at[i]) continue; const T = b.thrust * (1 + 0.2 * (2 * (s.boostProp[i] / b.prop) - 1)); F += T * (1 - (1 - b.sl) * Math.min(1, air / 1.225)); s.boostProp[i] = Math.max(0, s.boostProp[i] - (T / (b.isp * G0)) * dt); } if (!any) { s.boostOn = false; say(s, 'boost', `${b.name} separate`); } }
    if (s.auto) { if (s.fairing && v.alt > r.fairingAlt) dropFairing(s); if (s.spent && s.stage < r.stages.length - 1 && !s.boostOn) separate(s); }
    const want = v.up + (s.cmd * Math.PI) / 180, max = (s.stage ? 3.2 : 2.4) * (Math.PI / 180) * dt; s.att += Math.max(-max, Math.min(max, want - s.att)); ax += (F / m) * Math.sin(s.att); ay += (F / m) * Math.cos(s.att);
  } else if (s.phase === 'falling') {
    // A flight stopped near the coast is carried out to sea first.
    if (s.push > 0) { s.push -= dt; const need = SHORE + 500 - v.down, fall = Math.max(6, (v.vr + Math.sqrt(Math.max(0, v.vr * v.vr + 19.6 * Math.max(0, v.alt)))) / 9.8), a = Math.max(0, Math.min(40, (need / fall - v.gt) / 3)); ax += a * uy; ay -= a * ux; }
    s.tumble = Math.min(0.55, s.tumble + dt * 0.09); s.att += s.tumble * dt * (v.alt > 400 ? 1 : 0.25);
  }
  s.thrust = F; const w = r.spin / RE, rvx = s.vx - w * s.y, rvy = s.vy + w * s.x, sp = Math.hypot(rvx, rvy), A = Math.PI * (r.width / 2) ** 2 * (s.phase === 'falling' ? /* broadside to the air */ 2.6 * (r.height / r.width) : 1.25), D = 0.5 * air * sp * sp * A * (sp > 250 && sp < 500 ? 0.55 : 0.35); s.q = 0.5 * air * sp * sp;
  if (sp > 1 && s.phase !== 'orbit') { const d = Math.min(D / m, sp / dt / 2); ax -= (d * rvx) / sp; ay -= (d * rvy) / sp; }
  s.g = Math.hypot(ax + (MU / R2) * ux, ay + (MU / R2) * uy) / G0; s.maxG = Math.max(s.maxG, s.g); s.maxQ = Math.max(s.maxQ, s.q);
  s.vx += ax * dt; s.vy += ay * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; const n = view(s); s.maxAlt = Math.max(s.maxAlt, n.alt);
  if (s.phase === 'climb') {
    if (!s.auto && s.q > 14e3 && sp > 120) { const aoa = Math.abs(((s.att - Math.atan2(rvx, rvy)) * 180) / Math.PI); if (aoa > 17) { say(s, 'aoa', 'Turned too sharply in thick air'); abort(s, true); return; } }
    if (n.alt > 150e3 && n.peri > 0.0 && ((s.auto && n.vt >= Math.sqrt(MU / n.R)) || (!s.burning && n.peri > 150e3) || (!s.auto && n.peri > 160e3 && n.vt >= Math.sqrt(MU / n.R)))) { s.burning = false; s.power = 0; s.phase = 'orbit'; say(s, 'orbit', 'In orbit'); return; }
    if (s.spent && s.stage === r.stages.length - 1 && !s.burning) { s.phase = 'falling'; say(s, 'short', 'Out of propellant below orbital speed'); return; }
  }
  if (n.alt <= 0 && (s.phase === 'falling' || s.t > 4)) { const sea = n.down > SHORE; s.impact = n.speed; s.phase = sea ? 'splash' : 'land'; const k = RE / n.R; s.x *= k; s.y *= k; s.vx = (r.spin / RE) * s.y; s.vy = (-r.spin / RE) * s.x; s.power = 0; s.burning = false; say(s, 'down', sea ? 'Splashdown' : 'Ground impact'); }
}
