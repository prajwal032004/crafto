import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOISE, SKY_LOOKUP } from '../gl/glsl';
import type { Sky } from './sky';

/* ---------- shape ---------- */
const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 974711) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function vnoise(x: number, y: number, s: number) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, s: number, o: number) { let a = 0.5, t = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x, y, s + i); const nx = x * 1.62 - y * 1.17; y = x * 1.17 + y * 1.62; x = nx; a *= 0.5; } return t; }
function ridge(x: number, y: number, s: number, o: number) { let a = 0.5, t = 0, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(vnoise(x, y, s + i) * 2 - 1); n *= n * w; w = Math.min(1, n * 2); t += a * n; const nx = x * 1.62 - y * 1.17; y = x * 1.17 + y * 1.62; x = nx; a *= 0.5; } return t; }

export interface Island { name: string; x: number; z: number; r: number; h: number; seed: number; flat: number }
export const ISLANDS: Island[] = [
  { name: 'Corvara', x: 760, z: -1250, r: 620, h: 190, seed: 11, flat: 0.25 },
  { name: 'Lys', x: -900, z: -620, r: 360, h: 74, seed: 23, flat: 0.6 },
  { name: 'Marend', x: -1750, z: -2150, r: 820, h: 285, seed: 37, flat: 0.15 },
  { name: 'Ostra', x: 1850, z: 700, r: 560, h: 150, seed: 51, flat: 0.3 },
  { name: 'The Needles', x: 250, z: -2750, r: 300, h: 130, seed: 67, flat: 0 },
  { name: 'Sable Cay', x: -1100, z: 1250, r: 300, h: 16, seed: 79, flat: 1 },
];
export const LAND_SIZE = 7200, LAND_CX = 0, LAND_CZ = -700;

/** Height above sea level, metres. Used for the mesh, the water's depth and running aground. */
export function landHeight(x: number, z: number) {
  let best = -60;
  for (const I of ISLANDS) {
    const dx = x - I.x, dz = z - I.z, d = Math.hypot(dx, dz);
    if (d > I.r * 2.1) continue;
    const a = fbm(x / (I.r * 0.55) + 40, z / (I.r * 0.55) + 40, I.seed, 4) - 0.47;
    const e = d / (I.r * (1 + a * 1.15));
    let h: number;
    if (e < 1) {
      const u = 1 - e, rise = Math.pow(THREE.MathUtils.smoothstep(u, 0.03, 0.95), 0.85);
      const rg = ridge(x / (I.r * 0.42) + 9, z / (I.r * 0.42) + 9, I.seed + 5, 6);
      const beach = Math.min(u * I.r * 0.05, 2.2);
      h = beach + rise * I.h * (0.28 + rg * 1.25) * (1 - I.flat * 0.45) * THREE.MathUtils.smoothstep(u, 0.02, 0.2);
      h += (fbm(x / 22, z / 22, I.seed + 9, 3) - 0.45) * Math.min(6, h * 0.35);
    } else {
      // a pale shelf, then the drop-off
      const s = (e - 1) * I.r;
      h = -s * 0.035 - Math.pow(Math.max(0, s - 90) / 42, 1.6) - fbm(x / 60, z / 60, I.seed + 3, 3) * Math.min(3, s * 0.03);
    }
    if (h > best) best = h;
  }
  return Math.max(best, -60);
}

/* ---------- air over distance, shared with every land material ---------- */
export function withHaze(mat: THREE.Material, sky: Sky, extra?: (s: THREE.WebGLProgramParametersWithUniforms) => void) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tAtmos: sky.uniforms.tAtmos, uHaze: sky.uniforms.uHaze, uCloud: sky.uniforms.uCloud, uStudio: sky.uniforms.uStudio });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <fog_vertex>', `vec4 wpH=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wpH=instanceMatrix*wpH;
        #endif
        vWp=(modelMatrix*wpH).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;uniform sampler2D tAtmos;uniform float uHaze,uCloud,uStudio;${NOISE}${SKY_LOOKUP}`)
      .replace('#include <tonemapping_fragment>', `{vec3 tv=vWp-cameraPosition;float hd=length(tv);tv/=hd;vec3 hz=texture2D(tAtmos,atmosUV(normalize(vec3(tv.x,max(tv.y,0.)+.02,tv.z)))).rgb;
        float cl=uCloud*uCloud;hz=mix(hz,vec3(dot(hz,vec3(.3,.5,.2)))*vec3(.94,.98,1.03)*.85,cl*.8);
        float ex=1.-exp(-hd*mix(.00009,.0006,uHaze*uHaze)*exp(-max(vWp.y,0.)*.0012));gl_FragColor.rgb=mix(gl_FragColor.rgb,hz,ex);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.010,.026,.055)*1.35,smoothstep(0.,.8,uStudio));}
        #include <tonemapping_fragment>`);
    extra?.(s);
  };
  return mat;
}

