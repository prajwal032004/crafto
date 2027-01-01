import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
import { Env, PRESETS, type PresetName } from '../world/env';
import { Sky, skyPasses } from '../world/sky';
import { Wake, wakePasses } from '../world/wake';
import { Ocean, oceanPasses } from '../world/ocean';
import { ISLANDS, LAND_CX, LAND_CZ, LAND_SIZE, landHeight, Terrain } from '../world/terrain';
import { Birds } from '../world/birds';
import { Rain } from '../world/rain';
import { Yacht } from '../world/yacht';
import { ship as shipU, type MatName } from '../world/materials';
import { disposeSurfaces, surfacePasses } from '../gl/recipes';
import { warmPasses } from '../gl/pass';
import { updateWaves, waveHeight } from '../world/waves';
import { HELM } from '../world/interior';
import { SPEC, Vessel } from '../sim/vessel';
import { Walker } from '../sim/walker';
import { Sound } from '../sim/audio';
import { Dissolve } from '../gl/dissolve';
import { Input } from './input';
import { DECKS, HIDES, HULLS, rig, useStore, VENEERS, type Look, type Tier, type View } from '../store';

export const TIERS = {
  low: { rings: 120, segs: 104, fine: false, tex: 0.5, rich: false, shadow: 1024, refl: 0, wake: 256, land: 'low', birds: 10, dpr: 1.25, post: false, rain: 900 },
  medium: { rings: 180, segs: 150, fine: true, tex: 0.75, rich: true, shadow: 2048, refl: 0.4, wake: 384, land: 'high', birds: 22, dpr: 1.5, post: false, rain: 2200 },
  high: { rings: 260, segs: 220, fine: true, tex: 1, rich: true, shadow: 4096, refl: 0.6, wake: 512, land: 'high', birds: 34, dpr: 2, post: true, rain: 4000 },
} as const;
export interface Assets { model: THREE.Object3D; low: THREE.Object3D; collision: THREE.Object3D }

// a touch more contrast and colour than plain AgX, like a graded photograph
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('// v = agxLook(v, look);', 'color=pow(max(color,vec3(0.)),vec3(1.4));{float lk=dot(color,vec3(.2126,.7152,.0722));color=lk+(color-lk)*1.3;}');

const V = THREE.Vector3, D = THREE.MathUtils.degToRad, damp = THREE.MathUtils.damp, clamp = THREE.MathUtils.clamp, sstep = THREE.MathUtils.smoothstep;
const tick = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); requestAnimationFrame(() => c.port2.postMessage(0)); setTimeout(r, 60); });

/** Same rooms the cabin-light shader knows about. */
function inRoom(p: THREE.Vector3) { const x = Math.abs(p.x); return (p.y > 9.2 && p.y < 11.5 && p.z > -4.5 && p.z < 14.5 && x < 3.9) || (p.y > 6.5 && p.y < 9 && p.z > -19 && p.z < 18 && x < 4.8) || (p.y > 3.4 && p.y < 6.2 && p.z > -2.1 && p.z < 23.3 && x < 4.3); }

export class World {
  root = new THREE.Group(); env = new Env(); sky!: Sky; wake!: Wake; ocean!: Ocean; land!: Terrain; birds!: Birds; rain!: Rain; yacht!: Yacht; vessel = new Vessel(); walker!: Walker; sound = new Sound(); input: Input;
  private sun = new THREE.DirectionalLight('#fff', 1); private reflRT: THREE.WebGLRenderTarget | null = null; private mirror = new THREE.PerspectiveCamera(); private composer: EffectComposer | null = null; private tone: ToneMappingEffect | null = null;
  private q: (typeof TIERS)[Tier]; private inside = 0; private frames = 0; private w = 1; private h = 1; private dpr = 1; private ceiling = 2; private slow = 0; private fast = 0; private avg = 16; dead = false; autoQuality = true;
  private yawOrbit = 2.55; private pitchOrbit = 0.16; private dist = 78; private follow = 0; private air = { yaw: 0.5, h: 150 }; private shotT = 0; private shot = 0; private pos = new V(); private aim = new V(); private camReady = false; private lastHud = 0; private toastT = 0; private shadowRel = new THREE.Matrix4(); private shadowKey = ''; private xrayOn = false; private agroundWas = false; private saved: { x: number; z: number; yaw: number } | null = null;
  private melt = new Dissolve(); private shotKey = ''; private held: number[] | null = null; private heldFor = 0;
  ms = { cpu: 0 }; timings: [string, number][] = [];

  constructor(private gl: THREE.WebGLRenderer, private scene: THREE.Scene, private cam: THREE.PerspectiveCamera, private tier: Tier) { this.q = TIERS[tier]; this.input = new Input(gl.domElement); }

