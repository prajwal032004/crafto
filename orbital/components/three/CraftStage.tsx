'use client';
import { BASE } from '@/lib/base';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, PerformanceMonitor, useGLTF, useProgress } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import type { OrbitControls as Orbit } from 'three-stdlib';
import type { Light, Pose, StageProps, V3 } from '@/lib/stage';

const FOV = 28, SIZE = 10, HIDDEN = new Set(['exhaust']);
const url = (id: string, lite?: boolean) => `${BASE}/models/${id}${lite ? '-lite' : ''}.glb`;
const TMP = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() };
type Boxes = { all: THREE.Box3; get: (p: Pose) => THREE.Box3 };
type Shot = { dir: THREE.Vector3; target: THREE.Vector3; dist: number; shift: [number, number] };

/** Turns a pose into a camera placement by projecting the framed box onto the view plane. */
function solve(pose: Pose, boxes: Boxes, aspect: number): Shot {
  const p: Pose = aspect < 0.9 && pose.m ? { ...pose, ...pose.m } : pose;
  const box = boxes.get(p), target = box.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(...p.dir).normalize();
  const right = TMP.a.crossVectors(THREE.Object3D.DEFAULT_UP, dir).normalize(), up = TMP.b.crossVectors(dir, right), h = TMP.c.copy(box.max).sub(box.min).multiplyScalar(0.5);
  const ext = (v: THREE.Vector3) => Math.abs(v.x) * h.x + Math.abs(v.y) * h.y + Math.abs(v.z) * h.z, t = Math.tan((FOV * Math.PI) / 360), [aw, ah] = p.area ?? [1, 1];
  const dist = Math.max(ext(up) / (t * ah), ext(right) / (t * aspect * aw)) * (p.fit ?? 1.15) + ext(dir);
  return { dir, target, dist, shift: p.shift ?? [0, 0] };
}

function Model({ craft, lite, orient, parts, active, onHover, onPick, onBoxes, onReady }: StageProps & { onBoxes: (b: Boxes) => void }) {
  const gltf = useGLTF(url(craft, lite), false, true), [over, setOver] = useState<string | null>(null), invert = useMemo(() => { const m = new Map<string, string>(); for (const [id, names] of Object.entries(parts ?? {})) for (const n of names) m.set(n, id); return m; }, [parts]);
  const { root, mats } = useMemo(() => {
    const root = gltf.scene.clone(true), mats = new Map<string, THREE.MeshStandardMaterial[]>();
    for (const c of [...root.children]) {
      if (HIDDEN.has(c.name)) { root.remove(c); continue; }
      const own = new Map<THREE.Material, THREE.MeshStandardMaterial>();
      c.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.userData.part = c.name; const src = m.material as THREE.MeshStandardMaterial; if (!own.has(src)) { const k = src.clone(); k.userData.glow = 0; own.set(src, k); } m.material = own.get(src)!; for (const t of [src.map, src.normalMap, src.roughnessMap]) if (t) t.anisotropy = 8; });
      mats.set(c.name, [...own.values()]);
    }
    return { root, mats };
  }, [gltf]);
  const fit = useMemo(() => { const b = new THREE.Box3().setFromObject(root), s = SIZE / Math.max(...b.getSize(new THREE.Vector3()).toArray()), c = b.getCenter(new THREE.Vector3()).multiplyScalar(-s); return { s, c }; }, [root]);
  const group = useRef<THREE.Group>(null);
  useEffect(() => {
    const g = group.current!; g.updateWorldMatrix(true, true); const by = new Map<string, THREE.Box3>(); for (const c of root.children) by.set(c.name, new THREE.Box3().setFromObject(c));
    const all = new THREE.Box3(); by.forEach((b) => all.union(b));
    onBoxes({ all, get: (p) => { const names = p.part ? (Array.isArray(p.part) ? p.part : parts?.[p.part] ?? [p.part]) : []; const b = new THREE.Box3(); for (const n of names) { const q = by.get(n); if (q) b.union(q); } if (b.isEmpty()) b.copy(all);
      if (p.at) { const s = b.getSize(new THREE.Vector3()), c = new THREE.Vector3(b.min.x + s.x * p.at[0], b.min.y + s.y * p.at[1], b.min.z + s.z * p.at[2]); return new THREE.Box3().setFromCenterAndSize(c, new THREE.Vector3().setScalar(Math.max(s.x, s.y, s.z) * 0.22)); } return b; } });
    const id = requestAnimationFrame(() => requestAnimationFrame(() => onReady?.())); return () => cancelAnimationFrame(id);
  }, [root, fit, orient, parts]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => { for (const [name, list] of mats) { const id = invert.get(name), want = id && (id === active ? 0.17 : id === over ? 0.12 : 0); for (const m of list) { const g = THREE.MathUtils.damp(m.userData.glow as number, want || 0, 7, Math.min(dt, 0.05)); if (Math.abs(g - (m.userData.glow as number)) > 1e-4 || g > 1e-3) { m.userData.glow = g; m.emissive.set('#3f86ff'); m.emissiveIntensity = g; } } } });
  const hit = (e: ThreeEvent<PointerEvent | MouseEvent>) => invert.get(e.object.userData.part as string) ?? null, live = !!onPick && invert.size > 0;
  const hover = (id: string | null) => { if (id !== over) { setOver(id); onHover?.(id); document.body.style.cursor = id ? 'pointer' : ''; } };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);
  return (
    <group ref={group} rotation={orient ?? [0, 0, 0]}>
      <primitive object={root} scale={fit.s} position={fit.c}
        onPointerMove={live ? (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (e.pointerType === 'mouse') hover(hit(e)); } : undefined} onPointerOut={live ? () => hover(null) : undefined}
        onClick={live ? (e: ThreeEvent<MouseEvent>) => { if (e.delta > 4) return; e.stopPropagation(); onPick!(hit(e)); } : undefined} />
    </group>
  );
}

