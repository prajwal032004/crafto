import * as THREE from 'three';
import { armchair, cabinet, coffeeTable, cushion, diningChair, floorLamp, Kit, lamp, sofa, stitch, sunbed, vase } from './kit';
import type { Materials } from './materials';

type P2 = [number, number];
const flat = (outline: P2[], holes: P2[][], y: number) => { const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z))); for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z)))); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0); };
const rect = (x0: number, x1: number, z0: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Inside line of the forward windows, starboard side, measured from the model. */
const BOWED: P2[] = [[4.46, -12], [4.41, -13], [4.33, -14], [4.24, -15], [4.1, -16], [3.8, -17], [3.22, -18], [2.9, -18.3], [1.95, -18.72], [0.95, -18.86], [0, -18.98]];
export const DECK = { main: 3.44, podium: 3.82, upper: 6.54, suite: 9.2 };
const WELLS = [rect(1.0, 2.28, 3.1, 7.75), rect(-2.28, -1.0, 3.1, 7.75)];

function wallRun(k: Kit, pts: P2[], y0: number, y1: number, mat: 'wall' | 'walnut', cap = false) {
  for (const s of [1, -1]) for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), a = Math.atan2((bx - ax) * s, bz - az);
    k.box(mat, [(s * (ax + bx)) / 2, (y0 + y1) / 2, (az + bz) / 2], [0.03, y1 - y0, L + 0.01], { ry: a, r: 0 });
    if (cap) k.box('walnut', [(s * (ax + bx)) / 2 - s * 0.05, y1 + 0.012, (az + bz) / 2], [0.16, 0.024, L + 0.03], { ry: a, r: 0.004, grain: 'z' });
  }
}
function downlights(k: Kit, y: number, x0: number, x1: number, z0: number, z1: number, holes: P2[][] = []) {
  // on the same 1.7 m grid the lighting uses
  for (let i = Math.ceil(x0 / 1.7); i * 1.7 <= x1; i++) for (let j = Math.ceil(z0 / 1.7); j * 1.7 <= z1; j++) {
    const x = i * 1.7, z = j * 1.7; if (holes.some((h) => x > h[0][0] - 0.1 && x < h[1][0] + 0.1 && z > h[0][1] - 0.1 && z < h[2][1] + 0.1)) continue;
    k.add('chrome', new THREE.RingGeometry(0.036, 0.055, 24).rotateX(Math.PI / 2), [x, y - 0.006, z]); k.add('lamp', new THREE.CircleGeometry(0.036, 20).rotateX(Math.PI / 2), [x, y - 0.003, z]);
  }
}
/** A light cove: a dropped rim with a warm line behind it. */
function cove(k: Kit, y: number, pts: P2[]) { for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az), c: [number, number, number] = [(ax + bx) / 2, y, (az + bz) / 2]; k.box('ceiling', [c[0], y - 0.05, c[2]], [0.09, 0.07, L + 0.09], { ry: a, r: 0.003 }); k.box('lamp', [c[0], y - 0.012, c[2]], [0.03, 0.008, L], { ry: a, r: 0 }); } }

export interface ScreenSpec { mesh: THREE.Mesh; slot: number }

