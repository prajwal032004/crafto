import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { setSky, type Materials, type MatName } from './materials';

type V3 = [number, number, number];
interface Opt { r?: number; ry?: number; rx?: number; rz?: number; solid?: boolean; grain?: 'x' | 'y' | 'z' }

/** Collects parts by material and welds them into a handful of draw calls. UVs are laid out in metres after placement. */
export class Kit {
  private parts = new Map<MatName, THREE.BufferGeometry[]>();
  solids: THREE.BufferGeometry[] = [];
  private base = new THREE.Matrix4();
  constructor(public sky = 0) {}

  /** Everything added inside fn is placed relative to this point. */
  at(p: V3, ry: number, fn: () => void) { const keep = this.base.clone(); this.base.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1))); fn(); this.base.copy(keep); }

  add(mat: MatName, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], o: Opt = {}) {
    let n = g.index ? g.toNonIndexed() : g;
    uvMetres(n, o.grain);
    n.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), new THREE.Vector3(1, 1, 1)).premultiply(this.base));
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    setSky(n, this.sky);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat)!.push(n);
    return this;
  }
  box(mat: MatName, p: V3, s: V3, o: Opt = {}) {
    const r = Math.min(o.r ?? 0.006, Math.min(...s) * 0.49);
    this.add(mat, r > 0.0025 ? new RoundedBoxGeometry(s[0], s[1], s[2], r > 0.03 ? 3 : 1, r) : new THREE.BoxGeometry(...s), p, o);
    if (o.solid) this.solid(p, s, o.ry);
    return this;
  }
  cyl(mat: MatName, p: V3, r0: number, r1: number, h: number, o: Opt & { seg?: number } = {}) { this.add(mat, new THREE.CylinderGeometry(r1, r0, h, o.seg ?? 20), p, o); if (o.solid) this.solid(p, [r0 * 2, h, r0 * 2]); return this; }
  tube(mat: MatName, pts: V3[], r: number, seg = 24, closed = false) { return this.add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'catmullrom', 0.2), seg, r, 7, closed)); }
  solid(p: V3, s: V3, ry = 0) { const g = new THREE.BoxGeometry(...s); g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(...p).premultiply(this.base)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); this.solids.push(g); return this; }

  build(mats: Materials, name: string, shadows = true) {
    const group = new THREE.Group(); group.name = name;
    for (const [m, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list)!, mats.get(m));
      mesh.name = `${name}:${m}`; mesh.castShadow = shadows && !/glass|lamp/.test(m); mesh.receiveShadow = true; group.add(mesh);
      list.forEach((g) => g.dispose());
    }
    this.parts.clear();
    return group;
  }
}

function uvMetres(g: THREE.BufferGeometry, grain: 'x' | 'y' | 'z' = 'y') {
  const p = g.attributes.position, n = p.count, uv = new Float32Array(n * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const off = ((p.getX(0) * 7.13 + p.getZ(0) * 3.71 + n * 0.37) % 1 + 1) % 1;
  for (let t = 0; t < n; t += 3) {
    a.fromBufferAttribute(p, t); b.fromBufferAttribute(p, t + 1); c.fromBufferAttribute(p, t + 2);
    const f = b.clone().sub(a).cross(c.clone().sub(a)); const x = Math.abs(f.x), y = Math.abs(f.y), z = Math.abs(f.z);
    [a, b, c].forEach((v, k) => {
      let s: number, q: number;
      if (grain === 'y') [s, q] = y >= x && y >= z ? [v.x, v.z] : x >= z ? [v.z, v.y] : [v.x, v.y];
      else if (grain === 'x') [s, q] = y >= x && y >= z ? [v.z, v.x] : x >= z ? [v.z, v.y] : [v.y, v.x];
      else [s, q] = y >= x && y >= z ? [v.x, v.z] : x >= z ? [v.y, v.z] : [v.x, v.y];
      uv[(t + k) * 2] = s + off; uv[(t + k) * 2 + 1] = q + off * 2;
    });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/* ---------- furniture ---------- */

/** Saddle stitching along a seam: one small thread every 9 mm. */
function stitch(k: Kit, a: V3, b: V3, mat: MatName = 'thread') {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), n = Math.max(2, Math.min(70, Math.floor(L / 0.022)));
  const dir = B.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), list: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const g = new THREE.BoxGeometry(0.0022, 0.0125, 0.0022); g.applyQuaternion(q); const p = A.clone().lerp(B, (i + 0.5) / n); g.translate(p.x, p.y, p.z); list.push(g); }
  k.add(mat, mergeGeometries(list)!);
}