function Rig({ boxes, poses, progress, focus, spin, wheel, touch = 'page', spots, spotEls, api }: StageProps & { boxes: Boxes }) {
  const { camera, size, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, ctl = useRef<Orbit>(null), aspect = size.width / size.height, calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const shots = useMemo(() => poses.map((p) => solve(p, boxes, aspect)), [poses, boxes, aspect]), now = useRef<Shot | null>(null), ptr = useRef([0, 0]), turn = useRef(0), busy = useRef(false);
  const place = (s: Shot) => { cam.position.copy(s.dir).multiplyScalar(s.dist).add(s.target); cam.lookAt(s.target); shift(s.shift); };
  const shift = (s: [number, number]) => { if (s[0] || s[1]) cam.setViewOffset(size.width, size.height, -s[0] * size.width, s[1] * size.height, size.width, size.height); else cam.clearViewOffset(); };
  // visitor in control
  const go = (pose: Pose, quick = false) => {
    const c = ctl.current; if (!c) return; const to = solve(pose, boxes, aspect), from = new THREE.Spherical().setFromVector3(TMP.a.copy(cam.position).sub(c.target)), end = new THREE.Spherical().setFromVector3(TMP.b.copy(to.dir).multiplyScalar(to.dist)), t0 = c.target.clone(), k = { v: 0 };
    let dth = end.theta - from.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); busy.current = true; gsap.killTweensOf(now);
    gsap.to(k, { v: 1, duration: quick || calm ? 0.001 : 1.5, ease: 'power3.inOut', onUpdate: () => { const s = new THREE.Spherical(from.radius * Math.pow(end.radius / from.radius, k.v), from.phi + (end.phi - from.phi) * k.v, from.theta + dth * k.v); c.target.lerpVectors(t0, to.target, k.v); cam.position.setFromSpherical(s).add(c.target); c.update(); }, onComplete: () => { busy.current = false; } });
  };
  const home = shots[0], R = home.dist;
  useEffect(() => { if (progress) return; place(home); ctl.current?.target.copy(home.target); ctl.current?.update(); }, [boxes, aspect]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef(true); useEffect(() => { if (progress) return; if (first.current) { first.current = false; if (!focus) return; } go(focus ?? poses[0]); }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (api) api.current = { reset: () => go(poses[0]), turn: (x, y) => { const c = ctl.current; if (!c) return; const s = new THREE.Spherical().setFromVector3(TMP.a.copy(cam.position).sub(c.target)), k = { v: 0 }, t = s.theta, p = s.phi; gsap.to(k, { v: 1, duration: calm ? 0.001 : 0.45, ease: 'power2.out', onUpdate: () => { s.theta = t + x * k.v; s.phi = THREE.MathUtils.clamp(p + y * k.v, 0.08, 3.06); cam.position.setFromSpherical(s).add(c.target); c.update(); } }); }, zoom: (f) => { const c = ctl.current; if (!c) return; const d = TMP.a.copy(cam.position).sub(c.target), r = THREE.MathUtils.clamp(d.length() * f, R * 0.08, R * 1.7), k = { r: d.length() }, n = d.clone().normalize(); gsap.to(k, { r, duration: calm ? 0.001 : 0.5, ease: 'power2.out', onUpdate: () => { cam.position.copy(c.target).addScaledVector(n, k.r); c.update(); } }); } }; });
  // A vertical swipe still scrolls the page; a sideways one turns the craft.
  useEffect(() => { gl.domElement.style.touchAction = progress ? 'auto' : touch === 'free' ? 'none' : 'pan-y'; });
  useEffect(() => { if (!progress || calm) return; const f = (e: PointerEvent) => { if (e.pointerType === 'mouse') ptr.current = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; }; addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f); }, [progress, calm]);
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05);
    if (progress) {
      const x = THREE.MathUtils.clamp(progress.current, 0, 1) * (shots.length - 1), i = Math.min(Math.floor(x), shots.length - 2), a = shots[Math.max(i, 0)], b = shots[Math.min(Math.max(i, 0) + 1, shots.length - 1)], f = calm ? Math.round(x - i) : THREE.MathUtils.smootherstep(x - Math.max(i, 0), 0.18, 0.82);
      const A = new THREE.Spherical().setFromVector3(a.dir), B = new THREE.Spherical().setFromVector3(b.dir); let dth = B.theta - A.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); if (!calm) turn.current += dt * 0.028;
      const sway = calm ? 0 : Math.sin(turn.current * 4) * 0.05, w = new THREE.Spherical(1, THREE.MathUtils.clamp(A.phi + (B.phi - A.phi) * f + ptr.current[1] * 0.06, 0.05, 3.09), A.theta + dth * f + sway - ptr.current[0] * 0.14);
      const want: Shot = { dir: new THREE.Vector3().setFromSpherical(w), target: a.target.clone().lerp(b.target, f), dist: a.dist * Math.pow(b.dist / a.dist, f), shift: [a.shift[0] + (b.shift[0] - a.shift[0]) * f, a.shift[1] + (b.shift[1] - a.shift[1]) * f] };
      const n = now.current; if (!n || calm) now.current = want; else { const k = 1 - Math.exp(-5 * dt); n.dir.lerp(want.dir, k).normalize(); n.target.lerp(want.target, k); n.dist += (want.dist - n.dist) * k; n.shift = [n.shift[0] + (want.shift[0] - n.shift[0]) * k, n.shift[1] + (want.shift[1] - n.shift[1]) * k]; }
      place(now.current!);
    } else ctl.current?.update();
    if (spots && spotEls) for (const s of spots) { const el = spotEls.current[s.id]; if (!el) continue; const v = boxes.get({ dir: [0, 0, 1], part: s.part, at: s.at }).getCenter(TMP.c).project(cam), on = v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.95; el.style.transform = `translate3d(${((v.x + 1) / 2) * size.width}px,${((1 - v.y) / 2) * size.height}px,0)`; el.style.visibility = on ? 'visible' : 'hidden'; }
  });
  if (progress) return null;
  return <OrbitControls ref={ctl} makeDefault enableDamping dampingFactor={0.07} enablePan={false} enableZoom={touch === 'free' || !!wheel || matchMedia('(pointer: coarse)').matches} minDistance={R * 0.08} maxDistance={R * 1.7} rotateSpeed={0.7} zoomSpeed={0.7} autoRotate={!!spin && !calm} autoRotateSpeed={0.55} />;
}

