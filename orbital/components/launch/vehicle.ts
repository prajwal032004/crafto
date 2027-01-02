import * as THREE from 'three';
import type { RocketId } from './game'; import { noiseTexture } from './effects';
/** Heights in metres where each stage begins, measured on the models. */
export const SPLIT: Record<RocketId, { base: number[]; top: number; fair: number }> = { pslv: { base: [0, 20.4, 31.3, 35.1], top: 44.4, fair: 35.1 }, falcon9: { base: [0, 42.9], top: 70, fair: 57.1 } };
export type Vehicle = { root: THREE.Group; stages: THREE.Group[]; boost: THREE.Group[]; fairing: [THREE.Group, THREE.Group]; sat: THREE.Group; panels: THREE.Object3D[] };
type Key = string;
export const paint = (c: string, metalness = 0.2, roughness = 0.6) => new THREE.MeshStandardMaterial({ color: c, metalness, roughness });
/** A plain stand-in satellite. It is not a model of any real one. */
export function satellite() {
  const g = new THREE.Group(), gold = paint('#d59a3c', 1, 0.3), dark = paint('#ffffff', 0.55, 0.32), grey = paint('#b8bec6', 0.6, 0.4), panels: THREE.Object3D[] = [];
  // Crinkled foil, and rows of solar cells
  gold.bumpMap = noiseTexture().clone(); gold.bumpMap.repeat.set(2.4, 2.4); gold.bumpMap.needsUpdate = true; gold.bumpScale = 9; gold.envMapIntensity = 1.5; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')!; x.fillStyle = '#0b1020'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = `hsl(${222 + ((i * 7 + j * 3) % 5)} 52% ${13 + ((i * 5 + j * 11) % 4)}%)`; x.fillRect(i * 32 + 1.5, j * 32 + 1.5, 29, 29); x.fillStyle = 'rgb(160 175 200 / .28)'; x.fillRect(i * 32 + 10, j * 32 + 1, 1, 30); x.fillRect(i * 32 + 21, j * 32 + 1, 1, 30); } dark.map = new THREE.CanvasTexture(cv); dark.map.colorSpace = THREE.SRGBColorSpace; dark.map.anisotropy = 8;
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], to: THREE.Object3D = g) => { const k = new THREE.Mesh(geo, m); k.position.set(...p); k.castShadow = true; to.add(k); return k; };
  add(new THREE.BoxGeometry(1.1, 1.7, 1.1), gold, [0, 0, 0]); add(new THREE.BoxGeometry(1.14, 0.12, 1.14), grey, [0, 0.82, 0]); add(new THREE.BoxGeometry(1.14, 0.12, 1.14), grey, [0, -0.82, 0]); const dish = add(new THREE.SphereGeometry(0.5, 24, 10, 0, 6.3, 0, 1), grey, [0, 1.05, 0.1]); dish.rotation.x = Math.PI; (dish.material as THREE.Material).side = THREE.DoubleSide; add(new THREE.CylinderGeometry(0.22, 0.28, 0.5, 20), paint('#0c0e12', 0.3, 0.3), [0, -1.05, 0]);
  for (const s of [-1, 1]) { let at: THREE.Object3D = new THREE.Group(); at.position.set(s * 0.58, 0, 0); g.add(at); panels.push(at); for (let i = 0; i < 3; i++) { add(new THREE.BoxGeometry(1.2, 1.5, 0.05), dark, [s * 0.62, 0, 0], at); for (const e of [-0.76, 0.76]) add(new THREE.BoxGeometry(1.22, 0.035, 0.07), grey, [s * 0.62, e, 0], at); if (i < 2) { const n = new THREE.Group(); n.position.set(s * 1.25, 0, 0); at.add(n); panels.push(n); at = n; } } }
  return { g, panels };
}
/** Panels folded against the body at 0, fully open at 1. */
export function openPanels(panels: THREE.Object3D[], k: number) { panels.forEach((p, i) => { const s = i < 3 ? -1 : 1, n = i % 3; p.rotation.y = n === 0 ? s * (1 - k) * -1.57 : (n === 1 ? 1 : -1) * s * (1 - k) * 3.1; }); }
export function nozzle(r: number, h: number, y: number, x = 0, z = 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r, h, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: 0.8, roughness: 0.42, side: THREE.DoubleSide })); m.position.set(x, y - h / 2, z); m.castShadow = true; return m; }
const cap = (r: number, y: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 36), paint('#16181c', 0.4, 0.7)); m.position.y = y; return m; };
/** Cuts every triangle that crosses a height, so the stages part along clean edges. */
export function slice(src: THREE.BufferGeometry, heights: number[]) {
  let g = src.index ? src.toNonIndexed() : src; const names = Object.keys(g.attributes), sizes = names.map((n) => g.getAttribute(n).itemSize);
  for (const H of heights) {
    const at = names.map((n) => g.getAttribute(n)), out: number[][] = names.map(() => []), yi = names.indexOf('position'), n = at[0].count, get = (v: number) => at.map((a, k) => Array.from({ length: sizes[k] }, (_, c) => a.getComponent(v, c))), put = (v: number[][]) => v.forEach((a, k) => out[k].push(...a)), mix = (a: number[][], b: number[][], t: number) => a.map((q, k) => q.map((x, c) => x + (b[k][c] - x) * t));
    for (let i = 0; i < n; i += 3) { const v = [get(i), get(i + 1), get(i + 2)], up = v.map((q) => q[yi][1] > H), c = up.filter(Boolean).length; if (c === 0 || c === 3) { v.forEach(put); continue; } const k = up.findIndex((u) => u === (c === 1)), a = v[k], b = v[(k + 1) % 3], d = v[(k + 2) % 3], ab = mix(a, b, (H - a[yi][1]) / (b[yi][1] - a[yi][1])), ad = mix(a, d, (H - a[yi][1]) / (d[yi][1] - a[yi][1])); [a, ab, ad, ab, b, d, ab, d, ad].forEach(put); }
    g = new THREE.BufferGeometry(); names.forEach((m, k) => g.setAttribute(m, new THREE.BufferAttribute(new Float32Array(out[k]), sizes[k])));
  } return g;
}
/** Takes the one-piece model apart by position: each triangle joins the stage it lies in. */
export function buildVehicle(id: RocketId, scene: THREE.Object3D): Vehicle {
  const src = scene.clone(true), hide: THREE.Object3D[] = []; src.traverse((o) => { if (o.name === 'exhaust') hide.push(o); }); hide.forEach((o) => o.removeFromParent()); src.updateMatrixWorld(true);
  const box = new THREE.Box3(); src.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) box.expandByObject(m, true); }); const S = SPLIT[id], k = S.top / (box.max.y - box.min.y), cx = id === 'pslv' ? 0 : (box.min.x + box.max.x) / 2;
  const groups = new Map<Key, THREE.Group>(), get = (n: Key) => { if (!groups.has(n)) groups.set(n, new THREE.Group()); return groups.get(n)!; };
  src.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; let part = ''; for (let q: THREE.Object3D | null = m; q; q = q.parent) if (q.name && q.parent === src) part = q.name;
    const pos = m.geometry.getAttribute('position'), v = new THREE.Vector3(), P = new Float32Array(pos.count * 3); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); P.set([(v.x - cx) * k, (v.y - box.min.y) * k, v.z * k], i * 3); }
    let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (m.geometry.index) geo.setIndex(m.geometry.index); for (const t of ['uv', 'uv1', 'color']) { const q = m.geometry.getAttribute(t); if (q) geo.setAttribute(t, q); }
    const nor = m.geometry.getAttribute('normal'); if (nor) { const N = new Float32Array(nor.count * 3), nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld); for (let i = 0; i < nor.count; i++) { v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], i * 3); } geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); }
    if (id === 'pslv') geo = slice(geo, S.base.slice(1)); const Q = geo.getAttribute('position'), idx = geo.index, n = idx ? idx.count : Q.count, lists = new Map<Key, number[]>();
    for (let i = 0; i < n; i += 3) {
      const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2, x = (Q.getX(a) + Q.getX(b) + Q.getX(c)) / 3, y = (Q.getY(a) + Q.getY(b) + Q.getY(c)) / 3, z = (Q.getZ(a) + Q.getZ(b) + Q.getZ(c)) / 3; let key: Key;
      if (id === 'pslv') key = y > S.fair ? (x < 0 ? 'fl' : 'fr') : y < 15 && Math.hypot(x, z) > 1.53 ? `b${(Math.round((Math.atan2(z, x) - Math.PI / 6) / (Math.PI / 3)) + 6) % 6}` : y < S.base[1] ? '0' : y < S.base[2] ? '1' : '2'; else key = part === 'fairing' ? (x < 0 ? 'fl' : 'fr') : /second-stage|merlin-vacuum/.test(part) ? '1' : '0';
      if (!lists.has(key)) lists.set(key, []); lists.get(key)!.push(a, b, c);
    }
    for (const [key, list] of lists) { const g2 = new THREE.BufferGeometry(); for (const t of Object.keys(geo.attributes)) g2.setAttribute(t, geo.getAttribute(t)); g2.setIndex(list); const mat = (m.material as THREE.MeshStandardMaterial).clone(); if (id === 'pslv' || key[0] === 'f') mat.side = THREE.DoubleSide; const q = new THREE.Mesh(g2, mat); q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; get(key).add(q); }
  });
  const root = new THREE.Group(), stages = S.base.map((_, i) => get(String(i)));
  if (id === 'pslv') {
    stages[0].add(cap(1.38, 20.3)); stages[1].add(cap(1.36, 21), nozzle(0.85, 1.7, 21.1), cap(1.3, 31.2)); stages[2].add(cap(1.3, 31.9), nozzle(0.6, 1.1, 31.9), cap(1.25, 35)); const w = paint('#cfd3d8', 0.4, 0.5), body = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 2.2, 36), w); body.position.y = 36.6; body.castShadow = true; stages[3].add(body, cap(1.3, 35.5), nozzle(0.3, 0.7, 35.5, 0.5), nozzle(0.3, 0.7, 35.5, -0.5));
  } else stages[0].add(cap(1.7, 42));
  const { g: sat, panels } = satellite(), big = id === 'falcon9' ? 1.9 : 1; sat.scale.setScalar(big); sat.position.y = id === 'pslv' ? 39.1 : 60.6; openPanels(panels, 0);
  for (const g of stages) root.add(g); const boost = id === 'pslv' ? [0, 1, 2, 3, 4, 5].map((i) => get(`b${i}`)) : []; if (boost.length) root.add(...boost); const fairing: [THREE.Group, THREE.Group] = [get('fl'), get('fr')]; root.add(...fairing, sat); return { root, stages, boost, fairing, sat, panels };
}