const LAND_COLOR = /* glsl */ `
  float ty=vWp.y;vec3 gN=normalize(vGn);float up=gN.y;
  float n1=pfbm(vWp.xz*.021,vec2(512.),4),n2=pfbm(vWp.xz*.17,vec2(4096.),3),n3=pn(vWp.xz*1.3,vec2(8192.));
  float strata=pn(vec2(vWp.y*.10+n1*3.4,(vWp.x+vWp.z)*.02+n2),vec2(4096.))*.55;
  vec3 rock=mix(vec3(.40,.35,.28),vec3(.55,.50,.42),smoothstep(-.5,.6,strata+n2*.6));rock=mix(rock,vec3(.30,.25,.20),smoothstep(.1,.6,n1+n3*.25)*.45);
  vec3 sand=mix(vec3(.76,.68,.52),vec3(.85,.79,.66),n2*.5+.5);sand=mix(sand*.52,sand,smoothstep(.15,1.1,ty+n2*.25));
  vec3 dry=vec3(.36,.33,.17),green=vec3(.105,.15,.055);vec3 veg=mix(dry,green,smoothstep(-.35,.25,n1+n2*.45));veg*=.8+.35*n3;
  float vegA=smoothstep(.60,.80,up+n2*.10+n1*.06)*smoothstep(2.2,5.,ty+n2*1.4);
  vec3 col=mix(rock,veg,vegA);col=mix(sand,col,smoothstep(1.6,3.6,ty+n2*.8+(1.-up)*6.));
  diffuseColor.rgb=col;`;

/* ---------- plants and houses, drawn as instances ---------- */
function jitter(g: THREE.BufferGeometry, a: number, s: number) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vnoise(x * 3 + s, y * 3 + z * 2, s) - 0.5) * a; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }
function paint(g: THREE.BufferGeometry, lo: number[], hi: number[]) { const n = g.index ? g.toNonIndexed() : g; const p = n.attributes.position; n.computeBoundingBox(); const b = n.boundingBox!, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1); for (let k = 0; k < 3; k++) c[i * 3 + k] = lo[k] + (hi[k] - lo[k]) * t; } n.setAttribute('color', new THREE.BufferAttribute(c, 3)); n.deleteAttribute('uv'); return n; }
function pineGeo() {
  const parts = [paint(new THREE.CylinderGeometry(0.16, 0.3, 5, 5).translate(0, 2.5, 0), [0.16, 0.1, 0.06], [0.22, 0.15, 0.1])];
  for (const [x, y, z, r] of [[0, 6.2, 0, 2.5], [1.5, 5.5, 0.6, 1.7], [-1.3, 5.6, -0.9, 1.8], [0.2, 5.5, 1.6, 1.5]]) parts.push(paint(jitter(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.55, 1), 0.5, x + 5).translate(x, y, z), [0.018, 0.035, 0.012], [0.075, 0.12, 0.035]));
  return mergeGeometries(parts)!;
}
const cypressGeo = () => paint(jitter(new THREE.ConeGeometry(0.95, 8.5, 7, 5), 0.35, 3).translate(0, 4.4, 0), [0.014, 0.03, 0.014], [0.05, 0.085, 0.035]);
const scrubGeo = () => paint(jitter(new THREE.IcosahedronGeometry(1.25, 1).scale(1.2, 0.7, 1), 0.7, 8).translate(0, 0.4, 0), [0.03, 0.045, 0.018], [0.13, 0.16, 0.06]);
function palmGeo() {
  const parts = [paint(new THREE.CylinderGeometry(0.13, 0.2, 7, 5, 3).translate(0, 3.5, 0), [0.2, 0.15, 0.1], [0.28, 0.22, 0.15])];
  for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(0.55, 3.4, 1, 4).translate(0, 1.7, 0); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setXYZ(k, p.getX(k) * (1 - y / 4.2), 0.9 * Math.sin(y * 0.55) - y * y * 0.12, y); } g.rotateY((i / 9) * Math.PI * 2).translate(0, 7, 0); parts.push(paint(g, [0.04, 0.07, 0.02], [0.14, 0.2, 0.06])); }
  parts.forEach((g) => g.computeVertexNormals());
  return mergeGeometries(parts)!;
}
function houseGeo() {
  const w = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); return paint(w, [0.82, 0.79, 0.73], [0.9, 0.88, 0.83]);
}