function Studio({ l, lite }: { l: Light; lite?: boolean }) {
  const sky = useMemo(() => ({ key: { value: new THREE.Color(l.keyColor) }, rim: { value: new THREE.Color(l.rimColor) }, kd: { value: new THREE.Vector3(...l.key).normalize() }, rd: { value: new THREE.Vector3(...l.rim).normalize() } }), [l]);
  return (<>
    <directionalLight position={l.key} color={l.keyColor} intensity={l.keyPower} castShadow shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={60} />
    <directionalLight position={l.rim} color={l.rimColor} intensity={l.rimPower} />
    <Environment resolution={lite ? 128 : 256} frames={1} environmentIntensity={l.env}>
      <mesh scale={60}><sphereGeometry args={[1, 32, 16]} /><shaderMaterial side={THREE.BackSide} depthWrite={false} uniforms={sky} vertexShader="varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }" fragmentShader="varying vec3 d; uniform vec3 key; uniform vec3 rim; uniform vec3 kd; uniform vec3 rd; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.018,.022,.03),vec3(.2,.24,.3),smoothstep(-.35,.9,n.y)); c+=key*(.9*pow(max(dot(n,kd),0.),3.)); c+=rim*(.5*pow(max(dot(n,rd),0.),3.)); gl_FragColor=vec4(c,1.); }" /></mesh>
      <Lightformer form="rect" intensity={6} color={l.keyColor} position={l.key.map((v) => v * 0.6) as V3} scale={[9, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.2} color={l.rimColor} position={l.rim.map((v) => v * 0.6) as V3} scale={[3, 12, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.1} color="#dfe7f2" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={0.5} color="#8fa6c4" position={[0, -3, 11]} scale={[16, 2, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[-9, 2, 5]} scale={3} target={[0, 0, 0]} />
    </Environment>
  </>);
}
function Loading({ f }: { f?: (n: number) => void }) { const p = useProgress((s) => s.progress); useEffect(() => { f?.(p); }, [p, f]); return null; }

export default function CraftStage(props: StageProps) {
  const host = useRef<HTMLDivElement>(null), [boxes, setBoxes] = useState<Boxes | null>(null), [dpr, setDpr] = useState(1), [seen, setSeen] = useState(true), lite = props.lite, cap = lite ? 1.5 : 1.75;
  useEffect(() => { setDpr(Math.min(devicePixelRatio, cap)); const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '10% 0px' }); io.observe(host.current!); return () => io.disconnect(); }, [cap]);
  return (
    <div ref={host} style={{ position: 'absolute', inset: 0 }}>
      <Canvas shadows="percentage" frameloop={seen ? 'always' : 'never'} dpr={dpr} camera={{ fov: FOV, near: 0.1, far: 400, position: [0, 0, 40] }} gl={{ antialias: !!lite, alpha: true, powerPreference: 'high-performance', toneMapping: lite ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping, toneMappingExposure: props.light.exposure }} onPointerMissed={() => props.onPick?.(null)} aria-hidden>
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.8, d * 0.8))} onIncline={() => setDpr((d) => Math.min(cap, devicePixelRatio, d * 1.15))} flipflops={4} />
        <Loading f={props.onProgress} />
        <Studio l={props.light} lite={lite} />
        <Suspense fallback={null}><Model {...props} onBoxes={setBoxes} /></Suspense>
        {boxes && <Rig {...props} boxes={boxes} />}
        {!lite && <EffectComposer multisampling={4} enableNormalPass={false}><N8AO aoRadius={0.5} intensity={2.2} distanceFalloff={0.6} quality="medium" halfRes /><Bloom mipmapBlur intensity={0.28} luminanceThreshold={1.1} luminanceSmoothing={0.3} /><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /></EffectComposer>}
      </Canvas>
    </div>
  );
}