export function buildInterior(mats: Materials) {
  const k = new Kit(0);

  /* ---- Main deck: lounge and bar ---- */
  const F = DECK.main, well: P2[] = rect(-1.0, 1.0, -2.1, 1.35);
  k.add('ceiling', flat(rect(-4.3, 4.3, -2.05, 23.25), [well], 6.12));
  downlights(k, 6.12, -4, 4, -1.6, 22.8, [well]);
  cove(k, 6.12, rect(-3.3, 3.3, 8.2, 21.8));
  for (const s of [1, -1]) {
    k.box('walnut', [s * 4.3, 4.97, 6.9], [0.03, 2.34, 12.1], { r: 0 }); for (let z = 1; z < 13; z += 1.2) k.box('bronze', [s * 4.28, 4.97, z], [0.012, 2.3, 0.012], { r: 0 });
    k.box('bronze', [s * 4.275, 3.9 + 0.02, 6.9], [0.014, 0.05, 12.1], { r: 0 });
  }
  k.box('walnut', [-2.66, 4.97, -2.0], [3.3, 2.3, 0.03], { r: 0 }); k.box('walnut', [2.66, 4.97, -2.0], [3.3, 2.3, 0.03], { r: 0 });
  k.box('carpetDark', [0, F + 0.008, 16.6], [7.0, 0.014, 6.6], { r: 0.004 });
  const lounge = { body: 'boucle', seat: 'boucle', pillow: 'navy' } as const;
  sofa(k, [-3.35, F, 16.6], Math.PI / 2, 4.3, lounge); sofa(k, [3.35, F, 16.6], -Math.PI / 2, 4.3, { ...lounge, pillow: 'saddle' });
  coffeeTable(k, [-1.95, F, 17.3], [0.85, 1.5], 'darkstone'); coffeeTable(k, [1.95, F, 15.9], [0.85, 1.5], 'darkstone'); coffeeTable(k, [-1.95, F, 15.6], [0.6, 0.9], 'marble', 0.42); coffeeTable(k, [1.95, F, 17.6], [0.6, 0.9], 'marble', 0.42);
  armchair(k, [-2.5, F, 20.9], Math.PI * 0.86, { body: 'saddle', seat: 'saddle' }); armchair(k, [2.5, F, 20.9], -Math.PI * 0.86, { body: 'saddle', seat: 'saddle' }); armchair(k, [-2.7, F, 12.1], 0.3, { body: 'saddle', seat: 'saddle' }); armchair(k, [2.7, F, 12.1], -0.3, { body: 'saddle', seat: 'saddle' });
  cabinet(k, [-4.02, F, 10.4], Math.PI / 2, 2.6); cabinet(k, [4.02, F, 10.4], -Math.PI / 2, 2.6);
  lamp(k, [-4.02, F + 0.83, 9.5]); lamp(k, [4.02, F + 0.83, 9.5]); vase(k, [-4.0, F + 0.83, 10.9]); vase(k, [1.95, F + 0.42, 17.6], 0.7); floorLamp(k, [-3.7, F, 19.5]); floorLamp(k, [3.7, F, 13.6]);
  art(k, [-4.27, 5.2, 8.0], Math.PI / 2, 1.5, 1.0); art(k, [4.27, 5.2, 8.0], -Math.PI / 2, 1.5, 1.0);
  // bar on the stone plinth
  const B = DECK.podium;
  k.at([2.55, B, 3.4], -Math.PI / 2, () => { k.box('walnut', [0, 0.5, 0], [3.2, 1.0, 0.42], { r: 0.006 }); for (let i = 0; i < 27; i++) k.cyl('walnut', [-1.56 + i * 0.12, 0.5, 0.215], 0.022, 0.022, 0.96, { seg: 10 }); k.box('darkstone', [0, 1.05, 0.05], [3.4, 0.05, 0.66], { r: 0.008 }); k.tube('brass', [[-1.5, 0.18, 0.34], [1.5, 0.18, 0.34]], 0.018, 4); for (const x of [-1.5, 0, 1.5]) k.box('brass', [x, 0.16, 0.28], [0.02, 0.03, 0.12]); k.solid([0, 0.55, 0], [3.4, 1.1, 0.66]); });
  for (let i = 0; i < 4; i++) k.at([1.72, B, 2.15 + i * 0.84], Math.PI / 2, () => { k.cyl('brass', [0, 0.012, 0], 0.2, 0.2, 0.024, { seg: 30 }); k.cyl('brass', [0, 0.36, 0], 0.02, 0.02, 0.7); k.add('brass', new THREE.TorusGeometry(0.15, 0.009, 8, 26).rotateX(Math.PI / 2), [0, 0.26, 0]); cushion(k, 'saddle', [0, 0.74, 0], [0.4, 0.09, 0.4], { pipe: 'espresso' }); k.solid([0, 0.4, 0], [0.38, 0.8, 0.38]); });
  k.box('walnut', [4.2, B + 1.1, 3.4], [0.2, 2.1, 3.4], { r: 0.004 }); for (let s = 0; s < 3; s++) { const y = B + 0.95 + s * 0.38; k.box('bronze', [4.02, y, 3.4], [0.22, 0.014, 3.1], { r: 0 }); k.box('lamp', [4.09, y - 0.014, 3.4], [0.01, 0.006, 3.0], { r: 0 }); for (let b = 0; b < 15; b++) bottle(k, [4.02, y + 0.007, 2.0 + b * 0.2], b + s * 4); }
  // listening corner
  armchair(k, [-2.5, B, 4.9], Math.PI * 0.72, { body: 'espresso', seat: 'espresso' }); armchair(k, [-2.5, B, 2.5], Math.PI * 0.32, { body: 'espresso', seat: 'espresso' }); k.at([-2.9, B, 3.7], 0, () => { k.cyl('darkstone', [0, 0.47, 0], 0.27, 0.27, 0.03, { seg: 36 }); k.cyl('bronze', [0, 0.23, 0], 0.03, 0.03, 0.46); k.cyl('bronze', [0, 0.01, 0], 0.17, 0.17, 0.02, { seg: 30 }); k.solid([0, 0.25, 0], [0.5, 0.5, 0.5]); }); books(k, [-4.13, B, 3.7], Math.PI / 2, 3.2);

  /* ---- Upper deck: lobby, dining, bridge ---- */
  const U = DECK.upper, bulk = -8.66;
  const well2: P2[] = rect(-1.06, 1.06, -2.35, 1.35);
  const outline: P2[] = [[-4.64, 8.05], [4.64, 8.05], [4.64, bulk], [3.72, bulk], [3.72, -10.3], [4.9, -10.3], [4.9, -11.3], ...BOWED, ...[...BOWED].reverse().slice(1).map(([x, z]) => [-x, z] as P2), [-4.9, -11.3], [-4.9, -10.3], [-3.72, -10.3], [-3.72, bulk], [-4.64, bulk]];
  k.add('ceiling', flat(outline, WELLS, 8.915)); downlights(k, 8.915, -4.3, 4.3, -8.4, 7.6, WELLS); downlights(k, 8.915, -3.5, 3.5, -17.2, -9);
  cove(k, 8.915, rect(-3.3, 3.3, -8.0, -3.4));
  const side: P2[] = [[4.64, 8.05], [4.64, bulk]];
  wallRun(k, side, U, 7.55, 'walnut', true); wallRun(k, side, 8.66, 8.91, 'wall'); wallRun(k, [[4.64, 1.55], [4.64, -3.4]], 7.55, 8.66, 'wall'); wallRun(k, [[4.64, 8.05], [4.64, 4.55]], 7.55, 8.66, 'wall');
  wallRun(k, BOWED, U, 7.52, 'walnut', true); wallRun(k, BOWED, 8.68, 8.91, 'wall');
  // forward face of the saloon bulkhead, leaving its doorway clear
  for (const s of [1, -1]) k.box('walnut', [s * 2.95, 7.72, 8.03], [3.45, 2.36, 0.03], { r: 0 });
  for (const s of [1, -1]) { cabinet(k, [s * 4.36, U, 5.9], (-s * Math.PI) / 2, 1.9, 0.82, 0.42, 'marble'); lamp(k, [s * 4.36, U + 0.83, 5.2]); art(k, [s * 4.6, 8.1, 6.3], (-s * Math.PI) / 2, 1.1, 0.75); armchair(k, [s * 3.7, U, 1.2], -s * 1.35, { body: 'boucle', seat: 'boucle' }); armchair(k, [s * 3.7, U, -1.0], -s * 1.8, { body: 'boucle', seat: 'boucle' }); k.at([s * 3.95, U, 0.1], 0, () => { k.cyl('darkstone', [0, 0.47, 0], 0.24, 0.24, 0.03, { seg: 32 }); k.cyl('bronze', [0, 0.23, 0], 0.025, 0.025, 0.46); k.solid([0, 0.25, 0], [0.4, 0.5, 0.4]); }); }
  // dining: a book-matched table for ten under a run of glass
  k.box('carpetDark', [0, U + 0.008, -5.75], [5.0, 0.014, 3.5], { r: 0.004 });
  k.box('walnut', [0, U + 0.735, -5.75], [3.5, 0.045, 1.22], { r: 0.012, grain: 'x' }); k.box('bronze', [0, U + 0.705, -5.75], [3.3, 0.016, 1.02], { r: 0 }); for (const s of [-1, 1]) { k.box('darkstone', [s * 1.1, U + 0.35, -5.75], [0.16, 0.69, 0.72], { r: 0.01 }); } k.solid([0, U + 0.38, -5.75], [3.5, 0.76, 1.22]);
  for (let i = 0; i < 5; i++) { const x = -1.36 + i * 0.68; diningChair(k, [x, U, -6.62], 0); diningChair(k, [x, U, -4.88], Math.PI); place(k, [x, U + 0.758, -6.15], 1); place(k, [x, U + 0.758, -5.35], -1); }
  vase(k, [0, U + 0.758, -5.75], 0.75);
  for (let i = 0; i < 9; i++) { const x = -1.36 + i * 0.34, h = 0.16 + 0.1 * Math.sin(i * 2.1); k.cyl('bronze', [x, 8.915 - h / 2, -5.75 + (i % 2 ? 0.11 : -0.11)], 0.004, 0.004, h, { seg: 6 }); k.cyl('bronze', [x, 8.9 - h, -5.75 + (i % 2 ? 0.11 : -0.11)], 0.018, 0.018, 0.04); k.cyl('shade', [x, 8.72 - h, -5.75 + (i % 2 ? 0.11 : -0.11)], 0.028, 0.028, 0.32); }
  for (const s of [1, -1]) cabinet(k, [s * 4.38, U, -5.8], (-s * Math.PI) / 2, 2.8, 0.9, 0.44, 'marble');
  for (const s of [1, -1]) { lamp(k, [s * 4.38, U + 0.91, -4.8]); lamp(k, [s * 4.38, U + 0.91, -6.8]); }
  // bulkhead between dining and bridge; the door is added with the other moving parts
  for (const s of [1, -1]) { k.box('walnut', [s * 2.67, U + 1.19, bulk], [4.0, 2.37, 0.12], { r: 0.003, solid: true }); for (let i = 0; i < 5; i++) k.box('bronze', [s * (1.1 + i * 0.75), U + 1.19, bulk + 0.062], [0.01, 2.3, 0.008], { r: 0 }); }
  k.box('walnut', [0, U + 2.26, bulk], [1.36, 0.24, 0.12], { r: 0.003 });

  const bridge = buildBridge(k, mats);

  /* ---- Suite deck ---- */
  const S = DECK.suite, well3: P2[] = rect(-1.06, 1.06, 9.0, 13.7);
  k.add('ceiling', flat([[-3.85, -4.45], [3.85, -4.45], [3.85, 7.85], [2.65, 7.85], [2.65, 14.5], [-2.65, 14.5], [-2.65, 7.85], [-3.85, 7.85]], [well3], 11.42)); downlights(k, 11.42, -3.7, 3.7, -4.2, 7.5); cove(k, 11.42, rect(-2.9, 2.9, -3.8, 1.9));
  for (const s of [1, -1]) k.box('wall', [s * 3.86, 10.3, 0.6], [0.03, 2.2, 7.6], { r: 0 });
  // bed looking forward over the terrace
  k.box('carpetDark', [0, S + 0.008, 0.1], [5.2, 0.016, 3.9], { r: 0.004 });
  k.box('walnut', [0, S + 1.1, 2.12], [4.9, 2.2, 0.08], { r: 0.006, grain: 'x' }); k.solid([0, S + 1.1, 2.12], [4.9, 2.2, 0.1]); for (const x of [-1.47, 1.47]) k.box('bronze', [x, S + 1.1, 2.077], [0.012, 2.16, 0.01], { r: 0 });
  for (let i = 0; i < 5; i++) cushion(k, 'ivory', [-0.96 + i * 0.48, S + 0.88, 2.03], [0.475, 0.85, 0.1], { crown: 0.004 });
  k.box('walnut', [0, S + 0.15, 0.88], [2.2, 0.2, 2.24], { r: 0.01 }); cushion(k, 'linen', [0, S + 0.4, 0.9], [2.1, 0.3, 2.15], { crown: 0.025 }); cushion(k, 'canvas', [0, S + 0.53, 0.48], [2.2, 0.1, 1.35], { crown: 0.03 }); cushion(k, 'navy', [0, S + 0.57, 0.02], [2.24, 0.07, 0.62], { crown: 0.012 });
  for (const x of [-0.52, 0.52]) { cushion(k, 'linen', [x, S + 0.66, 1.72], [0.74, 0.48, 0.17], { rx: 0.36 }); cushion(k, 'canvas', [x, S + 0.64, 1.52], [0.62, 0.4, 0.15], { rx: 0.46 }); } cushion(k, 'saddle', [0, S + 0.63, 1.34], [0.66, 0.26, 0.12], { rx: 0.5 }); k.solid([0, S + 0.3, 0.9], [2.2, 0.6, 2.3]);
  for (const s of [1, -1]) { k.box('walnut', [s * 1.5, S + 0.3, 1.82], [0.56, 0.3, 0.44], { r: 0.008, solid: true }); k.box('marble', [s * 1.5, S + 0.46, 1.82], [0.58, 0.02, 0.46], { r: 0.004 }); lamp(k, [s * 1.5, S + 0.47, 1.84], 0.42); }
  k.box('bronze', [0, S + 0.2, -0.62], [1.5, 0.02, 0.4], { r: 0.003 }); cushion(k, 'saddle', [0, S + 0.43, -0.62], [1.6, 0.14, 0.48], { pipe: 'espresso' }); for (const x of [-0.7, 0.7]) k.box('bronze', [x, S + 0.19, -0.62], [0.025, 0.36, 0.4], { r: 0.003 }); k.solid([0, S + 0.25, -0.62], [1.6, 0.5, 0.48]);
  k.at([3.45, S, -2.2], -Math.PI / 2, () => { k.box('walnut', [0, 0.73, 0], [1.7, 0.04, 0.62], { r: 0.01, grain: 'x' }); for (const x of [-0.78, 0.78]) k.box('bronze', [x, 0.36, 0], [0.025, 0.72, 0.5], { r: 0.003 }); k.box('espresso', [0, 0.753, 0.05], [0.7, 0.005, 0.42], { r: 0.002 }); stitch(k, [-0.33, 0.7575, 0.24], [0.33, 0.7575, 0.24]); k.solid([0, 0.38, 0], [1.7, 0.76, 0.62]); }); lamp(k, [3.5, S + 0.75, -2.85], 0.44); diningChair(k, [2.75, S, -2.2], Math.PI / 2, 'ivory');
  armchair(k, [-3.2, S, -3.2], 1.0, { body: 'boucle', seat: 'boucle' }); armchair(k, [-3.2, S, -1.5], 1.7, { body: 'boucle', seat: 'boucle' }); k.at([-3.35, S, -2.35], 0, () => { k.cyl('marble', [0, 0.47, 0], 0.22, 0.22, 0.03, { seg: 32 }); k.cyl('bronze', [0, 0.23, 0], 0.025, 0.025, 0.46); });
  for (const s of [1, -1]) { k.at([s * 3.58, S, 3.9], (-s * Math.PI) / 2, () => { for (let i = 0; i < 4; i++) { k.box('walnut', [-1.05 + i * 0.7, 1.1, 0.27], [0.69, 2.15, 0.02], { r: 0.003 }); k.box('bronze', [-0.74 + i * 0.7, 1.1, 0.29], [0.012, 1.1, 0.014], { r: 0 }); } k.box('walnut', [0, 1.1, 0], [2.82, 2.2, 0.52], { r: 0.003, solid: true }); }); cabinet(k, [s * 2.4, S, 11.4], (-s * Math.PI) / 2, 2.4, 0.5, 0.4, 'marble'); vase(k, [s * 2.4, S + 0.51, 10.7], 0.8); }

  const group = k.build(mats, 'interior', true); group.add(contacts([...k.solids]));
  bridge.objects.forEach((o) => group.add(o));

  /* ---- Open decks ---- */
  const o = new Kit(0.28);
  for (const s of [1, -1]) { sofa(o, [s * 4.0, F, 26.4], (-s * Math.PI) / 2, 2.9, { body: 'canvas', seat: 'canvas', pillow: 'navy', base: 'oak' }); coffeeTable(o, [s * 2.55, F, 26.4], [0.8, 1.4], 'oak'); }
  const o2 = new Kit(0.9);
  for (const s of [1, -1]) { sofa(o2, [s * 4.9, 6.74, 23.0], (-s * Math.PI) / 2, 2.9, { body: 'canvas', seat: 'canvas', pillow: 'saddle', base: 'oak' }); coffeeTable(o2, [s * 3.5, 6.74, 23.0], [0.8, 1.4], 'oak'); sunbed(o2, [s * 1.2, 1.33, 37.0], Math.PI); }
  const open = new THREE.Group(); open.name = 'open-decks'; open.add(o.build(mats, 'aft'), o2.build(mats, 'sun'));
  return { group, open, solids: [...k.solids, ...o.solids, ...o2.solids], ...bridge };
}

