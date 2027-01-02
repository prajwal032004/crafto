// Converts the four sources into web GLBs. Geometry, proportions, maps and materials stay as authored.
// usage: npm run models (all), or node scripts/build-models.mjs falcon9|jwst|pslv|juice|lvm3|vikram|pragyan
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import path from 'node:path';
const src = 'assets-src', out = 'public/models', only = process.argv[2]; const req = createRequire(import.meta.url);
const imp = async (m) => { try { return await import(pathToFileURL(req.resolve(m)).href); } catch { return req(m); } };
const { Document, NodeIO } = await imp('@gltf-transform/core'); const { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions');
const F = await imp('@gltf-transform/functions'); const { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = await imp('meshoptimizer'); const sharpM = await imp('sharp'); const sharp = sharpM.default ?? sharpM;
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const tris = (d) => d.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);
const box = (d) => F.getBounds(d.getRoot().listScenes()[0]);
/** Bakes transforms and regroups every primitive under one node per named component. */
function regroup(doc, nameOf) {
  const scene = doc.getRoot().listScenes()[0], groups = new Map(); const buf = doc.getRoot().listBuffers()[0];
  scene.traverse((n) => { const mesh = n.getMesh(); if (!mesh) return; const M = n.getWorldMatrix();
    for (const p of mesh.listPrimitives()) { const key = nameOf(n, p), q = doc.createPrimitive().setMaterial(p.getMaterial()).setMode(p.getMode());
      for (const s of p.listSemantics()) q.setAttribute(s, p.getAttribute(s).clone()); if (p.getIndices()) q.setIndices(p.getIndices().clone()); F.transformPrimitive(q, M);
      if (!groups.has(key)) groups.set(key, []); groups.get(key).push(q); } });
  for (const c of scene.listChildren()) c.dispose(); doc.getRoot().listNodes().forEach((n) => n.dispose()); doc.getRoot().listMeshes().forEach((m) => m.dispose());
  for (const [k, ps] of groups) { const m = doc.createMesh(k); const by = new Map(); for (const p of ps) { const id = p.getMaterial(); if (!by.has(id)) by.set(id, []); by.get(id).push(p); }
    for (const g of by.values()) { const sem = g.map((p) => p.listSemantics().sort().join()); if (g.length > 1 && sem.every((s) => s === sem[0]) && g.every((p) => !!p.getIndices() === !!g[0].getIndices())) m.addPrimitive(F.joinPrimitives(g)); else g.forEach((p) => m.addPrimitive(p)); }
    scene.addChild(doc.createNode(k).setMesh(m)); }
}
async function finish(doc, name, { tex = 2048, lite = 0.35, err = 0.0008 } = {}) {
  await doc.transform(F.prune(), F.dedup(), F.weld()); console.log(name, 'tris', tris(doc), 'bounds', JSON.stringify(box(doc)), 'nodes', doc.getRoot().listNodes().map((n) => n.getName()).join(', '));
  const l = F.cloneDocument(doc);
  for (const [d, suf, size, ratio] of [[doc, '', tex, 1], [l, '-lite', Math.min(1024, tex), lite]]) {
    if (ratio < 1) await d.transform(F.simplify({ simplifier: MeshoptSimplifier, ratio, error: err }));
    await d.transform(F.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality: 86 }), F.prune(), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10 }));
    const f = path.join(out, name + suf + '.glb'); await io.write(f, d); console.log('  ', path.basename(f), tris(d), 'tris', (fs.statSync(f).size / 1e6).toFixed(2) + 'MB'); }
}
const JOB = {
  async falcon9() { const d = await io.read(src + '/falcon9/falcon9.glb'); await d.transform(F.dequantize());
    const up = (n) => { const a = []; for (let x = n; x; x = x.getParentNode?.()) a.push(x.getName()); return a.join('/'); };
    regroup(d, (n) => { const s = up(n).replace(/\/(First Stage|Falcon 9)(?=\/)/g, '').toLowerCase();
      if (/grid fin/.test(s)) return 'grid-fins'; if (/merlin 1d engine center\.001/.test(s)) return 'merlin-vacuum'; if (/merlin|engine cloth|octaweb|engine holder detail/.test(s)) return 'merlin-engines'; if (/second stage/.test(s) && !/interstage/.test(s)) return 'second-stage'; if (/interstage/.test(s)) return 'interstage'; if (/landing leg|bottom things/.test(s)) return 'landing-legs'; if (/fairing/.test(s)) return 'fairing'; if (/cold gas/.test(s)) return 'cold-gas-thrusters'; if (/raceway/.test(s)) return 'first-stage'; return 'first-stage'; });
    await finish(d, 'falcon9'); },
  async jwst() { const d = await io.read(src + '/jwst/jwst.glb'); await d.transform(F.dequantize());
    regroup(d, (n, p) => { const m = p.getMaterial()?.getName() ?? ''; if (/TopReflector/.test(m)) return 'primary-mirror'; if (/JWST-gold-fl/.test(m)) return 'secondary-mirror'; const L = m.match(/FoilLayer(\d)/); if (L) return 'sunshield-' + L[1]; if (/instrument/.test(m)) return 'instrument-module'; if (/SolarPanel|sa_edge/.test(m)) return 'solar-panel'; if (/bottom-box|sc_|whitepaint|blackpaint|FoilBase/.test(m)) return 'spacecraft-bus'; return 'structure-' + m.replace(/^JWST-/, '').toLowerCase(); });
    await finish(d, 'jwst', { lite: 0.5 }); },
  async pslv() { const d = await io.read(src + '/pslv/pslv.glb'); await d.transform(F.dequantize()); regroup(d, (n, p) => (p.getMaterial()?.getName() === 'material' ? 'exhaust' : 'vehicle')); await finish(d, 'pslv', { lite: 0.9 }); },
  async juice() {
    const POS = { 'sa+y': [.019,1,1.652], 'sa-y': [.019,-1,1.652], sapy: [.019,1,1.652], samy: [.019,-1,1.652], mag: [1.38,-.857,.168], mga_apm: [-1.398,-.893,3.442], mga_dish: [-1.29,-1.739,3.327], str1: [1.503,-.548,2.411], str2: [1.495,-.585,2.82], str3: [1.495,-.299,2.641], jmc1: [1.458,-.425,.955], jmc2: [-.021,1.058,3.624], navcam1: [.902,-.424,3.364], navcam2: [1.106,-.563,3.364], gala: [.991,.058,3.444], janus: [1.073,.524,3.502], majis: [1.399,.234,3.222], pep_jdc: [1.373,.182,.217], pep_jna: [-.247,-.978,3.793], pep_nim: [-.116,-.644,3.911], pep_jei: [-.479,-.686,3.875], pep_jeni: [.3,-.784,3.64], rimepx: [-.647,.91,3.544], rimemx: [.614,.8,3.544], lpb1: [1.384,1.134,2.281], lpb2: [1.455,-1.162,3.207], lpb3: [1.455,-1.162,.247], lpb4: [-1.379,1.143,2.336], rwi: [6.775,-.857,-6.495], scm: [6.579,-.857,-6.252], swi: [1.424,-.379,3.558], uvs: [1.43,1.141,3.191], bus: [0,0,0] };
    // Mounting rotations from ESA's Juice frames kernel (juice_v47.tf). Each part's own axes, written as spacecraft coordinates.
    const ax = (a, d) => { d *= Math.PI / 180; const c = Math.cos(d), q = Math.sin(d); return a === 1 ? [[1,0,0],[0,c,q],[0,-q,c]] : a === 2 ? [[c,0,-q],[0,1,0],[q,0,c]] : [[c,q,0],[-q,c,0],[0,0,1]]; };
    const mul = (A, B) => A.map((w) => [0,1,2].map((j) => w[0]*B[0][j] + w[1]*B[1][j] + w[2]*B[2][j])), E = (a, g) => mul(mul(ax(a[0], g[0]), ax(a[1], g[1])), ax(a[2], g[2])), cols = (v) => [[v[0],v[3],v[6]],[v[1],v[4],v[7]],[v[2],v[5],v[8]]];
    const b141 = 141 * Math.PI / 180, MAG = [[Math.sin(b141),0,Math.cos(b141)],[0,-1,0],[Math.cos(b141),0,-Math.sin(b141)]]; // boom deployed 141 degrees from spacecraft +Z
    const lpb = (g) => mul(E([3,2,1], g), E([3,2,1], [-135,0,0])), APM = [[-1,0,0],[0,-1,0],[0,0,1]], EL = cols([.989019073,.0000783025,-.14778791,-.00042730118,.999997195,-.00232973784,.147787313,.00236730427,.989016332]);
    const ROT = { sapy: E([3,2,1],[0,90,0]), samy: E([3,2,1],[0,270,180]), mag: MAG, rwi: mul(MAG, cols([.88619758,-.16959407,-.43115137,-.06949837,.87140434,-.48561702,.45806481,.46031706,.76045076])), scm: mul(MAG, cols([0,.64278811,.76604414,0,.76604414,-.64278811,-1,0,0])),
      lpb1: lpb([-58,-90,-90]), lpb2: lpb([90,-90,-90]), lpb3: lpb([90,90,90]), lpb4: lpb([-132,-90,-90]), mga_apm: APM, mga_dish: mul(mul(APM, EL), ax(2, -81.5)), str1: E([2,3,2],[-40.2,51.1,-90]), str2: E([2,3,2],[5,15,-90]), str3: E([2,3,2],[-44.8,-58.2,-90]),
      jmc1: E([1,2,3],[50,-30,0]), jmc2: E([3,2,1],[0,-90,-132]), pep_jdc: E([2,3,2],[45,90,-180]), pep_jeni: E([1,2,3],[10,0,0]), uvs: E([3,2,1],[0,89.957,179.945]) };
    const d = new Document(), buf = d.createBuffer(), scene = d.createScene('JUICE'); const T = (f) => sharp(`${src}/juice/${f}.png`);
    const alb = await T('juice_alb2').resize(4096).png().toBuffer(), nor = await T('juice_nor').resize(2048).png().toBuffer();
    const [r, m] = await Promise.all(['juice_rou', 'juice_met'].map((f) => T(f).resize(2048).extractChannel(0).raw().toBuffer())); const rgb = Buffer.alloc(2048 * 2048 * 3, 255); for (let i = 0; i < r.length; i++) { rgb[i * 3 + 1] = r[i]; rgb[i * 3 + 2] = m[i]; }
    const orm = await sharp(rgb, { raw: { width: 2048, height: 2048, channels: 3 } }).png().toBuffer(); const tx = (n, b) => d.createTexture(n).setImage(b).setMimeType('image/png');
    const pbr = d.createMaterial('juice-pbr').setBaseColorTexture(tx('albedo', alb)).setNormalTexture(tx('normal', nor)).setMetallicRoughnessTexture(tx('orm', orm)).setMetallicFactor(1).setRoughnessFactor(1);
    const bare = d.createMaterial('bare-metal').setBaseColorFactor([.62,.63,.64,1]).setMetallicFactor(.85).setRoughnessFactor(.42); // ESA states surface materials are not published for these parts
    for (const f of fs.readdirSync(src + '/juice').filter((x) => x.endsWith('.obj') && !/sa[+-]y/.test(x))) {
      const id = f.replace(/^juice_sc_|_v\d+\.obj$/g, ''), off = POS[id]; if (!off) { console.log('no position for', id); continue; }
      const Q = ROT[id] ?? [[1,0,0],[0,1,0],[0,0,1]], turn = (v) => Q.map((w) => w[0]*v[0] + w[1]*v[1] + w[2]*v[2]); const P = [], U = [], N = [], key = new Map(), op = [], ou = [], on = [], ix = []; const textured = /^(bus|sapy|samy)$/.test(id);
      for (const line of fs.readFileSync(`${src}/juice/${f}`, 'latin1').split('\n')) { const a = line.trim().split(/\s+/); if (a[0] === 'v') P.push(turn([+a[1] * 1000, +a[2] * 1000, +a[3] * 1000]).map((v, i) => v + off[i])); else if (a[0] === 'vt') U.push([+a[1], 1 - +a[2]]); else if (a[0] === 'vn') N.push(turn([+a[1], +a[2], +a[3]]));
        else if (a[0] === 'f') { const vs = a.slice(1).map((c) => { let k = key.get(c); if (k === undefined) { const [v, t, n] = c.split('/').map(Number); k = op.length / 3; key.set(c, k); const p = P[v - 1]; op.push(p[0], p[2], -p[1]); if (textured) ou.push(...U[t - 1]); if (n) { const q = N[n - 1]; on.push(q[0], q[2], -q[1]); } } return k; }); for (let i = 1; i < vs.length - 1; i++) ix.push(vs[0], vs[i], vs[i + 1]); } }
      let I = new Uint32Array(ix), pos = new Float32Array(op); const had = I.length / 3;
      if (!textured) { const seen = new Map(), re = new Uint32Array(pos.length / 3), np = []; for (let i = 0; i < re.length; i++) { const k = [0,1,2].map((j) => Math.round(pos[i*3+j] * 1000)).join(); let v = seen.get(k); if (v === undefined) { v = np.length / 3; seen.set(k, v); np.push(pos[i*3], pos[i*3+1], pos[i*3+2]); } re[i] = v; } const J = []; for (let i = 0; i < I.length; i += 3) { const a = re[I[i]], b = re[I[i+1]], c = re[I[i+2]]; if (a !== b && b !== c && a !== c) J.push(a, b, c); } I = new Uint32Array(J); pos = new Float32Array(np); on.length = 0; }
      if (!textured && I.length / 3 > 4000) { const [s] = MeshoptSimplifier.simplify(I, pos, 3, 2500 * 3, 0.006, ['ErrorAbsolute', 'Prune']); I = s; if (s.length / 3 > 14000) { const [q, e] = MeshoptSimplifier.simplifySloppy(I, pos, 3, null, 12000 * 3, 0.01); console.log('  sloppy', q.length / 3, e.toFixed(4)); if (q.length / 3 > 3000) I = q; } }
      const pr = d.createPrimitive().setMaterial(textured ? pbr : bare).setAttribute('POSITION', d.createAccessor().setType('VEC3').setArray(pos).setBuffer(buf)).setIndices(d.createAccessor().setType('SCALAR').setArray(I).setBuffer(buf));
      if (textured) pr.setAttribute('TEXCOORD_0', d.createAccessor().setType('VEC2').setArray(new Float32Array(ou)).setBuffer(buf)); if (on.length === op.length && on.length) pr.setAttribute('NORMAL', d.createAccessor().setType('VEC3').setArray(new Float32Array(on)).setBuffer(buf));
      const name = ({ bus: 'bus', sapy: 'solar-array-py', samy: 'solar-array-my' })[id] ?? id.replace(/_/g, '-'); scene.addChild(d.createNode(name).setMesh(d.createMesh(name).addPrimitive(pr))); console.log(name, had, '→', I.length / 3); }
    await d.transform(F.normals({ overwrite: false })); await finish(d, 'juice', { tex: 4096, lite: 0.4, err: 0.002 }); },
  // Chandrayaan-3: the rocket, the lander and the rover
  async lvm3() { const d = await io.read(src + '/lvm3/lvm3.glb'); regroup(d, (n) => (/Booster/.test(n.getName()) ? 'booster' : /Others/.test(n.getName()) ? 'fittings' : 'core')); for (const m of d.getRoot().listMaterials()) if (!m.getMetallicRoughnessTexture()) m.setMetallicFactor(0.1).setRoughnessFactor(0.55); await finish(d, 'lvm3', { tex: 1024, lite: 0.9 }); },
  async vikram() { const d = await io.read(src + '/vikram/vikram.glb'); regroup(d, () => 'lander'); await finish(d, 'vikram', { tex: 1024, lite: 0.9 }); },
  async moonrocks() { const d = new Document(); d.createScene(); for (const k of ['01', '02', '04', '06']) { const s = await io.read(`${src}/polyhaven/moon_rock_${k}/moon_rock_${k}.gltf`); regroup(s, () => 'rock' + k); F.mergeDocuments(d, s); } const S = d.getRoot().listScenes(); for (const q of S.slice(1)) { for (const n of q.listChildren()) S[0].addChild(n); q.dispose(); } await d.transform(F.unpartition()); await finish(d, 'moonrocks', { tex: 512, lite: 0.3, err: 0.004 }); },
  async pragyan() { const d = await io.read(src + '/pragyan/pragyan.glb'); regroup(d, () => 'rover'); await finish(d, 'pragyan', { tex: 512, lite: 0.9 }); },
};
for (const k of only ? [only] : Object.keys(JOB)) await JOB[k]();
