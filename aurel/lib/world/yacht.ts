import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { aboard, Materials, setSky, ship as shipU, type MatName } from './materials';
import { buildInterior, DECK } from './interior';
import { Kit } from './kit';
import { Screens, type Telemetry } from './screens';

/** What each of the model's original materials is now made of. */
const MAP: Record<string, MatName> = {
  CJ_Boat_1: 'paint', CJ_BLUE: 'hull', CJ_GLASS2CJ_GLASS2_a: 'glass', CJ_WOOD_SLAT2: 'teak', CJ_GLASS2_a: 'rail', cj_boat_wood_2: 'trimwood', stone: 'marble', EC_moor_polla: 'steel', 'CJ-COUCHL1': 'saddle', CJ_LIGHTWOOD: 'walnut',
  GB_COFFEEtbl01: 'walnut', GB_COFFEEtbl02: 'darkstone', CJ_DIRT: 'carpetDark', CJ_STALK: 'bronze', CJ_BRASS: 'brass', cj_b_carp3: 'carpet', cj_b_carp2: 'carpetDark', cj_white: 'lamp', CJ_WOOD5: 'walnut', CJ_WOOD3_256: 'ceiling', CJ_Heli_pad1: 'helipad', nomaterial: 'steel', CJ_BUMPER: 'rubber', cj_black: 'rubber', cj_pink_rope: 'rope',
  CJ_WHITE_ROLLER: 'paint', cj_leather_E2: 'saddle', cj_boat_door_1: 'walnut', cj_chrome: 'chrome', cj_blackwood: 'matte', cj_wood3c: 'oak', cj_blue_lether: 'navy', CJ_K_CABINET: 'walnut', CJ_POT1_terra: 'ceramic',
};

export interface Door { id: string; name: string; centre: THREE.Vector3; t: number; open: boolean; kind: 'slide' | 'swing'; leaves: { o: THREE.Object3D; from: number; to: number }[]; box: THREE.Box3 }
export type BlindGroup = 'bridge' | 'deck' | 'sky' | 'main';

export class Yacht {
  root = new THREE.Group(); // heading, heave, pitch, roll
  reflect = new THREE.Group(); // light version drawn in the mirror pass
  doors: Door[] = []; collider!: THREE.Mesh; bvh!: MeshBVH;
  blinds: Record<string, THREE.Object3D[]> = {};
  screens = new Screens(); wheel!: THREE.Group; levers: THREE.Group[] = [];
  mats: Materials; props: THREE.Group[] = []; rudders: THREE.Group[] = []; private scanner!: THREE.Object3D; private ensign!: THREE.Mesh; machinery = new THREE.Group(); interior!: THREE.Group;
  private navLights: THREE.MeshBasicMaterial[] = [];
  private inv = new THREE.Matrix4();