/** Soft dark patches where furniture meets the floor. */
function contacts(solids: THREE.BufferGeometry[]) {
  const pos: number[] = [], uv: number[] = [], sz: number[] = [], b = new THREE.Box3(), floors = [DECK.main, DECK.podium, DECK.upper, DECK.suite];
  for (const g of solids) { b.setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute); const f = floors.find((y) => b.min.y > y - 0.06 && b.min.y < y + 0.2); if (f == null) continue; const w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (Math.max(w, d) > 6 || Math.min(w, d) < 0.12) continue; const e = 0.28, y = f + 0.019, x0 = b.min.x - e, x1 = b.max.x + e, z0 = b.min.z - e, z1 = b.max.z + e; for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { pos.push(x, y, z); uv.push(x - (x0 + x1) / 2, z - (z0 + z1) / 2); sz.push(w / 2 + e, d / 2 + e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(sz, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide, vertexShader: 'attribute vec2 aS;varying vec2 vU,vS;void main(){vU=uv;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU,vS;void main(){vec2 d=vS-abs(vU);float a=smoothstep(0.,.42,d.x)*smoothstep(0.,.42,d.y);gl_FragColor=vec4(0.,0.,0.,a*.62);}' })); m.renderOrder = 1; m.name = 'contact'; return m;
}