export class Terrain {
  group = new THREE.Group();
  depth: THREE.DataTexture;
  private lods: { mesh: THREE.Object3D; x: number; z: number; far: number }[] = [];
  light: THREE.Mesh;
  beam: THREE.Mesh;

  constructor(sky: Sky, detail: 'low' | 'high') {
    // sea floor map the water reads for colour, caustics and surf
    const N = detail === 'high' ? 900 : 512, d = new Uint16Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = THREE.DataUtils.toHalfFloat(landHeight(LAND_CX + ((i + 0.5) / N - 0.5) * LAND_SIZE, LAND_CZ + ((j + 0.5) / N - 0.5) * LAND_SIZE));
    this.depth = new THREE.DataTexture(d, N, N, THREE.RedFormat, THREE.HalfFloatType);
    this.depth.magFilter = this.depth.minFilter = THREE.LinearFilter; this.depth.needsUpdate = true;

    const land = withHaze(new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }), sky, (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGn;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvGn=objectNormal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGn;').replace('#include <color_fragment>', LAND_COLOR)
        .replace('#include <normal_fragment_maps>', `{float fd=exp(-length(vWp-cameraPosition)*.0016);float e=.6;vec2 q=vWp.xz+vWp.y*.6;float h0=pfbm(q*.35,vec2(4096.),4);vec3 g=vec3(pfbm((q+vec2(e,0))*.35,vec2(4096.),4)-h0,0.,pfbm((q+vec2(0,e))*.35,vec2(4096.),4)-h0)/e;float h1=pfbm(q*.045,vec2(4096.),3);vec3 g1=vec3(pfbm((q+vec2(5.,0))*.045,vec2(4096.),3)-h1,0.,pfbm((q+vec2(0,5.))*.045,vec2(4096.),3)-h1)/5.;normal=normalize(normal-mat3(viewMatrix)*(g*(1.2+2.2*(1.-up))*fd*fd+g1*(3.+5.*(1.-up))));}`);
    });
    const res = detail === 'high' ? 192 : 112;
    const pines: THREE.Matrix4[] = [], cyp: THREE.Matrix4[] = [], scrub: THREE.Matrix4[] = [], palms: THREE.Matrix4[] = [], houses: THREE.Matrix4[] = [];
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    for (const I of ISLANDS) {
      const size = I.r * 3, g = new THREE.PlaneGeometry(size, size, res, res).rotateX(-Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, Math.max(-9, landHeight(p.getX(i) + I.x, p.getZ(i) + I.z)));
      const ix = g.index!.array, keep: number[] = [];
      for (let i = 0; i < ix.length; i += 3) if (Math.max(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) > -4) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      g.setIndex(keep); g.computeVertexNormals(); g.deleteAttribute('uv');
      // coarser meshes over the same points for when the island is far off
      const levels = [g.index!]; for (const st of [2, 4]) { const W = res + 1, n = Math.floor(res / st), out: number[] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (j * W + i) * st, b = a + st, c = a + st * W, d = c + st; for (const t of [[a, c, b], [c, d, b]]) if (Math.max(p.getY(t[0]), p.getY(t[1]), p.getY(t[2])) > -4) out.push(...t); } levels.push(new THREE.BufferAttribute(new Uint32Array(out), 1)); }
      this.ground.push({ g, levels, x: I.x, z: I.z, r: I.r, at: 0 });
      const m = new THREE.Mesh(g, land); m.position.set(I.x, 0, I.z); m.name = I.name; this.group.add(m);
      const rnd = (n: number, s: number) => hash(n, I.seed, s), count = (detail === 'high' ? 2600 : 800) * (I.r / 600);
      for (let n = 0; n < count; n++) {
        const a = rnd(n, 1) * 6.283, r = Math.sqrt(rnd(n, 2)) * I.r * 1.15, x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r, h = landHeight(x, z);
        if (h < 1.9) continue;
        const sl = Math.hypot(landHeight(x + 2, z) - h, landHeight(x, z + 2) - h) / 2;
        const grove = vnoise(x / 70, z / 70, I.seed + 20), k = 0.7 + rnd(n, 3) * 0.8;
        if (sl > 0.75 || (grove < 0.42 && rnd(n, 7) > 0.3)) continue;
        M.compose(P.set(x, h - 0.25, z), Q.setFromAxisAngle(Y, rnd(n, 4) * 6.28), S.set(k, k * (0.85 + rnd(n, 5) * 0.4), k));
        if (h < 6 && I.h < 100) palms.push(M.clone()); else if (rnd(n, 6) < 0.42) scrub.push(M.clone()); else if (rnd(n, 6) < 0.56) cyp.push(M.clone()); else pines.push(M.clone());
      }
      // a whitewashed village above the best landing place
      if (I.h > 60 && I.name !== 'The Needles') {
        let best = 0, ba = 0; for (let t = 0; t < 40; t++) { const a = (t / 40) * 6.283; let s = 0; for (let r = 0.6; r < 1; r += 0.05) { const h = landHeight(I.x + Math.cos(a) * r * I.r, I.z + Math.sin(a) * r * I.r); if (h > 4 && h < 45) s++; } if (s > best) { best = s; ba = a; } }
        for (let n = 0; n < 130; n++) {
          const a = ba + (rnd(n, 30) - 0.5) * 0.55, r = (0.55 + rnd(n, 31) * 0.45) * I.r, x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r, h = landHeight(x, z);
          if (h < 4 || h > 60) continue;
          const sl = Math.hypot(landHeight(x + 4, z) - h, landHeight(x, z + 4) - h) / 4; if (sl > 0.55) continue;
          M.compose(P.set(x, h - 1.5, z), Q.setFromAxisAngle(Y, Math.round(rnd(n, 32) * 3) * 1.57 + a), S.set(6 + rnd(n, 33) * 7, 4.5 + rnd(n, 34) * 4.5, 6 + rnd(n, 35) * 5)); houses.push(M.clone());
        }
      }
    }
    const foliage = withHaze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), sky);
    const wall = withHaze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), sky, (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vLn;varying vec3 vSc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vLn=normal;vSc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vLn;varying vec3 vSc;').replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 m=vL*vSc;float u=abs(vLn.x)>.5?m.z:m.x;if(abs(vLn.y)<.5){vec2 c=vec2(u/2.6,(m.y-1.6)/3.);vec2 f=abs(fract(c)-.5);float w=step(f.x,.17)*step(f.y,.22)*step(1.7,m.y)*step(.35,h21(floor(c)+floor(vSc.xz*9.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.10,.17),w);}else diffuseColor.rgb*=vec3(.93,.72,.58);}`);
    });
    const inst = (g: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[], far: number) => {
      // grouped by island so whole groves can be skipped when distant
      for (const I of ISLANDS) { const L = list.filter((m) => Math.hypot(m.elements[12] - I.x, m.elements[14] - I.z) < I.r * 1.3); if (!L.length) continue; const im = new THREE.InstancedMesh(g, mat, L.length); L.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); this.group.add(im); this.lods.push({ mesh: im, x: I.x, z: I.z, far: far + I.r }); }
    };
    inst(pineGeo(), foliage, pines, 2600); inst(cypressGeo(), foliage, cyp, 2200); inst(scrubGeo(), foliage, scrub, 1300); inst(palmGeo(), foliage, palms, 2400); inst(houseGeo(), wall, houses, 6000);

    // lighthouse on Lys
    const L = ISLANDS[1]; let lx = L.x, lz = L.z, lh = 0;
    for (let a = 0; a < 6.28; a += 0.1) for (let r = 0.3; r < 0.95; r += 0.05) { const x = L.x + Math.cos(a) * r * L.r, z = L.z + Math.sin(a) * r * L.r, h = landHeight(x, z) + (x - L.x) * 0.06; if (h > lh) { lh = h; lx = x; lz = z; } }
    const base = landHeight(lx, lz), white = withHaze(new THREE.MeshStandardMaterial({ color: '#e6e1d6', roughness: 0.8 }), sky), dark = withHaze(new THREE.MeshStandardMaterial({ color: '#20242a', roughness: 0.5 }), sky);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.3, 24, 20).translate(0, 11, 0), white), cap = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.4, 16).translate(0, 27.4, 0), dark), gal = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.4, 20).translate(0, 23.2, 0), dark);
    this.light = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.7, 14).translate(0, 24.8, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 3.4) }));
    this.beam = new THREE.Mesh(new THREE.ConeGeometry(16, 420, 20, 1, true).translate(0, -210, 0).rotateX(Math.PI / 2).translate(0, 24.8, 0), new THREE.MeshBasicMaterial({ color: '#ffe7b8', vertexColors: true, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    // the light thins out with distance instead of ending in a disc
    { const g = this.beam.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(Math.hypot(p.getX(i), p.getZ(i)) < 20 ? 1 : 0, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    const lg = new THREE.Group(); lg.add(tower, cap, gal, this.light, this.beam); lg.position.set(lx, base, lz); this.group.add(lg);

    // mainland: two overlapping ranges on the horizon
    const range = withHaze(new THREE.MeshStandardMaterial({ color: '#4a5142', roughness: 1, side: THREE.DoubleSide }), sky);
    for (const [R, H, s, from, to] of [[11500, 620, 3, 0.3, 2.5], [15500, 1250, 8, -0.3, 2.1], [13500, 420, 15, 3.5, 4.8]]) {
      const seg = 260, rows = 5, g = new THREE.PlaneGeometry(1, 1, seg, rows), p = g.attributes.position;
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const t = i / seg, a = from + (to - from) * t, v = 1 - j / rows, e = Math.min(1, Math.min(t, 1 - t) * 6), rr = R + v * 2600 + (fbm(t * 20, v * 3, s, 3) - 0.5) * 900; p.setXYZ(j * (seg + 1) + i, Math.cos(a) * rr, v === 0 ? -20 : H * Math.pow(v, 0.8) * e * (0.25 + ridge(t * 16 + s, v * 2.2, s, 6) * 1.5), -Math.sin(a) * rr); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, range); m.frustumCulled = false; this.group.add(m);
    }
    this.group.traverse((o) => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    this.beam.matrixAutoUpdate = true;
  }
  private ground: { g: THREE.BufferGeometry; levels: THREE.BufferAttribute[]; x: number; z: number; r: number; at: number }[] = [];
  update(cam: THREE.Vector3, time: number, sunElev: number) {
    for (const l of this.ground) { const d = Math.hypot(cam.x - l.x, cam.z - l.z) - l.r, e = l.at ? 0.94 : 1, n = d < 350 * e ? 0 : d < 1500 * (l.at > 1 ? 0.94 : 1) ? 1 : 2; if (n !== l.at) { l.at = n; l.g.setIndex(l.levels[n]); } }
    for (const l of this.lods) l.mesh.visible = Math.hypot(cam.x - l.x, cam.z - l.z) < l.far;
    const night = 1 - THREE.MathUtils.smoothstep(sunElev, -1, 7);
    this.beam.visible = night > 0.02; this.beam.rotation.y = time * 0.6; (this.beam.material as THREE.MeshBasicMaterial).opacity = 0.055 * night;
  }
  dispose() { this.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.depth.dispose(); }
}