  constructor(gl: THREE.WebGLRenderer, sky: ConstructorParameters<typeof Materials>[1], model: THREE.Object3D, low: THREE.Object3D, collision: THREE.Object3D, q: { tex: number; rich: boolean }) {
    this.mats = new Materials(gl, sky, q.tex, q.rich);
    this.root.name = 'yacht';
    const statics = new Map<MatName, THREE.BufferGeometry[]>();
    model.updateMatrixWorld(true);
    model.traverse((n) => {
      if (!(n instanceof THREE.Mesh)) return;
      const src = (n.material as THREE.MeshStandardMaterial), nm = n.name || n.parent?.name || '', g = flatten(n);
      let name = nm.includes('__') ? nm.split('__')[1] : nm; name = MAP[name] || /yaughtflag/.test(name) ? name : src.name;
      if (nm.startsWith('door_')) { this.saloonLeaf(nm, g, this.mats.get(MAP[name] ?? 'walnut')); return; }
      if (nm.startsWith('blinds_')) { const m = this.picture(src, 0.75); const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; const key = nm.split('_')[1]; (this.blinds[key] ??= []).push(mesh); this.root.add(mesh); return; }
      if (/yaughtflag/.test(name)) { this.makeEnsign(g); return; }
      const to = MAP[name];
      if (!to) { const mesh = new THREE.Mesh(g, this.picture(src, /hifi/.test(name) ? 0.35 : 0.7)); mesh.castShadow = mesh.receiveShadow = true; this.root.add(mesh); return; }
      if (!statics.has(to)) statics.set(to, []); statics.get(to)!.push(g);
    });
    for (const [m, list] of statics) { const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list)! : list[0], this.mats.get(m)); mesh.name = `model:${m}`; mesh.castShadow = !/glass|lamp/.test(m); mesh.receiveShadow = true; if (m === 'glass') mesh.renderOrder = 4; this.root.add(mesh); }

    const int = buildInterior(this.mats); this.interior = int.group; this.root.add(int.group, int.open); this.wheel = int.wheel; this.levers = int.levers;
    for (const s of int.screens) s.mesh.material = this.screens.material;
    this.builtDoors(); this.gear(); this.decals(); this.buildMachinery();

    // mirror pass: few materials, no interior
    low.updateMatrixWorld(true);
    const lm = new Map<string, THREE.BufferGeometry[]>();
    low.traverse((n) => { if (!(n instanceof THREE.Mesh)) return; const nm = (n.material as THREE.Material).name, k = nm === 'CJ_BLUE' ? 'hull' : /GLASS2CJ/.test(nm) ? 'glass' : /WOOD|wood/.test(nm) ? 'wood' : /cj_black|BUMPER|leath|blue/.test(nm) ? 'dark' : 'white'; const g = flatten(n); g.deleteAttribute('uv'); if (!lm.has(k)) lm.set(k, []); lm.get(k)!.push(g); });
    for (const [k, l] of lm) { const m = aboard(new THREE.MeshStandardMaterial({ color: { hull: '#0c1a38', glass: '#0b1014', wood: '#7d6146', dark: '#1a1c20', white: '#e6e3dc' }[k], roughness: k === 'glass' ? 0.1 : 0.5, side: THREE.DoubleSide }), { hull: k === 'hull' }, sky); const me = new THREE.Mesh(mergeGeometries(l)!, m); me.frustumCulled = false; this.reflect.add(me); if (k === 'hull') this.reflectHull = m; }
    this.reflect.matrixAutoUpdate = false; this.reflect.traverse((o) => o.layers.set(2));

    // collision world in the yacht's own space
    const cg: THREE.BufferGeometry[] = []; collision.updateMatrixWorld(true);
    collision.traverse((n) => { if (n instanceof THREE.Mesh) { const g = flatten(n).toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); cg.push(g); } });
    for (const s of int.solids) cg.push(s.index ? s.toNonIndexed() : s);
    const merged = mergeGeometries(cg)!; this.bvh = new MeshBVH(merged); this.collider = new THREE.Mesh(merged);
    this.setBlinds(['bridge', 'deck'], false); this.setBlinds(['sky'], false); this.setBlinds(['main'], false);
  }
  reflectHull?: THREE.MeshStandardMaterial;

  private picture(src: THREE.MeshStandardMaterial, rough: number) { const m = new THREE.MeshStandardMaterial({ map: src.map, roughness: rough, side: THREE.DoubleSide, alphaTest: src.alphaTest ? 0.5 : 0, color: '#ffffff' }); if (m.map) m.map.anisotropy = 8; return aboard(m); }
  private saloonLeaf(nm: string, g: THREE.BufferGeometry, m: THREE.Material) {
    let d = this.doors.find((x) => x.id === 'saloon');
    if (!d) { d = { id: 'saloon', name: 'saloon doors', centre: new THREE.Vector3(0, 7.5, 8.13), t: 0, open: false, kind: 'swing', leaves: [], box: new THREE.Box3(new THREE.Vector3(-1.15, 6.54, 8.05), new THREE.Vector3(1.15, 8.7, 8.2)) }; this.doors.push(d); for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(s * 1.16, 0, 8.14); this.root.add(o); d.leaves.push({ o, from: 0, to: s * 1.62 }); } }
    const s = nm.includes('_L__') ? 0 : 1; g.translate(s ? -1.16 : 1.16, 0, -8.14); const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; d.leaves[s].o.add(mesh);
  }
  private builtDoors() {
    const slide = (id: string, name: string, c: [number, number, number], axis: 'x' | 'z', leaves: { at: number; w: number; to: number }[], h: number, glass: boolean) => {
      const d: Door = { id, name, centre: new THREE.Vector3(...c), t: 0, open: false, kind: 'slide', leaves: [], box: new THREE.Box3() };
      for (const l of leaves) { const k = new Kit(glass ? 0.3 : 0), w = l.w; if (glass) { k.box('glass', [0, 0, 0], [w - 0.06, h - 0.08, 0.012], { r: 0 }); for (const s of [-1, 1]) { k.box('steel', [s * (w / 2 - 0.022), 0, 0], [0.044, h, 0.045], { r: 0.004 }); k.box('steel', [0, s * (h / 2 - 0.022), 0], [w, 0.044, 0.045], { r: 0.004, grain: 'x' }); } } else { k.box('walnut', [0, 0, 0], [w, h, 0.045], { r: 0.004 }); k.box('bronze', [0, -h / 2 + 0.06, 0], [w - 0.02, 0.1, 0.05], { r: 0.002 }); }
        const hx = (l.to > l.at ? -1 : 1) * (w / 2 - 0.09); for (const s of [-1, 1]) k.box('steel', [hx, 0.02, s * 0.045], [0.02, 0.42, 0.02], { r: 0.008 });
        const o = k.build(this.mats, `door-${id}`); o.position.set(...c); if (axis === 'z') o.rotation.y = Math.PI / 2; o.position[axis] = l.at; this.root.add(o); d.leaves.push({ o, from: l.at, to: l.to }); }
      const lo = Math.min(...leaves.map((l) => l.at - l.w / 2)), hi = Math.max(...leaves.map((l) => l.at + l.w / 2));
      d.box.min.set(axis === 'x' ? lo : c[0] - 0.08, c[1] - h / 2, axis === 'z' ? lo : c[2] - 0.08); d.box.max.set(axis === 'x' ? hi : c[0] + 0.08, c[1] + h / 2, axis === 'z' ? hi : c[2] + 0.08); this.doors.push(d);
    };
    slide('main', 'lounge doors', [0, 4.7, 23.28], 'x', [{ at: -0.7, w: 1.4, to: -2.1 }, { at: 0.7, w: 1.4, to: 2.1 }], 2.44, true);
    slide('bridge', 'bridge door', [0, 7.62, -8.58], 'x', [{ at: 0, w: 1.36, to: 1.38 }], 2.14, false);
    slide('wing-s', 'bridge wing door', [3.78, 7.59, -9.5], 'z', [{ at: -9.5, w: 0.9, to: -8.62 }], 2.06, true);
    slide('wing-p', 'bridge wing door', [-3.78, 7.59, -9.5], 'z', [{ at: -9.5, w: 0.9, to: -8.62 }], 2.06, true);
    slide('terrace-s', 'terrace door', [1.835, 10.23, -4.5], 'x', [{ at: 1.835, w: 0.81, to: 2.68 }], 1.99, true);
    slide('terrace-p', 'terrace door', [-1.835, 10.23, -4.5], 'x', [{ at: -1.835, w: 0.81, to: -2.68 }], 1.99, true);
  }
  /** Parts a real yacht has that the model left out: running gear, rudders, stabilisers, scanner, lights. */
  private gear() {
    for (const s of [1, -1]) {
      const p = new THREE.Group(), k = new Kit(0.1); k.add('bronze', new THREE.SphereGeometry(0.24, 20, 14).scale(1, 1, 1.5)); for (let i = 0; i < 5; i++) { const g = new THREE.PlaneGeometry(0.62, 1.02, 6, 10), v = g.attributes.position; for (let n = 0; n < v.count; n++) { const y = v.getY(n) + 0.66, f = (y - 0.15) / 1.02, x = v.getX(n) * (0.45 + 1.05 * Math.sin(Math.PI * Math.min(1, f * 0.82 + 0.1))), a = s * (1.05 - f * 0.62); v.setXYZ(n, x * Math.cos(a) + f * f * 0.22 * s, y, x * Math.sin(a)); } g.computeVertexNormals(); g.rotateZ((i / 5) * Math.PI * 2); k.add('bronze', g); }
      p.add(k.build(this.mats, 'prop')); p.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).side = THREE.DoubleSide; }); p.position.set(s * 3.1, -1.62, 35.2); this.root.add(p); this.props.push(p);
      const r = new THREE.Group(), q = new Kit(0.1); q.box('matte', [0, -0.85, 0.15], [0.16, 1.7, 1.15], { r: 0.07 }); r.add(q.build(this.mats, 'rudder')); r.position.set(s * 3.1, -0.9, 36.9); this.root.add(r); this.rudders.push(r);
      const f = new Kit(0.1); f.cyl('steel', [s * 3.1, -1.5, 31], 0.085, 0.085, 8.4, { rx: Math.PI / 2 - 0.02 }); f.box('matte', [s * 3.1, -1.35, 33.9], [0.1, 0.8, 0.45], { r: 0.04 }); f.box('matte', [s * 7.9, -1.7, 4], [1.7, 0.12, 1.5], { r: 0.055, rz: s * -0.45 }); this.root.add(f.build(this.mats, 'shaft'));
    }
    const sc = new Kit(0.9); sc.box('paint', [0, 0.12, 0], [2.3, 0.11, 0.17], { r: 0.05 }); sc.cyl('paint', [0, 0, 0], 0.13, 0.11, 0.2); this.scanner = sc.build(this.mats, 'scanner'); this.scanner.position.set(0, 14.62, 2.9); this.root.add(this.scanner);
    const light = (c: string, p: [number, number, number], r = 0.07) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c) }); m.userData.c = new THREE.Color(c); const o = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); o.position.set(...p); this.root.add(o); this.navLights.push(m); };
    light('#ff2a1a', [-4.72, 9.05, -9.6]); light('#23ff6a', [4.72, 9.05, -9.6]); light('#ffffff', [0, 18.7, 6.6]); light('#ffffff', [0, 6.1, 38.0], 0.05);
    // flush lights round the landing circle
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; light('#fff0d0', [Math.cos(a) * 3.15, 7.345, 32.1 + Math.sin(a) * 3.15], 0.035); }
  }
  private decals() {
    const sign = (w: number, h: number, size: number, color: string, sub?: string) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round((1024 * h) / w); const g = c.getContext('2d')!; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${size}px Forum, "Times New Roman", serif`; (g as unknown as { letterSpacing: string }).letterSpacing = `${size * 0.22}px`; g.fillText('AUREL', 512 + size * 0.11, c.height * (sub ? 0.4 : 0.52)); if (sub) { g.font = `400 ${size * 0.26}px Forum, serif`; g.fillText(sub, 512, c.height * 0.84); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const put = (t: THREE.Texture, w: number, h: number, p: [number, number, number], ry: number, rx = 0) => { const g = new THREE.PlaneGeometry(w, h); setSky(g, 0.8); const m = aboard(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.3, metalness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(rx, ry, 0, 'YXZ'); o.renderOrder = 1; o.receiveShadow = true; this.root.add(o); };
    const fonts = (document as Document & { fonts: FontFaceSet }).fonts; void fonts.load('400 100px Forum').catch(() => null);
    put(sign(3.2, 0.8, 190, '#2a2c30'), 3.2, 0.8, [6.52, 9.02 - 0.55, 12.4], Math.PI / 2); put(sign(3.2, 0.8, 190, '#2a2c30'), 3.2, 0.8, [-6.52, 9.02 - 0.55, 12.4], -Math.PI / 2);
    put(sign(3.4, 0.9, 200, '#d9c9a4', 'VALLETTA'), 3.4, 0.9, [0, 0.62, 39.66], 0, 0.1);
  }
  private makeEnsign(g: THREE.BufferGeometry) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d')!; x.fillStyle = '#0d1c3c'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#d8b878'; x.lineWidth = 9; x.beginPath(); x.arc(256, 190, 78, Math.PI, 0); x.stroke(); x.fillStyle = '#d8b878'; x.fillRect(96, 196, 320, 7); x.fillRect(136, 220, 240, 5); x.fillRect(176, 241, 160, 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.PlaneGeometry(2.0, 1.25, 24, 12).translate(1.0, 0, 0); setSky(geo, 0.9); void g;
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }); aboard(m); const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.uniforms.uFlagT = this.flagT; s.uniforms.uFlagW = this.flagW; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uFlagT;uniform float uFlagW;void main() {').replace('#include <begin_vertex>', `#include <begin_vertex>\n{float fx=position.x;transformed.z+=sin(fx*3.4-uFlagT*(3.+uFlagW*4.))*.13*fx*(.5+uFlagW);transformed.z+=sin(fx*7.+position.y*2.-uFlagT*9.)*.03*fx;transformed.y-=fx*fx*.22*(1.-uFlagW);transformed.x*=.86+.12*uFlagW;}`); }; m.customProgramCacheKey = () => 'ensign';
    this.ensign = new THREE.Mesh(geo, m); this.ensign.castShadow = true; this.ensign.position.set(0.02, 10.15, 19.0); this.ensign.rotation.y = -Math.PI / 2; this.root.add(this.ensign);
  }
  private flagT = { value: 0 }; private flagW = { value: 0.5 };
  /** Engine room, seen when the hull turns transparent. */
  private buildMachinery() {
    const k = new Kit(0.75);
    for (const s of [1, -1]) k.at([s * 3.1, -0.55, 22.5], 0, () => {
      k.box('engine', [0, 0.35, 0], [1.25, 1.0, 4.0], { r: 0.06 }); k.box('machinery', [0, -0.32, 0], [1.45, 0.35, 4.3], { r: 0.03 });
      for (let i = 0; i < 8; i++) for (const q of [-1, 1]) { k.box('engine', [q * 0.42, 1.02, -1.62 + i * 0.46], [0.46, 0.42, 0.38], { r: 0.04, rz: q * -0.38 }); k.tube('machinery', [[q * 0.2, 1.0, -1.62 + i * 0.46], [q * 0.12, 1.3, -1.62 + i * 0.46], [0, 1.34, -1.5 + i * 0.44]], 0.045, 8); }
      k.cyl('steel', [0, 1.38, 0], 0.17, 0.17, 3.9, { rx: Math.PI / 2 }); for (const z of [-2.1, 2.1]) { k.add('steel', new THREE.TorusGeometry(0.3, 0.12, 12, 28), [0.32, 1.15, z], { ry: 0.4 }); k.cyl('steel', [-0.3, 1.15, z], 0.24, 0.3, 0.4, { rx: Math.PI / 2 }); }
      k.cyl('machinery', [0, 0.1, 2.6], 0.55, 0.62, 1.0, { rx: Math.PI / 2 }); k.box('machinery', [0, 0.0, 3.5], [1.1, 1.1, 0.95], { r: 0.08 }); k.cyl('steel', [0, -0.72, 6.8], 0.1, 0.1, 6, { rx: Math.PI / 2 - 0.03 });
      k.tube('steel', [[0, 1.4, 0.4], [0, 2.0, 0.6], [s * 1.6, 2.1, 1.6], [s * 3.2, 1.6, 2.0]], 0.15, 20);
    });
    for (const s of [1, -1]) k.at([s * 2.2, -0.6, 16.2], 0, () => { k.box('engine', [0, 0.35, 0], [1.2, 1.25, 2.9], { r: 0.05 }); for (let i = 0; i < 9; i++) k.box('machinery', [s * 0.61, 0.35, -1 + i * 0.25], [0.02, 0.8, 0.12], { r: 0 }); k.box('machinery', [0, -0.38, 0], [1.3, 0.25, 3.1], { r: 0.03 }); });
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) k.box('steel', [s * 3.3, -0.7, 9.6 - i * 4.4], [4.0, 1.5, 3.8], { r: 0.12 });
    k.box('navy', [0, -0.5, -7.5], [5.4, 1.6, 3.2], { r: 0.1 }); // battery bank
    for (let i = 0; i < 6; i++) k.box('lamp', [-2.3 + i * 0.92, 0.1, -5.89], [0.3, 0.03, 0.01], { r: 0 });
    k.cyl('steel', [0, -0.9, -22.2], 0.42, 0.42, 5.4, { rz: Math.PI / 2 }); k.at([0, -0.9, -22.2], Math.PI / 2, () => { for (let i = 0; i < 4; i++) k.box('bronze', [0, 0, 0], [0.7, 0.16, 0.03], { rz: (i * Math.PI) / 4, ry: 0.3 }); }); // bow thruster
    this.machinery = k.build(this.mats, 'machinery', false); this.machinery.visible = false; this.root.add(this.machinery);
  }

  /** Leaves only the outline of the yacht and her machinery. */
  ghost(on: boolean) { if (on === this.ghosted) return; this.ghosted = on; const keep = new Set<THREE.Object3D>([this.machinery, ...this.props, ...this.rudders]); for (const o of this.root.children) { if (keep.has(o) || o === this.interior || /^(shaft|model:(hull|paint|teak|glass|rail))$/.test(o.name)) continue; if (on) { o.userData.was = o.visible; o.visible = false; } else o.visible = o.userData.was ?? true; } }
  private ghosted = false;

  setBlinds(g: string[], down: boolean) { for (const k of g) this.blinds[k]?.forEach((m) => (m.visible = down)); }
  toggleDoor(id: string, open?: boolean) { const d = this.doors.find((x) => x.id === id); if (d) d.open = open ?? !d.open; }

  update(dt: number, s: { time: number; rpm: [number, number]; rudder: number; throttle: [number, number]; windKn: number; telemetry: Telemetry; near: boolean; night: number; xray: number }) {
    this.root.updateMatrixWorld(); this.inv.copy(this.root.matrixWorld).invert(); shipU.uShipInv.value.copy(this.inv); shipU.uShipRot.value.setFromMatrix4(this.inv);
    this.reflect.matrix.copy(this.root.matrixWorld); this.reflect.matrixWorldNeedsUpdate = true;
    for (const d of this.doors) { const goal = d.open ? 1 : 0; d.t += Math.sign(goal - d.t) * Math.min(Math.abs(goal - d.t), dt / (d.kind === 'swing' ? 1.1 : 0.85)); const e = d.t * d.t * (3 - 2 * d.t); for (const l of d.leaves) { const v = l.from + (l.to - l.from) * e; if (d.kind === 'swing') l.o.rotation.y = v; else if (/wing/.test(d.id)) l.o.position.z = v; else l.o.position.x = v; } }
    this.props.forEach((p, i) => (p.rotation.z += (i ? -1 : 1) * (s.rpm[i ? 0 : 1] / 60) * 6.283 * dt * 0.28));
    this.rudders.forEach((r) => (r.rotation.y = s.rudder));
    this.wheel.rotation.z = -s.rudder * 4.2; this.levers.forEach((l, i) => (l.rotation.x = -0.15 - s.throttle[i] * 0.75));
    this.scanner.rotation.y += dt * 2.5; this.flagT.value = s.time; this.flagW.value = Math.min(1, s.windKn / 20);
    if (s.near) this.screens.update(s.telemetry, dt);
    this.navLights.forEach((m) => m.color.copy(m.userData.c).multiplyScalar(0.12 + s.night * 7));
    this.machinery.visible = s.xray > 0.02;
  }
  dispose() { this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.mats.dispose(); this.screens.dispose(); }
}

/** World-space copy with plain float attributes, and baked occlusion moved off the colour channel. */
function flatten(n: THREE.Mesh) {
  const s = n.geometry as THREE.BufferGeometry, g = new THREE.BufferGeometry(), f = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, size: number) => { const o = new Float32Array(a.count * size); for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) o[i * size + k] = a.getComponent(i, k); return new THREE.BufferAttribute(o, size); };
  g.setAttribute('position', f(s.attributes.position, 3)); if (s.attributes.normal) g.setAttribute('normal', f(s.attributes.normal, 3)); g.setAttribute('uv', s.attributes.uv ? f(s.attributes.uv, 2) : new THREE.BufferAttribute(new Float32Array(s.attributes.position.count * 2), 2));
  setSky(g, (s.attributes.color as THREE.BufferAttribute) ?? 0.5); if (s.index) g.setIndex(new THREE.BufferAttribute(new Uint32Array(s.index.array), 1)); g.applyMatrix4(n.matrixWorld); return g;
}
export { DECK };