  /** Builds in slices so the loading screen keeps moving. */
  async build(a: Assets, say: (p: number, step: string) => void) {
    const { gl, q } = this, tell = say; say = (p, t) => { this.timings.push([t, Math.round(performance.now())]); tell(p, t); }; const stop = () => { if (this.dead) throw new Error('cancelled'); };
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.AgXToneMapping; gl.info.autoReset = false;
    gl.debug.checkShaderErrors = process.env.NODE_ENV === 'development';
    say(0.4, 'Mixing the finishes'); const warm = [...skyPasses(), ...oceanPasses(), ...wakePasses(), ...surfacePasses()]; await warmPasses(gl, warm); stop();
    say(0.56, 'Raising the sun'); await tick(); stop(); this.sky = new Sky(gl); this.applyRig(true); this.env.snap(); this.env.update(0.001); this.sky.update(this.env, 0, true);
    say(0.6, 'Filling the sea'); await tick(); stop(); this.wake = new Wake(gl, q.wake); this.ocean = new Ocean(gl, this.sky, this.wake, q);
    say(0.64, 'Charting the islands'); await tick(); stop(); this.land = new Terrain(this.sky, q.land); const o = this.ocean.uniforms; o.tLand.value = this.land.depth; o.uLandBox.value.set(LAND_CX, LAND_CZ, LAND_SIZE, 1);
    say(0.74, 'Laying the teak'); await tick(); stop(); this.yacht = new Yacht(gl, this.sky, a.model, a.low, a.collision, q); this.walker = new Walker(this.yacht.bvh, this.yacht.doors);
    say(0.88, 'Lighting the decks'); await tick(); stop(); this.birds = new Birds(this.sky, q.birds); this.rain = new Rain(q.rain);
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(q.shadow, q.shadow); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.035; s.shadow.radius = 2; s.shadow.autoUpdate = false; const c = s.shadow.camera; c.left = -43; c.right = 43; c.top = 43; c.bottom = -43; c.near = 10; c.far = 260; s.layers.enable(2);
    this.root.add(this.sky.dome, this.ocean.mesh, this.land.group, this.yacht.root, this.yacht.reflect, this.birds.mesh, this.rain.mesh, s, s.target); this.scene.add(this.root);
    if (q.refl) { this.reflRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); o.tRefl.value = this.reflRT.texture; this.mirror.layers.set(2); }
    if (q.post) { this.composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 }); this.composer.addPass(new RenderPass(this.scene, this.cam)); this.tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX }); this.composer.addPass(new EffectPass(this.cam, new BloomEffect({ intensity: 0.5, luminanceThreshold: 3.2, luminanceSmoothing: 1.5, mipmapBlur: true, radius: 0.72 }), this.tone, new VignetteEffect({ offset: 0.28, darkness: 0.42 }))); }
    this.look(useStore.getState().look); this.place(0.001);
    // warm every shader, including the see-through hull, before the curtain lifts
    say(0.93, 'Polishing'); await tick(); stop(); this.scene.environment = this.sky.environment; const main = this.composer ? this.composer.inputBuffer : null, jobs: Promise<unknown>[] = []; gl.setRenderTarget(main); this.setXray(1); jobs.push(gl.compileAsync(this.scene, this.cam)); this.setXray(0); jobs.push(gl.compileAsync(this.scene, this.cam));
    if (this.reflRT) { gl.setRenderTarget(this.reflRT); jobs.push(gl.compileAsync(this.yacht.reflect, this.mirror, this.scene)); } gl.setRenderTarget(null); await Promise.all(jobs); stop(); warm.forEach((m) => m.dispose());
    this.input.onKey = (k) => this.key(k); say(1, 'Ready');
  }

  resize(w: number, h: number, dpr: number) { this.w = w; this.h = h; this.ceiling = Math.min(dpr, this.q.dpr); this.dpr = this.ceiling; this.applySize(); }
  private applySize() { this.gl.setPixelRatio(this.dpr); this.gl.setSize(this.w, this.h, false); this.composer?.setSize(this.w, this.h, false); if (this.reflRT) this.reflRT.setSize(Math.max(2, Math.round(this.w * this.dpr * this.q.refl)), Math.max(2, Math.round(this.h * this.dpr * this.q.refl))); this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix(); }
  /** Trades resolution for frame rate, slowly enough not to be noticed. */
  private adapt(dt: number) {
    if (!this.autoQuality || dt > 0.25) return; this.avg += (dt * 1000 - this.avg) * 0.06; this.slow = this.avg > 19.5 ? this.slow + dt : 0; this.fast = this.avg < 17.4 ? this.fast + dt : 0;
    if (this.slow > 1.1 && this.dpr > 0.55) { this.ceiling = Math.max(0.55, this.dpr * 0.97); this.dpr = Math.max(0.55, this.dpr * clamp(Math.sqrt(17 / this.avg), 0.72, 0.93)); this.slow = 0; this.applySize(); }
    else if (this.fast > 7 && this.dpr < this.ceiling - 0.03) { this.dpr = Math.min(this.ceiling, this.dpr * 1.07); this.fast = 0; this.applySize(); }
  }
  get pixelRatio() { return this.dpr; } get frameMs() { return this.avg; }

  /* ---------- choices the visitor makes ---------- */
  look(l: Look) {
    const pick = <T extends { id: string; hex: string }>(a: readonly T[], id: string) => (a.find((x) => x.id === id) ?? a[0]).hex, set = (n: MatName, hex: string) => this.yacht.mats.get(n).color.set(hex);
    set('hull', pick(HULLS, l.hull)); this.yacht.reflectHull?.color.set(pick(HULLS, l.hull)); set('teak', pick(DECKS, l.deck)); set('walnut', pick(VENEERS, l.veneer)); set('saddle', pick(HIDES, l.hide));
  }
  weather(p: PresetName) { this.env.set(PRESETS[p]); }
  private setXray(x: number) { shipU.uXray.value = x; const on = x > 0.001; if (on !== this.xrayOn) { this.xrayOn = on; for (const n of ['hull', 'paint', 'teak', 'rail'] as MatName[]) { const m = this.yacht.mats.get(n); m.transparent = on; m.depthWrite = !on; m.needsUpdate = true; } } this.yacht.interior.visible = x < 0.35; this.yacht.ghost(x > 0.35); this.birds.mesh.visible = x < 0.5; }

  /* ---------- places ---------- */
  private home = { x: -60, z: 120 }; private anchored = 0;
  /** Puts the yacht at anchor off an island, side on, with the island to starboard. 0 returns her to open water. */
  private goTo(n: number) {
    this.anchored = n; const v = this.vessel; v.reset(); v.heave = v.pitch = v.roll = 0; const a = ANCHORS[n - 1];
    if (!a) { this.home = { x: -60, z: 120 }; v.u = rig.knots * 0.514; }
    else { const I = ISLANDS.find((i) => i.name === a.island)!, b = D(a.bearing), dx = Math.sin(b), dz = -Math.cos(b); v.yaw = Math.atan2(dz, -dx); let d = I.r * 0.5; const clear = (r: number) => { v.x = I.x + dx * r; v.z = I.z + dz * r; return [-40, -20, 0, 20, 40].every((l) => { const [x, z] = v.world(0, l); return landHeight(x, z) < -9; }); }; while (d < I.r * 2.2 && !clear(d)) d += 12; clear(d + a.off); this.home = { x: v.x, z: v.z }; }
    this.applyRig(true);
  }

  /* ---------- simulator ---------- */
  enterSim() { const s = useStore.getState(); this.saved = { x: this.vessel.x, z: this.vessel.z, yaw: this.vessel.yaw }; this.setXray(0); this.vessel.throttle = clamp(this.vessel.knots / SPEC.topKn, 0, 0.5); this.vessel.engine = true; this.weather(s.weather); this.walker.place(new V(0, 3.46, 25.6), 0); this.yacht.toggleDoor('main', true); this.yacht.toggleDoor('saloon', false); this.camReady = false; this.input.attach(); s.set({ mode: 'sim', view: 'eye', helm: false, paused: false, prompt: '', toast: '' }); }
  exitSim() { this.input.detach(); if (this.saved) { const d = Math.hypot(this.vessel.x - this.saved.x, this.vessel.z - this.saved.z); if (d > 900) Object.assign(this.vessel, this.saved); } this.vessel.helm = 0; this.camReady = false; useStore.getState().set({ mode: 'story', helm: false, prompt: '', toast: '' }); }
  toast(t: string, s = 3.5) { useStore.getState().set({ toast: t }); this.toastT = s; }
  view(v: View) { this.camReady = false; this.shotT = 0; useStore.getState().set({ view: v }); }
  takeHelm(on: boolean) { const s = useStore.getState(); if (on) { this.walker.place(HELM.stand, 0); this.walker.pitch = -0.1; } s.set({ helm: on, view: 'eye' }); this.camReady = false; }
  private target(): { kind: 'door' | 'helm'; id: string; text: string } | null {
    const w = this.walker; let best = 2.1, out: ReturnType<World['target']> = null; const fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw);
    for (const d of this.yacht.doors) { const dx = d.centre.x - w.pos.x, dz = d.centre.z - w.pos.z, l = Math.hypot(dx, dz); if (Math.abs(d.centre.y - w.pos.y - 1.1) > 1.2 || l > best || (l > 0.7 && (dx * fx + dz * fz) / l < 0.45)) continue; best = l; out = { kind: 'door', id: d.id, text: `${d.open ? 'Close' : 'Open'} the ${d.name}` }; }
    const h = Math.hypot(HELM.stand.x - w.pos.x, HELM.stand.z - w.pos.z); if (Math.abs(HELM.stand.y - w.pos.y) < 1 && h < 1.9 && h < best + 0.6) out = { kind: 'helm', id: 'helm', text: 'Take the helm' }; return out;
  }
  act() { const s = useStore.getState(); if (s.helm) { this.takeHelm(false); return; } if (s.view !== 'eye') { this.view('eye'); return; } const t = this.target(); if (!t) return; if (t.kind === 'helm') this.takeHelm(true); else this.yacht.toggleDoor(t.id); }
  engineKey() { this.vessel.toggleEngine(); this.toast(this.vessel.engine ? 'Engines starting' : 'Engines stopped'); }
  blinds() { const down = !this.yacht.blinds.main?.[0]?.visible; this.yacht.setBlinds(['main', 'sky', 'deck'], down); this.toast(down ? 'Blinds lowered' : 'Blinds raised'); }
  lights() { rig.cabin = rig.cabin > 0.5 ? 0.12 : 1; this.toast(rig.cabin > 0.5 ? 'Cabin lights up' : 'Cabin lights dimmed'); }
  private key(k: string) { const s = useStore.getState(); if (s.mode !== 'sim' || s.paused) return; const views: View[] = ['eye', 'chase', 'aerial', 'cinematic']; if (/^Digit[1-4]$/.test(k)) this.view(views[+k[5] - 1]); else if (k === 'KeyC') this.view(views[(views.indexOf(s.view) + 1) % 4]); else if (k === 'KeyE') this.act(); else if (k === 'KeyQ') this.engineKey(); else if (k === 'KeyH') { this.sound.horn(); if (!s.sound) this.toast('Turn sound on to hear the horn'); } else if (k === 'KeyB') this.blinds(); else if (k === 'KeyL') this.lights(); else if (k === 'KeyN') this.vessel.throttle = 0; else if (k === 'KeyM') { s.set({ sound: !s.sound }); } }

  private sail(dt: number) {
    const i = this.input, s = useStore.getState(), v = this.vessel, driving = s.helm || s.view !== 'eye', st = i.stick; v.braking = driving && (i.keys.has('Space') || i.keys.has('Brake'));
    const up = driving ? i.axis(['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp']) + (Math.abs(st.y) > 0.25 ? st.y : 0) : 0, turn = driving ? clamp(i.axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']) + st.x, -1, 1) : 0;
    if (up) { const was = v.throttle, next = clamp(was + up * dt * 0.34, -0.6, 1); v.throttle = was !== 0 && Math.sign(next) !== Math.sign(was) ? 0 : next; if (v.throttle === 0 && was !== 0) this.detent = 0.35; else if (was === 0 && this.detent > 0) { v.throttle = 0; } } this.detent = Math.max(0, this.detent - dt); if (v.braking) v.throttle = damp(v.throttle, 0, 2.5, dt);
    v.helm = damp(v.helm, turn, turn ? 2.2 : 3.4, dt); v.thruster = driving ? i.axis(['KeyZ'], ['KeyX']) : 0; const sub = Math.ceil(dt / 0.02); for (let n = 0; n < sub; n++) v.step(dt / sub, this.env.time, { speed: this.env.windNow, dir: D(this.env.windDirNow) });
    if (v.aground > 0 && !this.agroundWas) this.toast('Aground. Ease the throttles astern.', 5); this.agroundWas = v.aground > 0; if (Math.hypot(v.x, v.z + 700) > 7000) { v.u *= 0.98; v.yaw += dt * 0.05; this.toast('Edge of the chart. Turning back.'); }
  }
  private detent = 0;

  private simCamera(dt: number) {
    const i = this.input, s = useStore.getState(), m = i.take(), w = this.walker, c = this.cam, yr = this.yacht.root, k = 0.0021; if (s.paused) m.dx = m.dy = m.wheel = 0; let fov = 62;
    if (s.view === 'eye') {
      w.look(m.dx * k, m.dy * k);
      if (s.helm) { w.pos.copy(HELM.stand); w.vel.set(0, 0, 0); this.pos.copy(HELM.eye); }
      else { const st = i.stick; if (!w.update(dt, i.axis(['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp']) + st.y, i.axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']) + st.x, i.keys.has('ShiftLeft') || i.keys.has('ShiftRight') || Math.hypot(st.x, st.y) > 0.97)) { w.place(new V(0, 1.4, 36), 0); this.toast('Man overboard. You are back on the swim platform.', 4.5); } w.eye(this.pos, s.reduced); }
      const t = s.helm ? null : this.target(), text = s.helm ? 'Leave the helm' : (t?.text ?? ''); if (text !== s.prompt) s.set({ prompt: text });
      c.position.copy(this.pos).applyMatrix4(yr.matrixWorld); c.quaternion.copy(yr.quaternion).multiply(Q.setFromEuler(E.set(w.pitch, w.yaw, 0, 'YXZ'))); c.near = 0.06; fov = s.helm ? 66 : 64; if (c.aspect < 1) fov += 12;
    } else {
      if (s.prompt !== 'Back on board') s.set({ prompt: 'Back on board' }); const v = this.vessel, sh = yr.position; c.near = 0.5;
      if (s.view === 'chase') { this.yawOrbit -= m.dx * k; this.pitchOrbit = clamp(this.pitchOrbit + m.dy * k * 0.7, 0.02, 1.2); this.dist = clamp(this.dist * (1 + m.wheel * 0.07), 46, 190); this.follow = this.camReady ? this.follow + angle(v.yaw - this.follow) * (1 - Math.exp(-dt * 1.1)) : v.yaw; const a = this.follow + this.yawOrbit - 2.55, cp = Math.cos(this.pitchOrbit), d = this.dist * (c.aspect < 1 ? 1.5 : 1); this.aim.set(sh.x, 6 + sh.y * 0.3, sh.z); this.pos.set(Math.sin(a + 0.35) * cp, Math.sin(this.pitchOrbit), Math.cos(a + 0.35) * cp).multiplyScalar(d).add(this.aim); fov = 42; }
      else if (s.view === 'aerial') { this.air.yaw -= m.dx * k; this.air.h = clamp(this.air.h * (1 + m.wheel * 0.08) + m.dy * 0.2, 60, 420); this.aim.set(sh.x - Math.sin(v.yaw) * 14, 0, sh.z - Math.cos(v.yaw) * 14); this.pos.set(this.aim.x + Math.sin(v.yaw + this.air.yaw) * this.air.h * 0.55, this.air.h, this.aim.z + Math.cos(v.yaw + this.air.yaw) * this.air.h * 0.55); fov = 40; }
      else { this.shotT += dt; if (this.shotT > 9) { this.shotT = 0; this.shot = (this.shot + 1) % SHOTS.length; this.camReady = false; } const sh2 = SHOTS[this.shot], f = this.shotT / 9, e = f; fov = sh2.fov; const at = (p: number[][], o: THREE.Vector3) => { o.set(p[0][0] + (p[1][0] - p[0][0]) * e, p[0][1] + (p[1][1] - p[0][1]) * e, p[0][2] + (p[1][2] - p[0][2]) * e).applyAxisAngle(UP, v.yaw); o.x += sh.x; o.z += sh.z; }; at(sh2.p, this.pos); at(sh2.t, this.aim); }
      this.pos.y = Math.max(this.pos.y, waveHeight(this.pos.x, this.pos.z, this.env.time) + 1.1); if (!this.camReady || s.view === 'cinematic') this.smooth.copy(this.pos); else this.smooth.lerp(this.pos, 1 - Math.exp(-dt * 7)); c.position.copy(this.smooth); c.up.set(0, 1, 0); c.lookAt(this.aim); this.camReady = true;
    }
    c.far = 46000; c.fov = fov; c.updateProjectionMatrix();
  }
  private smooth = new V();

  private storyCamera() {
    const c = this.cam, v = this.vessel, yr = this.yacht.root, e = [rig.px, rig.py, rig.pz, rig.tx, rig.ty, rig.tz, rig.fov];
    // on a match cut the camera waits on the yacht until the old picture has nearly gone, then catches up
    if (this.held) { const t = clamp((this.heldFor - 0.7) / 1.3, 0, 1), k = t * t * t * (t * (6 * t - 15) + 10), h = this.held; if (t >= 1) this.held = null; else for (let i = 0; i < 7; i++) e[i] = h[i] + (e[i] - h[i]) * k; }
    this.eyeWas = e; const r = { px: e[0], py: e[1], pz: e[2], tx: e[3], ty: e[4], tz: e[5], fov: e[6], aboard: clamp(rig.aboard, 0, 1) }; this.pos.set(r.px, r.py, r.pz); this.aim.set(r.tx, r.ty, r.tz);
    // narrow screens step back so the yacht still fits
    const narrow = THREE.MathUtils.lerp(clamp(1.35 / c.aspect, 1, 1.9), 1, r.aboard); if (narrow > 1) this.pos.sub(this.aim).multiplyScalar(narrow).add(this.aim);
    const a = this.pos.clone().applyMatrix4(yr.matrixWorld), b = this.aim.clone().applyMatrix4(yr.matrixWorld);
    this.pos.applyAxisAngle(UP, v.yaw); this.pos.x += v.x; this.pos.z += v.z; this.aim.applyAxisAngle(UP, v.yaw); this.aim.x += v.x; this.aim.z += v.z; if (r.py > 1.2 && r.aboard < 0.5) this.pos.y = Math.max(this.pos.y, waveHeight(this.pos.x, this.pos.z, this.env.time) + 0.9);
    c.position.lerpVectors(this.pos, a, r.aboard); this.aim.lerp(b, r.aboard); c.up.set(0, 1, 0); if (r.aboard > 0) c.up.lerp(UPS.set(0, 1, 0).applyQuaternion(yr.quaternion), r.aboard).normalize(); c.lookAt(this.aim); c.near = 0.08 + 0.4 * (1 - r.aboard); c.far = 46000; c.fov = c.aspect < 1 ? THREE.MathUtils.lerp(r.fov, Math.min(r.fov * 1.25, 78), r.aboard) : r.fov; c.updateProjectionMatrix();
  }
  private applyRig(force = false) { const g = this.env.goal, r = rig; for (const k of ['sunElev', 'sunAz', 'cloud', 'haze', 'wind', 'windDir', 'rain', 'tropic'] as const) g[k] = r[k]; if (force) this.env.snap(); }

  private place(dt: number) { const s = useStore.getState(), e = this.env; if (s.mode === 'story') { if (rig.anchor !== this.anchored) this.goTo(rig.anchor); this.applyRig(); } e.update(dt, s.mode === 'story' ? 3.2 : 0.55); updateWaves(e.windNow, e.windDirNow); if (s.mode === 'story') { this.vessel.calm = s.reduced ? 0.25 : 1; this.vessel.cruise(dt, rig.knots, rig.turn, e.time); this.steerClear(dt); } else { this.vessel.calm = 1; if (!s.paused) this.sail(dt); } this.vessel.apply(this.yacht.root); this.yacht.root.updateMatrixWorld(); if (s.mode === 'story') this.storyCamera(); else this.simCamera(dt); this.cam.updateMatrixWorld(); }
  /** While the visitor reads, the yacht quietly circles in open water. */
  private steerClear(dt: number) { const v = this.vessel, h = this.home, d = Math.hypot(v.x - h.x, v.z - h.z); if (d > 420) { const to = Math.atan2(-(h.x - v.x), -(h.z - v.z)); v.yaw += clamp(angle(to - v.yaw), -1, 1) * dt * 0.022; } }

  frame(raw: number) {
    const t0 = performance.now(), s = useStore.getState(), dt = Math.min(raw, 0.05), { gl, env, cam } = this; gl.info.reset(); this.frames++; this.adapt(raw);
    this.heldFor += dt; this.cutIfNeeded(dt); this.place(dt); const v = this.vessel, yr = this.yacht.root, sin = Math.sin(v.yaw), cos = Math.cos(v.yaw), night = 1 - sstep(env.now.sunElev, -2, 6), cl = env.now.cloud, sunUp = Math.max(env.sunDir.y, 0);
    LOCAL.copy(cam.position).applyMatrix4(MI.copy(yr.matrixWorld).invert()); const indoors = inRoom(LOCAL); this.inside = damp(this.inside, indoors ? 1 : 0, 3, dt); const aboardNear = LOCAL.length() < 70;
    const level = waveHeight(cam.position.x, cam.position.z, env.time), under = cam.position.y < level - 0.02 && !indoors && LOCAL.y < 1;
    if (s.mode === 'story') { if (Math.abs(shipU.uXray.value - rig.xray) > 0.0005) this.setXray(rig.xray); for (const d of this.yacht.doors) d.open = rig.doors > 0.5; }

    this.sky.update(env, dt); this.scene.environment = this.sky.environment; const f = v.rpm.map((n) => { const a = Math.max(0, Math.abs(n) - SPEC.idleRpm) / (SPEC.maxRpm - SPEC.idleRpm); return Math.sign(n) * a; });
    this.wake.update(dt, { x: v.x, z: v.z, sin, cos, speed: v.u, propP: f[0], propS: f[1], yaw: v.r, heave: v.surfaceVel, time: env.time }); this.ocean.update(env, cam, this.h * this.dpr, { x: v.x, z: v.z, sin, cos }); const ou = this.ocean.uniforms; ou.uUnder.value = under ? 1 : 0;
    const sunI = 1 - cl * cl * 0.94, su = this.sky.uniforms; su.uBelow.value = under ? 1 : 0; const sc = su.uSunCol.value as THREE.Color, day = (0.1 + sunUp) * (1 - cl * 0.5) + 0.02; su.uBelowC.value.setRGB(0.012 + 0.03 * ou.uScatter.value.r, 0.16 + 0.35 * ou.uScatter.value.g, 0.24 + 0.4 * ou.uScatter.value.b).multiplyScalar(day * (0.6 + sc.g * 0.45));
    shipU.uUnderwater.value = under ? 1 : 0; shipU.uInside.value = this.inside; su.uStudio.value = shipU.uXray.value; const gl0 = sstep(env.sunDir.y, 0.02, 0.2) * (1 - cl) * (1 - sstep(env.sunDir.y, 0.2, 1) * 0.35) * 1.5; shipU.uGlow.value.set(sc.r * gl0, sc.g * gl0, sc.b * gl0, env.time % 1000); shipU.uSunShip.value.copy(env.sunDir).applyQuaternion(Q.copy(yr.quaternion).invert()); shipU.uDaylight.value.setRGB(sc.r * (0.1 + sunUp * 0.28) * (1 - cl * 0.5) + 0.34 * day, sc.g * (0.1 + sunUp * 0.28) * (1 - cl * 0.5) + 0.46 * day, sc.b * (0.1 + sunUp * 0.28) * (1 - cl * 0.5) + 0.66 * day).multiplyScalar(1.15);
    // the eye opens up as the day fades and again when you step indoors
    const el = env.now.sunElev, ev = el > 22 ? 0.7 : el > 4 ? THREE.MathUtils.mapLinear(el, 4, 22, 1.25, 0.7) : THREE.MathUtils.mapLinear(Math.max(el, -3), -3, 4, 3.6, 1.25), lift = 1 + this.inside * 0.42; const exposure = ev * (1 + cl * cl * 0.7) * lift * (under ? 1.5 : 1) * 2 ** rig.ev; gl.toneMappingExposure = exposure;
    shipU.uCabin.value = (0.74 * rig.cabin) / Math.max(exposure, 0.3); shipU.uDeckLight.value = (night * 0.55) / Math.max(exposure, 0.3);
    this.yacht.update(dt, { time: env.time, rpm: v.rpm, rudder: v.rudder, throttle: [v.throttle, v.throttle], windKn: (env.windNow + Math.abs(v.u) * 0.5) * 1.944, near: indoors && LOCAL.z < -8, night, xray: shipU.uXray.value, telemetry: { x: v.x, z: v.z, heading: v.heading, knots: v.knots, rpm: v.rpm, throttle: v.throttle, rudder: -v.rudder, depth: v.depth, windKn: env.windNow * 1.944, windDir: env.windDirNow, engine: v.engine, roll: v.roll, pitch: v.pitch, temp: v.temp, time: env.time } });
    this.land.update(cam.position, env.time, el); this.birds.update(env.time, yr.position, env.now.rain); this.rain.update(env.time, env.now.rain, Math.sin(D(env.windDirNow)) * env.windNow * 0.7, Math.cos(D(env.windDirNow)) * env.windNow * 0.7, shipU.uDaylight.value, indoors || under);
    this.shadows(sunI);

    gl.shadowMap.autoUpdate = true; const mirrorOn = !!this.reflRT && !under && cam.position.y < 90 && !(indoors && LOCAL.y > 3 && this.frames % 2); if (mirrorOn && this.frames > 1) this.mirrorPass(); ou.uReflOn.value = this.reflRT && !under && cam.position.y < 90 && this.frames > 1 ? 1 : 0;
    this.paint(dt);

    const w = this.walker; this.sound.update(dt, { rpm: (Math.abs(v.rpm[0]) + Math.abs(v.rpm[1])) / 2, speed: Math.abs(v.u), wind: env.windNow, rain: env.now.rain, inside: this.inside, step: s.mode === 'sim' ? w.stepFoot : 0, gulls: env.now.rain < 0.5 && night < 0.6 && aboardNear });
    if (this.toastT > 0 && (this.toastT -= dt) <= 0) s.set({ toast: '' });
    if (s.mode === 'sim' && env.time - this.lastHud > 0.1) { this.lastHud = env.time; s.set({ hud: { knots: v.knots, heading: ((((v.heading * 180) / Math.PI) % 360) + 360) % 360, rpm: (Math.abs(v.rpm[0]) + Math.abs(v.rpm[1])) / 2, throttle: v.throttle, rudder: -v.rudder / SPEC.maxRudder, depth: v.depth, wind: env.windNow * 1.944, engine: v.engine, aground: v.aground > 0, x: v.x, z: v.z, fps: 1000 / this.avg } }); }
    this.ms.cpu += (performance.now() - t0 - this.ms.cpu) * 0.05;
  }

  private paint(dt: number) { const { gl } = this; if (this.composer) this.composer.render(dt); else { gl.setRenderTarget(null); gl.clear(); gl.render(this.scene, this.cam); } this.melt.draw(gl); }
  /** A new shot: keep the picture of the old one, drawn once more exactly as it was, and dissolve out of it. */
  private cutIfNeeded(dt: number) {
    const s = useStore.getState(), key = s.mode === 'story' ? `s${rig.shot}` : `g${s.view}${s.helm}${s.view === 'cinematic' ? this.shot : ''}`; this.melt.step(dt);
    if (key === this.shotKey) return; const was = this.shotKey; this.shotKey = key; if (!was || this.frames < 3) return;
    const story = was[0] === 's' && key[0] === 's', o = this.eyeWas, n = [rig.px, rig.py, rig.pz, rig.tx, rig.ty, rig.tz, rig.fov], near = story && !!o && rig.aboard < 0.5 && Math.hypot(o[0] - n[0], o[1] - n[1], o[2] - n[2]) < 16;
    this.held = near ? o : null; this.heldFor = 0; this.paint(0); this.melt.start(this.gl, s.reduced ? 0.5 : story ? (near ? 1.5 : 1.15) : 0.6, near || s.reduced ? 0 : 0.045);
    // the light belongs to the new shot from its first frame
    if (story) { this.applyRig(true); this.inside = rig.aboard; }
  }
  private eyeWas: number[] | null = null;

  /** The shadow map is kept in the yacht's space, so it is redrawn only when the sun moves across the decks. */
  private shadows(strength: number) {
    const s = this.sun, yr = this.yacht.root, e = this.env; s.color.copy(e.sunColor); s.intensity = 10 * strength; const dir = e.sunDir.y > 0.01 ? e.sunDir : TMP.set(e.sunDir.x, 0.01, e.sunDir.z).normalize(); s.target.position.copy(yr.position).setY(yr.position.y + 5); s.position.copy(dir).multiplyScalar(130).add(s.target.position); s.updateMatrixWorld(); s.target.updateMatrixWorld();
    const rel = TMP2.copy(dir).applyQuaternion(Q.copy(yr.quaternion).invert()), moving = this.yacht.doors.some((d) => d.t > 0 && d.t < 1), key = `${Math.round(rel.x * 220)},${Math.round(rel.y * 220)},${Math.round(rel.z * 220)},${this.yacht.blinds.main?.[0]?.visible},${this.xrayOn}`;
    if (key !== this.shadowKey || moving || this.frames < 4) { this.shadowKey = key; s.shadow.needsUpdate = true; this.shadowRel.copy(yr.matrixWorld); this.pending = true; } else { if (this.pending) { this.shadowBase.copy(s.shadow.matrix).multiply(this.shadowRel); this.pending = false; } s.shadow.matrix.copy(this.shadowBase).multiply(MI.copy(yr.matrixWorld).invert()); }
  }
  private pending = false; private shadowBase = new THREE.Matrix4();

  /** Draws the light yacht from below the surface, clipped at the waterline. */
  private mirrorPass() {
    const { gl, cam, mirror: m } = this; TMP.setFromMatrixPosition(cam.matrixWorld); m.position.set(TMP.x, -TMP.y, TMP.z); cam.getWorldDirection(TMP2); TMP.add(TMP2); UPS.set(0, 1, 0).applyQuaternion(cam.quaternion); m.up.set(-UPS.x, UPS.y, -UPS.z); m.lookAt(TMP.x, -TMP.y, TMP.z); m.fov = cam.fov; m.aspect = cam.aspect; m.near = 0.3; m.far = 900; m.updateProjectionMatrix(); m.updateMatrixWorld(); m.matrixWorldInverse.copy(m.matrixWorld).invert();
    const M = this.ocean.uniforms.uReflM.value as THREE.Matrix4; M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // oblique near plane at y = 0
    PL.set(UP, -0.0).applyMatrix4(m.matrixWorldInverse); const c4 = C4.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant), p = m.projectionMatrix, q = Q4; q.x = (Math.sign(c4.x) + p.elements[8]) / p.elements[0]; q.y = (Math.sign(c4.y) + p.elements[9]) / p.elements[5]; q.z = -1; q.w = (1 + p.elements[10]) / p.elements[14]; c4.multiplyScalar(2 / c4.dot(q)); p.elements[2] = c4.x; p.elements[6] = c4.y; p.elements[10] = c4.z + 1; p.elements[14] = c4.w; m.projectionMatrixInverse.copy(p).invert();
    gl.getClearColor(CC); const ca = gl.getClearAlpha(); gl.setClearColor(0, 0); gl.setRenderTarget(this.reflRT); gl.clear(); gl.render(this.scene, m); gl.setRenderTarget(null); gl.setClearColor(CC, ca);
  }
  dispose() { this.dead = true; this.input.detach(); this.sound.dispose(); this.scene.remove(this.root); this.scene.environment = null; this.composer?.dispose(); this.melt.dispose(); this.reflRT?.dispose(); this.yacht?.dispose(); this.land?.dispose(); this.birds?.dispose(); this.rain?.dispose(); this.ocean?.dispose(); this.wake?.dispose(); this.sky?.dispose(); disposeSurfaces(); }
}
const UP = new V(0, 1, 0), UPS = new V(), TMP = new V(), TMP2 = new V(), LOCAL = new V(), MI = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), PL = new THREE.Plane(), C4 = new THREE.Vector4(), Q4 = new THREE.Vector4(), CC = new THREE.Color();
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Where the yacht lies for each destination: the side of the island she is on, and how far past safe water. */
const ANCHORS = [{ island: 'Sable Cay', bearing: 20, off: 60 }, { island: 'Marend', bearing: 120, off: 120 }, { island: 'The Needles', bearing: 140, off: 110 }, { island: 'Lys', bearing: 100, off: 70 }];
/** Automatic shots for the cinematic view: camera path, aim path, lens. Yacht space. */
const SHOTS: { p: number[][]; t: number[][]; fov: number }[] = [
  { p: [[-30, 3.2, -58], [-22, 3.2, -40]], t: [[0, 6, -10], [0, 6, 0]], fov: 36 }, { p: [[34, 11, 66], [20, 15, 58]], t: [[0, 5, 4], [0, 5, -6]], fov: 38 }, { p: [[0, 120, 46], [16, 82, 20]], t: [[0, 0, 6], [0, 0, -6]], fov: 40 }, { p: [[24, 2.6, 8], [22, 2.8, -28]], t: [[2, 5, -10], [1, 6, -24]], fov: 46 }, { p: [[-95, 24, 20], [-82, 20, -26]], t: [[0, 7, 2], [0, 7, -2]], fov: 24 }, { p: [[-11, 5, -52], [9, 6, -54]], t: [[0, 7, -18], [0, 7, -18]], fov: 32 },
];
