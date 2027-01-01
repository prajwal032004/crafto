// Turns the supplied GLB into the three files the site loads.
// The yacht's shape and proportions are kept exactly. What changes: inches to metres, waterline at y=0,
// UVs in real metres (so wood and stone are at true scale), and openings cut where doors now move.
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, dedup, prune, meshopt, simplify, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const src = await io.read('assets-src/frickies_yacht.glb');

// Kept pictures; every other surface gets a procedural material at run time.
const KEEP_UV = new Set(['CJ_Blinds_1cj_blinds_1_a', 'cj_hififront', 'cj_woofer1', 'CJ_LEAF_CHEESEcj_leaf_cheese_a', 'bm_e2_yaughtflag', 'BM_lifepreserver', 'CJ_K_CABINET', 'CJ_POT1_terra']);
const KEEP_TEX = new Set(['CJ_Blinds_1cj_blinds_1_a', 'cj_hififront', 'cj_woofer1', 'CJ_LEAF_CHEESEcj_leaf_cheese_a', 'BM_lifepreserver']);
const NO_COLLIDE = /rope|BUMPER|cj_black$|Blinds|LEAF|STALK|flag|DIRT|BRASS/;

// Door openings: [x0,x1,y0,y1,z0,z1]
const CUTS = [
  [-1.4, 1.4, 3.47, 5.93, 23.1, 23.45],      // main saloon, aft
  [1.43, 2.24, 9.23, 11.23, -4.75, -4.4],    // owner's suite to terrace, starboard
  [-2.24, -1.43, 9.23, 11.23, -4.75, -4.4],  // and port
  [3.6, 3.95, 6.56, 8.62, -9.95, -9.05],     // bridge wing doors
  [-3.95, -3.6, 6.56, 8.62, -9.95, -9.05],
];

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Sutherland-Hodgman against one axis plane; returns [inside, outside]
function split(poly, axis, value, keepLess) {
  const inn = [], out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = (a[axis] - value) * (keepLess ? 1 : -1), db = (b[axis] - value) * (keepLess ? 1 : -1);
    (da <= 0 ? inn : out).push(a);
    if (da * db < 0) { const p = lerp(a, b, da / (da - db)); inn.push(p); out.push(p); }
  }
  return [inn, out];
}
function cut(polys, box) {
  const res = [];
  for (const poly of polys) {
    let outside = false;
    for (let a = 0; a < 3; a++) {
      const lo = Math.min(...poly.map((p) => p[a])), hi = Math.max(...poly.map((p) => p[a]));
      if (hi <= box[a * 2] || lo >= box[a * 2 + 1]) outside = true;
    }
    if (outside) { res.push(poly); continue; }
    let cur = poly;
    for (let a = 0; a < 3 && cur.length > 2; a++) for (const s of [0, 1]) {
      if (cur.length < 3) break;
      const [i, o] = split(cur, a, box[a * 2 + s], s === 1);
      if (o.length > 2) res.push(o);
      cur = i;
    }
  }
  return res;
}

const groups = new Map(); // name -> {mat, v:[]}
const push = (name, mat, a, b, c) => { let g = groups.get(name); if (!g) groups.set(name, (g = { mat, v: [] })); g.v.push(a, b, c); };