function art(k: Kit, p: [number, number, number], ry: number, w: number, h: number) {
  k.at(p, ry, () => { k.box('bronze', [0, 0, 0.012], [w + 0.03, h + 0.03, 0.024], { r: 0.002 }); k.box('linen', [0, 0, 0.022], [w, h, 0.01], { r: 0 }); k.box('navy', [0, -h * 0.17, 0.0285], [w * 0.86, h * 0.34, 0.003], { r: 0 }); k.box('saddle', [w * 0.12, h * 0.06, 0.0285], [w * 0.5, h * 0.05, 0.003], { r: 0 }); k.add('brass', new THREE.CircleGeometry(h * 0.1, 40), [-w * 0.2, h * 0.2, 0.0305]); k.box('brass', [0, h / 2 + 0.07, 0.1], [w * 0.5, 0.018, 0.022], { r: 0.004 }); });
}
function bottle(k: Kit, p: [number, number, number], i: number) { const h = 0.22 + (i % 3) * 0.03, r = 0.034 + (i % 2) * 0.006; k.add((['clearglass', 'saddle', 'matte', 'clearglass', 'bronze'] as const)[i % 5], new THREE.LatheGeometry([[0, 0], [r, 0], [r, h * 0.6], [r * 0.35, h * 0.78], [r * 0.32, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 12), p); }
function books(k: Kit, p: [number, number, number], ry: number, w: number) {
  k.at(p, ry, () => { k.box('walnut', [0, 1.1, -0.02], [w, 2.2, 0.03], { r: 0 }); for (let s = 0; s < 5; s++) { k.box('walnut', [0, 0.25 + s * 0.42, 0.13], [w, 0.03, 0.28], { r: 0.003, grain: 'x' }); let x = -w / 2 + 0.06, i = s * 7; while (x < w / 2 - 0.25) { const t = 0.02 + ((i * 37) % 23) / 1000, h = 0.2 + ((i * 53) % 90) / 1000; if (i % 11 < 8) k.box((['espresso', 'ivory', 'navy', 'saddle', 'linen', 'black'] as const)[(i * 5) % 6], [x + t / 2, 0.265 + s * 0.42 + h / 2, 0.13], [t, h, 0.17], { r: 0.002 }); x += t + (i % 11 === 8 ? 0.16 : 0.002); i++; } } k.solid([0, 1.1, 0.1], [w, 2.2, 0.3]); });
}
function place(k: Kit, p: [number, number, number], s: number) { k.at(p, s > 0 ? 0 : Math.PI, () => { k.add('ceramic', new THREE.LatheGeometry([[0, 0.003], [0.085, 0.004], [0.135, 0.017], [0.138, 0.02], [0.09, 0.009], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y)), 30)); k.box('chrome', [-0.17, 0.003, 0], [0.016, 0.003, 0.2], { r: 0 }); k.box('chrome', [0.17, 0.003, 0], [0.014, 0.003, 0.21], { r: 0 }); k.add('clearglass', new THREE.LatheGeometry([[0.032, 0], [0.004, 0.005], [0.004, 0.09], [0.036, 0.125], [0.033, 0.19]].map(([x, y]) => new THREE.Vector2(x, y)), 16), [0.16, 0, 0.17]); }); }

/* ---------- captain's bridge ---------- */
export const HELM = { eye: new THREE.Vector3(0, 8.17, -15.55), stand: new THREE.Vector3(0, DECK.upper, -15.1), wheel: new THREE.Vector3(0, 7.43, -16.36) };

function buildBridge(k: Kit, mats: Materials) {
  const U = DECK.upper, objects: THREE.Object3D[] = [], screens: ScreenSpec[] = [];
  const floor: P2[] = [[-3.7, -8.73], [3.7, -8.73], [3.7, -10.3], [4.88, -10.3], [4.88, -11.3], ...BOWED, ...[...BOWED].reverse().slice(1).map(([x, z]) => [-x, z] as P2), [-4.88, -11.3], [-4.88, -10.3], [-3.7, -10.3]];
  k.add('oak', flat(floor, [], U + 0.006));
  const station = (p: [number, number, number], ry: number, w: number, slots: number[]) => k.at(p, ry, () => {
    // plinth, kicked back at the toes; leather-wrapped dash; display fascia
    k.box('matte', [0, 0.05, -0.12], [w, 0.1, 0.5], { r: 0 }); k.box('walnut', [0, 0.46, -0.1], [w, 0.74, 0.62], { r: 0.006 }); k.box('bronze', [0, 0.84, 0.215], [w, 0.012, 0.012], { r: 0 });
    k.box('black', [0, 0.9, 0.04], [w, 0.09, 0.48], { r: 0.03, rx: 0.2 }); k.box('black', [0, 1.02, -0.26], [w, 0.34, 0.14], { r: 0.03, rx: -0.5 }); k.box('black', [0, 1.14, -0.44], [w, 0.05, 0.36], { r: 0.02 }); k.solid([0, 0.6, -0.15], [w, 1.2, 0.75]);
    stitch(k, [-w / 2 + 0.04, 0.9, 0.275], [w / 2 - 0.04, 0.9, 0.275]); stitch(k, [-w / 2 + 0.04, 1.168, -0.28], [w / 2 - 0.04, 1.168, -0.28]);
    const sw = Math.min(0.62, (w - 0.1) / slots.length - 0.05);
    slots.forEach((slot, i) => {
      const x = (i - (slots.length - 1) / 2) * (sw + 0.06), g = new THREE.PlaneGeometry(sw, sw * 0.58), uv = g.attributes.uv;
      for (let n = 0; n < uv.count; n++) uv.setX(n, (uv.getX(n) + slot) / 5);
      k.box('matte', [x, 1.035, -0.175], [sw + 0.03, sw * 0.58 + 0.03, 0.03], { r: 0.008, rx: -0.5 });
      const m = new THREE.Mesh(g); m.position.set(...p); m.rotation.y = ry; const inner = new THREE.Object3D(); inner.position.set(x, 1.0455, -0.1565); inner.rotation.x = -0.5; m.updateMatrix(); inner.updateMatrix(); m.matrix.multiply(inner.matrix); m.matrixAutoUpdate = false; objects.push(m); screens.push({ mesh: m, slot });
    });
    // rows of switches with guards
    for (let i = 0; i < Math.floor(w / 0.075) - 2; i++) if (Math.abs(-w / 2 + 0.11 + i * 0.075 + p[0]) > 0.36 || ry !== 0) { k.cyl(i % 5 === 0 ? 'brass' : 'chrome', [-w / 2 + 0.11 + i * 0.075, 0.955, -0.06], 0.0085, 0.0085, 0.018, { seg: 12, rx: 0.2 }); k.cyl('chrome', [-w / 2 + 0.11 + i * 0.075, 0.972, -0.056], 0.003, 0.0022, 0.022, { seg: 6, rx: i % 3 ? 0.5 : -0.2 }); }
  });
  station([0, U, -16.72], 0, 2.1, [0, 1, 2]); station([-1.92, U, -16.3], 0.5, 1.72, [3, 4]); station([1.92, U, -16.3], -0.5, 1.72, [4, 1]);
  // magnetic compass on the centreline
  k.cyl('brass', [0, U + 1.2, -17.13], 0.075, 0.07, 0.07, { seg: 30 }); k.add('clearglass', new THREE.SphereGeometry(0.068, 24, 14, 0, 6.3, 0, 1.57), [0, U + 1.235, -17.13]); k.cyl('linen', [0, U + 1.237, -17.13], 0.052, 0.052, 0.006, { seg: 30 });
  // overhead panel
  k.box('black', [0, 8.77, -17.2], [3.2, 0.2, 0.34], { r: 0.03, rx: 0.35 }); for (let i = 0; i < 6; i++) { const x = -1.15 + i * 0.46; k.add('brass', new THREE.TorusGeometry(0.062, 0.008, 8, 30), [x, 8.745, -17.02], { rx: 0.35 }); k.add('linen', new THREE.CircleGeometry(0.06, 30), [x, 8.745, -17.022], { rx: 0.35 }); k.box('matte', [x + 0.012, 8.755, -17.018], [0.004, 0.045, 0.002], { r: 0, rx: 0.35, rz: i * 0.5 - 0.9 }); }
  for (const x of [0, 1.35]) captainChair(k, [x, U, -14.95]);
  // chart table and watch settee
  k.at([-3.55, U, -12.9], Math.PI / 2, () => { k.box('walnut', [0, 0.45, 0], [1.9, 0.88, 0.95], { r: 0.008, solid: true }); k.box('espresso', [0, 0.905, 0], [1.94, 0.02, 0.99], { r: 0.006 }); k.box('linen', [0.05, 0.917, 0.02], [1.15, 0.003, 0.76], { r: 0, ry: 0.03 }); k.tube('brass', [[0.45, 0.93, 0.1], [0.3, 0.93, -0.1]], 0.004, 2); k.tube('brass', [[0.45, 0.93, 0.1], [0.55, 0.93, -0.12]], 0.004, 2); k.box('brass', [-0.2, 0.924, 0.22], [0.5, 0.008, 0.05], { ry: 0.3, r: 0.002 }); for (let i = 0; i < 4; i++) { k.box('walnut', [0, 0.17 + i * 0.185, 0.485], [1.8, 0.17, 0.02], { r: 0.003, grain: 'x' }); for (const x of [-0.5, 0.5]) k.add('brass', new THREE.TorusGeometry(0.026, 0.005, 6, 16, Math.PI).rotateZ(Math.PI), [x, 0.18 + i * 0.185, 0.505]); } }); lamp(k, [-3.75, U + 0.92, -12.2], 0.42);
  sofa(k, [3.68, U, -13.0], -Math.PI / 2, 2.1, { body: 'saddle', seat: 'saddle', pillow: 'navy' }); coffeeTable(k, [2.7, U, -13.0], [0.5, 0.9], 'darkstone', 0.42);
  // moving controls, kept separate so they can turn
  const wheel = new THREE.Group(); { const w = new Kit(0); w.add('black', new THREE.TorusGeometry(0.205, 0.0165, 14, 64)); w.add('steel', new THREE.CylinderGeometry(0.036, 0.046, 0.05, 28).rotateX(Math.PI / 2)); for (let i = 0; i < 5; i++) w.add('steel', new THREE.BoxGeometry(0.02, 0.17, 0.009).translate(0, 0.115, 0).rotateZ((i / 5) * Math.PI * 2)); w.add('brass', new THREE.CylinderGeometry(0.02, 0.02, 0.008, 24).rotateX(Math.PI / 2), [0, 0, 0.029]); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; w.add('thread', new THREE.BoxGeometry(0.0022, 0.009, 0.0022), [Math.cos(a) * 0.189, Math.sin(a) * 0.189, 0.003], { rz: a }); } wheel.add(w.build(mats, 'wheel')); }
  wheel.position.copy(HELM.wheel); wheel.rotation.order = 'XYZ'; const post = new THREE.Group(); post.position.copy(HELM.wheel); wheel.position.set(0, 0, 0); post.rotation.x = -0.42; post.add(wheel); objects.push(post); k.add('steel', new THREE.CylinderGeometry(0.024, 0.03, 0.26, 18).rotateX(Math.PI / 2), [0, U + 0.85, -16.47], { rx: -0.42 });
  const levers: THREE.Group[] = []; for (const s of [0, 1]) { const g = new THREE.Group(), w = new Kit(0); w.cyl('chrome', [0, 0.075, 0], 0.0065, 0.0055, 0.15, { seg: 12 }); w.add('black', new THREE.CapsuleGeometry(0.0155, 0.032, 6, 14).rotateZ(Math.PI / 2), [0, 0.155, 0]); g.add(w.build(mats, 'lever')); g.position.set(0.5 + s * 0.062, U + 0.935, -16.62); objects.push(g); levers.push(g); } k.box('steel', [0.53, U + 0.935, -16.62], [0.17, 0.03, 0.2], { r: 0.008, rx: 0.15 });
  return { objects, screens, wheel, levers };
}
function captainChair(k: Kit, p: [number, number, number]) {
  k.at(p, Math.PI, () => {
    k.cyl('steel', [0, 0.02, 0], 0.25, 0.25, 0.04, { seg: 36 }); k.cyl('steel', [0, 0.28, 0], 0.045, 0.04, 0.5); k.box('steel', [0, 0.27, 0.32], [0.36, 0.025, 0.13], { r: 0.008 }); k.box('steel', [0, 0.27, 0.16], [0.05, 0.03, 0.26], { r: 0.005 });
    k.box('black', [0, 0.56, 0], [0.58, 0.07, 0.56], { r: 0.03 }); cushion(k, 'ivory', [0, 0.64, 0.02], [0.52, 0.12, 0.54], { pipe: 'espresso' }); cushion(k, 'ivory', [0, 1.02, -0.265], [0.52, 0.66, 0.13], { rx: -0.12 }); k.box('black', [0, 1.0, -0.335], [0.55, 0.68, 0.05], { r: 0.025, rx: -0.12 }); cushion(k, 'ivory', [0, 1.43, -0.3], [0.32, 0.17, 0.11], { rx: -0.1, pipe: 'espresso' });
    for (const s of [-1, 1]) { k.box('black', [s * 0.315, 0.83, 0.0], [0.075, 0.05, 0.42], { r: 0.022 }); k.box('steel', [s * 0.315, 0.7, -0.14], [0.02, 0.25, 0.05], { r: 0.004 }); stitch(k, [s * 0.315, 0.8565, -0.18], [s * 0.315, 0.8565, 0.18]); stitch(k, [s * 0.15, 0.74, -0.195], [s * 0.15, 1.28, -0.255]); }
    k.solid([0, 0.6, -0.1], [0.6, 1.2, 0.62]);
  });
}
