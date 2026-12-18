/*
 * The shared 3D engine room for the Premium 3D websites: three.js and the loaders, plus one helper that
 * owns the renderer. It holds no look of its own. Cameras, light, models and colour belong to each brand.
 * Rebuild public/lib/three-kit.js with: npm run three
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as Buffers from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CSS3DRenderer, CSS3DObject } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { EffectComposer as Composer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass as Render } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass as Output } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";

export { THREE, Reflector, RoundedBoxGeometry, Buffers, UnrealBloomPass, CSS3DRenderer, CSS3DObject, GTAOPass, Composer, Render, Output, ShaderPass, Sky };

/** Phones and machines with few cores get smaller shadows, fewer pixels and no bloom. */
export const light = () => matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) < 5;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const manager = new THREE.LoadingManager();
const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
const files = new Map();
/** A model, fetched once however many scenes ask for it. */
export const model = (url) => { if (!files.has(url)) files.set(url, gltf.loadAsync(url)); return files.get(url); };
export const texture = async (url, colour = true) => { const t = await new THREE.TextureLoader(manager).loadAsync(url); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const hdr = async (url) => { const t = await new HDRLoader(manager).loadAsync(url); t.mapping = THREE.EquirectangularReflectionMapping; return t; };

/**
 * One canvas inside `box`. Calls `frame(seconds, delta)` only while it is on screen, and reports loading to `progress`.
 * Resolves to null when the browser has no WebGL, so the page can keep its still picture.
 */
export function stage(box, { signal, exposure = 1, shadows = true, alpha = false, tone = THREE.ACESFilmicToneMapping, fov = 35, bloom, progress } = {}) {
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" }); } catch { box.dataset.three = "none"; return null; }
  const small = light();
  renderer.debug.checkShaderErrors = false; renderer.toneMapping = tone; renderer.toneMappingExposure = exposure; renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFShadowMap;
  box.prepend(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 400);
  const self = { THREE, box, canvas, renderer, scene, camera, small, w: 0, h: 0, frame: null, resize: null, dirty: true, ready: false };
  let composer, glow;
  if (bloom && !small) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    glow = new UnrealBloomPass(new THREE.Vector2(1, 1), ...bloom); composer.addPass(new RenderPass(scene, camera)); composer.addPass(glow); composer.addPass(new OutputPass()); self.glow = glow;
  }
  let pace = 1, sharp = true, slow = 0, quick = 0, rest = 0;
  const pixels = () => {
    const { w, h } = self, full = Math.min(devicePixelRatio, small ? 1.6 : 2, Math.sqrt(3.2e6 / (w * h))), dpr = full * (sharp ? 1 : pace);
    if (renderer.getPixelRatio() !== dpr || self.sized !== `${w} ${h}`) { self.sized = `${w} ${h}`; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer?.setPixelRatio(dpr); composer?.setSize(w, h); self.dirty = true; }
  };
  const size = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; self.w = w; self.h = h; pixels();
    camera.aspect = w / h; self.w = w; self.h = h; self.wide = w / h; self.resize?.(w, h); camera.updateProjectionMatrix(); self.dirty = true;
  };
  const watch = new ResizeObserver(size); watch.observe(box); size();
  let seen = true, dead = false, last = performance.now(), time = 0, raf = 0;
  const look = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: "80px" }); look.observe(box);
  function tick(now) {
    raf = 0; if (dead || !seen || document.hidden) return;
    const gap = now - last, d = Math.min(0.05, gap / 1000); last = now; time += d;
    if (self.ready) {
      const still = self.frame?.(time, d) === false;
      if (!still) {
        rest = 0; if (gap < 250) { slow = gap > 21 ? slow + 1 : Math.max(0, slow - 0.25); quick = gap < 17.6 ? quick + 1 : 0; }
        if (slow > 10 && pace > (self.least || 0.72)) { pace = Math.max(self.least || 0.72, pace * 0.9); slow = quick = 0; } else if (quick > 240 && pace < 1) { pace = Math.min(1, pace / 0.93); quick = 0; }
        if (pace < 1 && sharp) sharp = false; pixels();
      } else if (!sharp && ++rest > 8) { sharp = true; pixels(); }
      if (!still || self.dirty) { self.dirty = false; self.draw(); }
    }
    raf = requestAnimationFrame(tick);
  }
  /** Forget slow frames that came from loading, and go back to full sharpness. */
  self.fresh = () => { pace = 1; sharp = true; slow = quick = 0; pixels(); };
  self.draw = () => (composer ? composer.render() : renderer.render(scene, camera));
  raf = requestAnimationFrame(tick);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { signal });
  manager.onProgress = (_, n, all) => progress?.(n / all);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); box.dataset.three = "none"; });
  /** Compiles shaders before the first frame, so that the reveal never stutters. */
  self.go = async () => {
    if (dead) return; let since = performance.now(); const tell = (k) => progress?.(0.7 + k * 0.28), rest = () => (performance.now() - since < 14 ? null : new Promise((r) => setTimeout(() => { since = performance.now(); r(); }))), kinds = new Map(), maps = new Set(), work = [];
    scene.traverse((o) => [].concat(o.material || []).forEach((m) => { if (!kinds.has(m)) kinds.set(m, o); Object.values(m).forEach((v) => v?.isTexture && v.image && !v.isRenderTargetTexture && maps.add(v)); }));
    // One material or picture at a time, so the page stays awake while the scene is made ready.
    // Compile for the buffer the scene is really drawn into: a post-processing target is linear and not tone mapped, so
    // shaders made for the screen would all be made a second time, all at once, on the first real frame.
    const into = self.target ?? composer?.renderTarget1 ?? null;
    for (const o of kinds.values()) { const was = renderer.getRenderTarget(); renderer.setRenderTarget(into); try { const only = o.clone(false); work.push(renderer.compileAsync(only, camera, scene)); } catch { /* it will compile as it draws */ } renderer.setRenderTarget(was); await rest(); if (dead) return; }
    let done = 0; const all = work.length + maps.size; work.forEach((w) => w.finally(() => tell(++done / all)).catch(() => {})); for (const t of maps) { if (dead) return; renderer.initTexture(t); tell(++done / all); await rest(); } await Promise.allSettled(work); if (dead) return;
    // Send every texture and mesh to the graphics card now, hidden parts included, so nothing hitches halfway down.
    const hidden = [], culled = []; scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    self.frame?.(0, 0); self.draw(); hidden.forEach((o) => (o.visible = false)); culled.forEach((o) => (o.frustumCulled = true)); self.ready = true; self.dirty = true; self.frame?.(0, 0); self.draw(); box.dataset.three = "ready"; progress?.(1); };
  const end = () => { dead = true; cancelAnimationFrame(raf); watch.disconnect(); look.disconnect(); files.clear(); scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); }); }); composer?.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); };
  signal.aborted ? end() : signal.addEventListener("abort", end, { once: true });
  return self;
}

