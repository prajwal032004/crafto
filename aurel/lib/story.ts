import { rig } from './store';

type Rig = typeof rig;
/** A camera position at a point in a section. `at` is in screens scrolled since the section's top reached the top of the window. */
export interface Key extends Partial<Omit<Rig, 'active' | 'shot'>> { at: number; cut?: boolean | 'match' }
export interface Scene { id: string; screens: number; keys: Key[] }

const noon = { sunElev: 42, sunAz: 128, cloud: 0.3, haze: 0.18, wind: 5.5, windDir: 10, tropic: 0.45, rain: 0 };
const ship = (p: number[], t: number[], fov: number) => ({ px: p[0], py: p[1], pz: p[2], tx: t[0], ty: t[1], tz: t[2], fov });

/** Every value carries on from the key before it. A cut dissolves to a new shot. A match cut keeps the camera gliding on the yacht while everything around her changes. */
export const SCENES: Scene[] = [
  { id: 'top', screens: 1, keys: [{ at: 0, ...ship([-46, 6, -62], [-3, 2.2, -8], 36), aboard: 0, sunElev: 7, sunAz: 205, cloud: 0.4, haze: 0.38, wind: 4.4, windDir: 20, rain: 0, tropic: 0.3, knots: 9, turn: 0, xray: 0, cabin: 1, doors: 0, ev: 0, anchor: 0 }] },
  { id: 'yacht', screens: 4, keys: [
    { at: 0.15, ...ship([-25, 2.4, -52], [0, 5, -14], 40), ...noon, sunElev: 24, knots: 11 },
    { at: 1.3, ...ship([-92, 8, -4], [-4, 5, 4], 36), ...noon },
    { at: 2.35, ...ship([36, 13, 76], [-3, 4, 12], 38), knots: 15 },
    { at: 3.35, ...ship([34, 92, 62], [-8, 0, 6], 40), knots: 15 },
  ] },
  // one unbroken flight: down from the air, over the stern and in through the lounge doors
  { id: 'interior', screens: 7.4, keys: [
    { at: -0.28, ...ship([15, 38, 84], [-1, 3, 22], 44), knots: 11 },
    { at: 0.14, ...ship([3, 11.5, 62], [0, 4.6, 24], 50), doors: 1, sunElev: 38, knots: 8 },
    { at: 0.5, ...ship([0, 5.25, 35.5], [0, 4.7, 23], 57), aboard: 1, knots: 7, sunElev: 36 },
    { at: 0.85, ...ship([0, 5.15, 25.5], [0, 4.7, 14], 60) },
    { at: 1.5, ...ship([0, 5.15, 19], [-0.6, 4.7, 8], 62) },
    { at: 2.3, ...ship([-1.8, 5.35, 9.4], [2.6, 4.75, 2.4], 60) },
    { at: 2.9, ...ship([0, 5.6, 4], [0, 6.6, -3], 62) },
    { at: 3.4, ...ship([0, 7.3, -0.5], [0.6, 7.9, -7], 62) },
    { at: 4.0, ...ship([3.1, 8.2, -2.9], [-0.9, 7.2, -7.2], 60) },
    { at: 4.5, ...ship([3.1, 8.15, -6.4], [0.4, 7.8, -11], 62) },
    { at: 4.9, ...ship([0, 8.15, -8.3], [0, 7.8, -15], 64) },
    { at: 5.35, ...ship([0.9, 8.2, -11.4], [-0.1, 7.6, -17.5], 62) },
    { at: 5.72, cut: true, ...ship([2.9, 10.6, -3.5], [-0.5, 9.8, 2.2], 60) },
    { at: 6.9, ...ship([2.2, 10.65, -2.4], [-0.9, 9.9, 2.6], 60) },
  ] },
  { id: 'engineering', screens: 4, keys: [
    { at: -0.5, cut: true, ...ship([-68, 10, 4], [-4, 2, 3], 36), ...noon, aboard: 0, doors: 0, xray: 1, knots: 10 },
    { at: 0.7, ...ship([-60, 8, 10], [-4, 2, 6], 36) },
    { at: 1.6, ...ship([-27, 6, 34], [-3, 0.6, 24], 40) },
    { at: 2.4, ...ship([-31, 7, 2], [-3, 0.4, 2], 42) },
    { at: 3.05, ...ship([-37, 8, -40], [-3, 0.5, -14], 40) },
  ] },
  // she turns solid where she stands
  { id: 'finishes', screens: 1.6, keys: [
    { at: -0.5, cut: 'match', ...ship([-57, 23, -57], [9, -4, 10], 36), ...noon, xray: 0, sunElev: 34, sunAz: 205, knots: 5 },
    { at: 0.15, ...ship([-58, 25, -56], [10, -5, 11], 36) },
  ] },
  // the yacht stays put in the frame while the islands change around her
  { id: 'destinations', screens: 5.2, keys: [
    { at: -0.5, cut: 'match', ...ship([-66, 21, -36], [7, -1, 8], 36), anchor: 1, knots: 0, sunElev: 50, sunAz: 140, cloud: 0.26, haze: 0.12, wind: 3.4, tropic: 1 },
    { at: 0.35, ...ship([-70, 15, 14], [0, 5, 5], 36) },
    { at: 1.0, cut: 'match', ...ship([-75, 11, 20], [0, 7.5, 4], 38), anchor: 2, sunElev: 9, sunAz: 150, cloud: 0.38, haze: 0.35, wind: 4, tropic: 0.35 },
    { at: 1.6, ...ship([-78, 9, 11], [0, 9, 3], 40) },
    { at: 2.15, cut: 'match', ...ship([-73, 8.5, -6], [0, 8.5, 1], 40), anchor: 3, sunElev: 30, sunAz: 120, cloud: 0.8, haze: 0.4, wind: 11, tropic: 0.05 },
    { at: 2.7, ...ship([-66, 8, -20], [0, 8, 0], 40) },
    { at: 3.25, cut: 'match', ...ship([-68, 9.5, -14], [0, 8, 1], 39), anchor: 4, sunElev: -1, sunAz: 330, cloud: 0.4, haze: 0.38, wind: 3, tropic: 0.25 },
    { at: 4.7, ...ship([-74, 12, 10], [0, 8, 2], 38) },
  ] },
  { id: 'helm', screens: 1.6, keys: [
    { at: -0.5, cut: true, ...ship([0, 8.35, -13.6], [0, 7.8, -18], 63), ...noon, anchor: 0, aboard: 1, knots: 12, doors: 0 },
    { at: 1.6, ...ship([0, 8.17, -15.3], [0, 7.8, -18], 66) },
  ] },
];