let triIn = 0;
for (const mesh of src.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
  const mat = prim.getMaterial().getName();
  const A = (n) => prim.getAttribute(n);
  const P = A('POSITION'), N = A('NORMAL'), C = A('COLOR_0'), U = A('TEXCOORD_0'), I = prim.getIndices();
  const vert = (i) => {
    const p = P.getElement(i, []), n = N.getElement(i, []), c = C.getElement(i, []), u = U.getElement(i, []);
    return [p[0], p[2] + 1.0554, -p[1], n[0], n[2], -n[1], (c[0] + c[1] + c[2]) / 3, u[0], u[1]];
  };
  for (let t = 0; t < I.getCount(); t += 3) {
    triIn++;
    const tri = [0, 1, 2].map((k) => vert(I.getScalar(t + k)));
    const cen = [0, 1, 2].map((k) => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
    let name = mat;
    const isDoor = /^cj_(boat|int)_door/.test(mat) || (mat === 'cj_chrome' && cen[2] < 9 && cen[1] < 8);
    if (isDoor) name = `door_saloon_${cen[0] < -0.02 ? 'L' : 'R'}__${mat === 'cj_chrome' ? 'cj_chrome' : 'cj_boat_door_1'}`;
    else if (mat.includes('Blinds')) name = `blinds_${cen[1] > 6.5 && cen[1] < 9 && cen[2] < -8 ? 'bridge' : cen[1] > 9 ? 'sky' : cen[1] > 6.5 ? 'deck' : 'main'}__${mat}`;
    else if (mat === 'CJ_Boat_1') {
      const nx = Math.abs(tri[0][4]);
      // the raised plinth inside the main saloon is a floor, so it gets stone
      if (nx > 0.9 && cen[1] > 3.7 && cen[1] < 3.9 && Math.abs(cen[0]) < 4.4 && cen[2] < 7 && cen[2] > -2.2) name = 'stone_floor__stone';
    }
    let polys = [tri];
    if (!isDoor) for (const b of CUTS) polys = cut(polys, b);
    for (const poly of polys) for (let k = 1; k < poly.length - 1; k++) push(name, mat, poly[0], poly[k], poly[k + 1]);
  }
}

const out = new Document();
out.createBuffer();
const scene = out.createScene('AUREL');
const low = new Document(); low.createBuffer(); const lowScene = low.createScene('AUREL_LOW');
const col = new Document(); col.createBuffer(); const colScene = col.createScene('COLLISION');
const colPos = [];

function texFor(mat) {
  const m = src.getRoot().listMaterials().find((x) => x.getName() === mat);
  const t = m?.getBaseColorTexture();
  return t ? out.createTexture(mat).setImage(t.getImage()).setMimeType('image/png') : null;
}
const mats = new Map();
function material(doc, name) {
  const key = (doc === out ? 'o' : 'l') + name;
  if (mats.has(key)) return mats.get(key);
  const m = doc.createMaterial(name).setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(0.6);
  if (doc === out && KEEP_TEX.has(name)) { m.setBaseColorTexture(texFor(name)); if (/LEAF/.test(name)) m.setAlphaMode('MASK'); }
  mats.set(key, m);
  return m;
}

for (const [name, g] of groups) {
  const n = g.v.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), ao = new Uint8Array(n * 4);
  const matName = name.split('__')[1] ?? g.mat;
  for (let t = 0; t < n; t += 3) {
    const T = [g.v[t], g.v[t + 1], g.v[t + 2]];
    const e1 = [0, 1, 2].map((k) => T[1][k] - T[0][k]), e2 = [0, 1, 2].map((k) => T[2][k] - T[0][k]);
    const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]].map(Math.abs);
    const ax = fn[1] >= fn[0] && fn[1] >= fn[2] ? 1 : fn[0] >= fn[2] ? 0 : 2;
    T.forEach((v, k) => {
      const i = t + k;
      pos.set([v[0], v[1], v[2]], i * 3);
      const l = Math.hypot(v[3], v[4], v[5]) || 1;
      nor.set([v[3] / l, v[4] / l, v[5] / l], i * 3);
      // v runs along the grain: fore-and-aft on decks, upwards on walls
      uv.set(KEEP_UV.has(matName) ? [v[7], v[8]] : ax === 1 ? [v[0], v[2]] : ax === 0 ? [v[2], v[1]] : [v[0], v[1]], i * 2);
      const a = Math.round(Math.min(1, Math.max(0, v[6])) * 255);
      ao.set([a, a, a, 255], i * 4);
    });
  }
  const add = (doc, sc, full) => {
    const b = doc.getRoot().listBuffers()[0];
    const p = doc.createPrimitive().setMaterial(material(doc, matName))
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(b))
      .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(nor).setBuffer(b))
      .setAttribute('COLOR_0', doc.createAccessor().setType('VEC4').setArray(ao).setNormalized(true).setBuffer(b));
    if (full) p.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(uv).setBuffer(b));
    sc.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)));
  };
  add(out, scene, true);
  if (!/rope|hifi|woofer|BRASS|LEAF|STALK|DIRT|K_CABINET|COUCH|COFFEE|LIGHTWOOD|POT1|door_|moor_polla/.test(name)) add(low, lowScene, false);
  if (!NO_COLLIDE.test(matName) && !name.startsWith('door_')) for (const x of pos) colPos.push(x);
}
colScene.addChild(col.createNode('collision').setMesh(col.createMesh('collision').addPrimitive(
  col.createPrimitive().setAttribute('POSITION', col.createAccessor().setType('VEC3').setArray(new Float32Array(colPos)).setBuffer(col.getRoot().listBuffers()[0])))));

mkdirSync('public/models', { recursive: true });
const pack = { encoder: MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeTexcoord: 14 };
await out.transform(weld(), dedup(), prune({ keepAttributes: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 86 }), meshopt(pack));
low.getRoot().listMaterials().forEach((m, i) => m.setBaseColorFactor([(i + 1) / 255, 0.5, 0.5, 1])); // keeps materials apart when duplicates merge
await low.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.3, error: 0.0006, lockBorder: false }), dedup(), prune({ keepAttributes: true }), meshopt(pack));
await col.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.6, error: 0.0003 }), prune(), meshopt(pack));
for (const d of [out, low]) Object.assign(d.getRoot().getAsset(), { extras: { title: "Frickie's Yacht", author: 'KurumA (https://sketchfab.com/rubenn)', license: 'CC-BY-NC-4.0', source: 'https://sketchfab.com/3d-models/frickies-yacht-a5b72f2a23cd4e1f9eaf49059606c7a3', changes: 'Rescaled to metres, UVs remapped, materials replaced, door openings cut.' } });
await io.write('public/models/aurel.glb', out);
await io.write('public/models/aurel-low.glb', low);
await io.write('public/models/aurel-collision.glb', col);
const tris = (d) => d.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((q, p) => q + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0), 0);
console.log('source tris', triIn);
for (const [f, d] of [['aurel', out], ['aurel-low', low], ['aurel-collision', col]]) console.log(f, tris(d), 'tris', (statSync(`public/models/${f}.glb`).size / 1024).toFixed(0) + ' KB');
console.log([...groups.keys()].join('\n'));