/** An environment made from glowing panels, the way a car or a watch is lit in a photo studio. */
export function softboxes(renderer, panels, base = "#000") {
  const room = new THREE.Scene(); room.background = new THREE.Color(base);
  for (const { at, size, power = 1, colour = "#fff", look = [0, 0, 0] } of panels) { const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(...at); m.lookAt(...look); room.add(m); }
  const made = new THREE.PMREMGenerator(renderer), map = made.fromScene(room, 0.012, 0.1, 100).texture; made.dispose(); return map;
}

/** Turning by hand: drag, flick, arrow keys. Page scrolling by touch keeps working. */
export function turn(el, { signal, yaw = 0, pitch = 0, low = -0.2, high = 0.9, left = -Infinity, right = Infinity, ease = 5, onhold } = {}) {
  const s = { yaw, pitch, toYaw: yaw, toPitch: pitch, held: false, touched: false }; let from = null;
  const keep = () => { s.toPitch = Math.min(high, Math.max(low, s.toPitch)); s.toYaw = Math.min(right, Math.max(left, s.toYaw)); };
  el.style.touchAction = "pan-y"; el.style.cursor = "grab"; if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
  el.addEventListener("pointerdown", (e) => { if (e.target.closest("a,button,input,label")) return; from = [e.clientX, e.clientY]; s.held = s.touched = true; el.style.cursor = "grabbing"; el.setPointerCapture?.(e.pointerId); onhold?.(true); }, { signal });
  el.addEventListener("pointermove", (e) => { if (!from) return; s.toYaw -= (e.clientX - from[0]) * 0.0075; if (e.pointerType === "mouse") s.toPitch += (e.clientY - from[1]) * 0.005; from = [e.clientX, e.clientY]; keep(); }, { signal });
  for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => { if (!from) return; from = null; s.held = false; el.style.cursor = "grab"; onhold?.(false); }, { signal });
  el.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  el.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!k || e.target !== el) return; e.preventDefault(); s.touched = true; s.toYaw += k[0]; s.toPitch += k[1]; keep(); }, { signal });
  s.step = (d) => { const k = calm() ? 1 : 1 - Math.exp(-ease * d); s.yaw += (s.toYaw - s.yaw) * k; s.pitch += (s.toPitch - s.pitch) * k; return Math.abs(s.toYaw - s.yaw) + Math.abs(s.toPitch - s.pitch) > 1e-4; };
  return s;
}

/** A soft dark patch under something, painted once. Cheaper than a real shadow and better looking than none. */
export function patch(w, d, strength = 0.7, colour = "0,0,0") { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [0.45, 0.82], [0.7, 0.35], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(${colour},${b * strength})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; }