/** An upholstered cushion with a crowned top and piped edge. */
function cushion(k: Kit, mat: MatName, p: V3, s: V3, o: { rx?: number; ry?: number; crown?: number; pipe?: MatName } = {}) {
  const g = new RoundedBoxGeometry(s[0], s[1], s[2], 5, Math.min(...s) * 0.34), q = g.attributes.position, cr = o.crown ?? 0.018;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i) / (s[0] / 2), y = q.getY(i), z = q.getZ(i) / (s[2] / 2); q.setY(i, y + Math.sign(y) * cr * Math.max(0, 1 - x * x) * Math.max(0, 1 - z * z)); }
  g.computeVertexNormals();
  k.add(mat, g, p, { rx: o.rx, ry: o.ry });
  if (o.pipe) { const w = s[0] / 2 - 0.012, d = s[2] / 2 - 0.012, t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d]].map((v) => new THREE.Vector3(v[0], 0, v[2])), true, 'catmullrom', 0.06), 48, 0.0055, 5, true); k.add(o.pipe, t, p, { rx: o.rx, ry: o.ry }); }
}

export function sofa(k: Kit, p: V3, ry: number, w: number, m: { body: MatName; seat: MatName; pillow?: MatName; base?: MatName }, arms: [boolean, boolean] = [true, true]) {
  k.at(p, ry, () => {
    const d = 1.02, n = Math.max(1, Math.round(w / 0.95)), aw = 0.2, iw = w - (arms[0] ? aw : 0) - (arms[1] ? aw : 0), x0 = -w / 2 + (arms[0] ? aw : 0), cw = iw / n;
    k.box(m.base ?? 'walnut', [0, 0.065, 0], [w - 0.1, 0.07, d - 0.12], { r: 0.004 });
    k.box(m.body, [0, 0.2, 0], [w, 0.21, d], { r: 0.035 });
    k.box(m.body, [0, 0.47, -d / 2 + 0.11], [w, 0.5, 0.2], { r: 0.06 });
    if (arms[0]) k.box(m.body, [-w / 2 + aw / 2, 0.39, 0], [aw, 0.36, d], { r: 0.06 });
    if (arms[1]) k.box(m.body, [w / 2 - aw / 2, 0.39, 0], [aw, 0.36, d], { r: 0.06 });
    for (let i = 0; i < n; i++) { const x = x0 + cw * (i + 0.5); cushion(k, m.seat, [x, 0.385, 0.09], [cw - 0.012, 0.17, d - 0.24], { pipe: m.body }); cushion(k, m.seat, [x, 0.63, -d / 2 + 0.3], [cw - 0.03, 0.42, 0.2], { rx: -0.2, crown: 0.01 }); }
    if (m.pillow) { cushion(k, m.pillow, [x0 + 0.27, 0.63, -0.03], [0.44, 0.42, 0.14], { rx: -0.42, ry: 0.3 }); cushion(k, m.pillow, [x0 + iw - 0.25, 0.63, -0.02], [0.42, 0.4, 0.13], { rx: -0.42, ry: -0.36 }); }
    k.solid([0, 0.4, 0], [w, 0.8, d]);
  });
}
export function armchair(k: Kit, p: V3, ry: number, m: { body: MatName; seat: MatName }) {
  k.at(p, ry, () => {
    const shell = new THREE.CylinderGeometry(0.43, 0.38, 0.5, 30, 1, true, Math.PI * 0.42, Math.PI * 1.16), outer = new THREE.CylinderGeometry(0.47, 0.42, 0.5, 30, 1, true, Math.PI * 0.42, Math.PI * 1.16);
    k.add('walnut', outer, [0, 0.45, 0]); k.add(m.body, shell, [0, 0.45, 0]);
    k.add(m.body, new THREE.TorusGeometry(0.45, 0.026, 8, 36, Math.PI * 1.16).rotateX(-Math.PI / 2).rotateY(Math.PI * 0.5 + Math.PI * 0.42 - Math.PI), [0, 0.7, 0]);
    cushion(k, m.seat, [0, 0.36, 0.03], [0.66, 0.17, 0.66], { pipe: m.body }); cushion(k, m.seat, [0, 0.6, -0.27], [0.56, 0.36, 0.15], { rx: -0.2 });
    for (const [x, z] of [[-0.28, -0.24], [0.28, -0.24], [-0.28, 0.27], [0.28, 0.27]] as const) k.cyl('bronze', [x, 0.13, z], 0.012, 0.018, 0.26);
    k.solid([0, 0.4, 0], [0.85, 0.8, 0.85]);
  });
}
export function coffeeTable(k: Kit, p: V3, r: [number, number], top: MatName, h = 0.34) {
  k.at(p, 0, () => { k.box(top, [0, h - 0.018, 0], [r[0], 0.036, r[1]], { r: 0.008 }); k.box('bronze', [0, h - 0.045, 0], [r[0] - 0.05, 0.016, r[1] - 0.05], { r: 0 }); k.box('walnut', [0, (h - 0.05) / 2, 0], [r[0] * 0.62, h - 0.05, r[1] * 0.7], { r: 0.006 }); k.solid([0, h / 2, 0], [r[0], h, r[1]]); });
}
export function diningChair(k: Kit, p: V3, ry: number, m: MatName = 'saddle') {
  k.at(p, ry, () => {
    cushion(k, m, [0, 0.46, 0.01], [0.48, 0.075, 0.47], { crown: 0.012, pipe: 'espresso' });
    k.box('walnut', [0, 0.405, 0], [0.46, 0.035, 0.45], { r: 0.008 });
    const back = new THREE.CylinderGeometry(0.34, 0.34, 0.34, 20, 1, true, Math.PI * 0.72, Math.PI * 0.56); k.add(m, back, [0, 0.72, 0.1]); k.add(m, new THREE.CylinderGeometry(0.31, 0.31, 0.34, 20, 1, true, Math.PI * 0.72, Math.PI * 0.56), [0, 0.72, 0.1]);
    k.add(m, new THREE.TorusGeometry(0.325, 0.0155, 6, 20, Math.PI * 0.56).rotateX(-Math.PI / 2).rotateY(Math.PI * 0.22), [0, 0.89, 0.1]);
    for (const s of [-1, 1]) { k.add('walnut', new THREE.CylinderGeometry(0.014, 0.012, 0.88, 10), [s * 0.215, 0.44, -0.2], { rx: 0.07 }); k.add('walnut', new THREE.CylinderGeometry(0.015, 0.011, 0.4, 10), [s * 0.2, 0.2, 0.2]); }
    stitch(k, [-0.21, 0.505, 0.235], [0.21, 0.505, 0.235]);
    k.solid([0, 0.45, 0], [0.5, 0.9, 0.5]);
  });
}
export function lamp(k: Kit, p: V3, h = 0.46) { k.at(p, 0, () => { k.cyl('darkstone', [0, 0.02, 0], 0.075, 0.075, 0.04); k.cyl('bronze', [0, h * 0.35, 0], 0.009, 0.009, h * 0.66); k.add('shade', new THREE.CylinderGeometry(0.11, 0.15, 0.2, 28, 1, true), [0, h * 0.78, 0]); }); }
export function floorLamp(k: Kit, p: V3) { k.at(p, 0, () => { k.cyl('darkstone', [0, 0.02, 0], 0.15, 0.15, 0.04); k.cyl('bronze', [0, 0.78, 0], 0.011, 0.011, 1.5); k.add('shade', new THREE.CylinderGeometry(0.17, 0.21, 0.28, 28, 1, true), [0, 1.55, 0]); }); }
export function vase(k: Kit, p: V3, s = 1) {
  k.at(p, 0, () => {
    k.add('ceramic', new THREE.LatheGeometry([[0.0, 0], [0.075, 0], [0.11, 0.07], [0.115, 0.15], [0.075, 0.25], [0.042, 0.3], [0.052, 0.33]].map(([x, y]) => new THREE.Vector2(x * s, y * s)), 26));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = (0.38 + (i % 3) * 0.1) * s, r = (0.12 + (i % 4) * 0.035) * s; k.tube('bronze', [[0, 0.28 * s, 0], [Math.cos(a) * r * 0.4, 0.28 * s + h * 0.6, Math.sin(a) * r * 0.4], [Math.cos(a) * r, 0.28 * s + h, Math.sin(a) * r]], 0.0025, 6); for (let j = 0; j < 4; j++) k.add('linen', new THREE.SphereGeometry(0.018 * s, 6, 5), [Math.cos(a) * r * (0.6 + j * 0.14), 0.28 * s + h * (0.72 + j * 0.1), Math.sin(a) * r * (0.6 + j * 0.14)]); }
  });
}
export function cabinet(k: Kit, p: V3, ry: number, w: number, h = 0.82, d = 0.46, top: MatName = 'marble') {
  k.at(p, ry, () => {
    k.box('matte', [0, 0.04, 0], [w - 0.06, 0.08, d - 0.08], { r: 0 }); k.box('walnut', [0, h / 2 + 0.03, 0], [w, h - 0.1, d], { r: 0.004 }); k.box(top, [0, h, 0.004], [w + 0.02, 0.03, d + 0.02], { r: 0.005 });
    const n = Math.max(1, Math.round(w / 0.5)); for (let i = 0; i < n; i++) { const x = -w / 2 + (w / n) * (i + 0.5); k.box('walnut', [x, h / 2 + 0.03, d / 2 + 0.009], [w / n - 0.006, h - 0.12, 0.018], { r: 0.0025 }); k.box('bronze', [x + (i % 2 ? -1 : 1) * (w / n / 2 - 0.045), h / 2 + 0.08, d / 2 + 0.03], [0.009, 0.24, 0.011], { r: 0.003 }); }
    k.solid([0, h / 2, 0], [w, h, d]);
  });
}
export function sunbed(k: Kit, p: V3, ry: number, m: MatName = 'canvas') {
  k.at(p, ry, () => { for (let i = 0; i < 12; i++) k.box('oak', [0, 0.25, -0.92 + i * 0.165], [0.68, 0.022, 0.13], { r: 0.004, grain: 'x' }); for (const s of [-1, 1]) { k.box('oak', [s * 0.35, 0.235, 0], [0.045, 0.075, 2.02], { r: 0.008, grain: 'z' }); for (const z of [-0.8, 0.8]) k.box('oak', [s * 0.35, 0.1, z], [0.05, 0.2, 0.06], { r: 0.008 }); } cushion(k, m, [0, 0.32, 0.27], [0.67, 0.1, 1.38], { pipe: 'navy' }); cushion(k, m, [0, 0.45, -0.67], [0.67, 0.1, 0.66], { rx: 0.5, pipe: 'navy' }); cushion(k, 'navy', [0, 0.63, -0.84], [0.44, 0.1, 0.24], { rx: 0.5 }); k.solid([0, 0.25, 0], [0.74, 0.5, 2.05]); });
}
export { stitch, cushion };