/** Other ways to look at the yacht while choosing finishes. */
export const FINISH_VIEWS = {
  outside: null,
  inside: { ...ship([2.3, 5.25, 21], [-1.6, 4.5, 10], 60), aboard: 1, doors: 0 },
} as const;
export const LIGHT = {
  midday: { sunElev: 34, sunAz: 205, cloud: 0.3, haze: 0.18 },
  evening: { sunElev: 8, sunAz: 215, cloud: 0.38, haze: 0.36 },
  dusk: { sunElev: -1.2, sunAz: 330, cloud: 0.4, haze: 0.38 },
} as const;

type Num = Exclude<keyof Rig, 'active' | 'shot'>;
const CH = Object.keys(rig).filter((k) => k !== 'active' && k !== 'shot') as Num[];
/** Values that switch rather than glide. */
const STEP = new Set<Num>(['anchor', 'doors', 'xray']), EYE: Num[] = ['px', 'py', 'pz', 'tx', 'ty', 'tz', 'fov'];

interface Run { t: number[]; v: Record<Num, number[]>; m: Record<Num, number[]> }
export interface Track { runs: Run[]; keys: number[] }

/** Joins the scenes into smooth runs. Slopes are limited so the camera never swings past a key. */
export function buildTrack(tops: number[]): Track {
  const runs: Run[] = [], keys: number[] = [], joined: number[] = []; let last = { ...rig } as Record<Num, number>, run: Run | null = null;
  const open = () => { const r = { t: [], v: {}, m: {} } as unknown as Run; for (const c of CH) { r.v[c] = []; r.m[c] = []; } runs.push(r); return r; };
  const put = (r: Run, t: number, v: Record<Num, number>) => { r.t.push(t); for (const c of CH) r.v[c].push(v[c]); };
  SCENES.forEach((s, i) => { for (const k of s.keys) {
    const t = tops[i] + k.at, was = last; last = { ...last }; for (const c of CH) if (k[c] !== undefined) last[c] = k[c]!;
    if (!run || k.cut) { if (run && k.cut === 'match') { const end = { ...was }; for (const c of EYE) end[c] = last[c]; put(run, t, end); joined.push(runs.length); } run = open(); }
    put(run, t, last); keys.push(t);
  } });
  for (const r of runs) for (const c of CH) {
    const n = r.t.length, v = r.v[c], d: number[] = []; for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / Math.max(1e-4, r.t[i + 1] - r.t[i]));
    for (let i = 0; i < n; i++) { const a = d[i - 1], b = d[i]; r.m[c].push(a === undefined || b === undefined || a * b <= 0 ? 0 : (2 * a * b) / (a + b)); }
  }
  // across a match cut the camera keeps its speed
  for (const n of joined) { const a = runs[n - 1], b = runs[n], i = a.t.length - 1; for (const c of EYE) { const d0 = (a.v[c][i] - a.v[c][i - 1]) / (a.t[i] - a.t[i - 1]), d1 = b.t.length > 1 ? (b.v[c][1] - b.v[c][0]) / (b.t[1] - b.t[0]) : 0, m = d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); a.m[c][i] = m; b.m[c][0] = m; } }
  return { runs, keys };
}

/** Writes the camera for scroll position t into `out` and returns which shot it belongs to. */
export function sample(tr: Track, t: number, out: Rig): number {
  let at = 0; tr.runs.forEach((q, i) => { if (q.t[0] <= t) at = i; }); const r = tr.runs[at], n = r.t.length; let i = 0; while (i < n - 2 && r.t[i + 1] <= t) i++;
  const t0 = r.t[i], h = n > 1 ? r.t[i + 1] - t0 : 1, u = n > 1 ? Math.min(1, Math.max(0, (t - t0) / h)) : 0, u2 = u * u, u3 = u2 * u;
  for (const c of CH) { const v = r.v[c], m = r.m[c]; if (n < 2) out[c] = v[0]; else if (STEP.has(c)) out[c] = u >= 1 ? v[i + 1] : v[i]; else out[c] = (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[i + 1]; }
  return at;
}
