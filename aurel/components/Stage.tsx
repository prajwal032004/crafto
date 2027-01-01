'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PerspectiveCamera } from 'three';
import { World } from '@/lib/engine/world';
import { rig, useStore, type Tier } from '@/lib/store';
import { BASE } from '@/lib/base';
import { getWorld, setWorld } from '@/lib/engine/current';

const FILES = ['aurel', 'aurel-low', 'aurel-collision'].map((n) => `${BASE}/models/${n}.glb?v=3`);

/** Starts modest on phones and integrated graphics; the visitor can change it in the simulator menu. */
function guessTier(): Tier {
  const ask = new URLSearchParams(location.search).get('quality'); if (ask === 'low' || ask === 'medium' || ask === 'high') return ask;
  const c = document.createElement('canvas').getContext('webgl2'), ext = c?.getExtension('WEBGL_debug_renderer_info'), name = ext ? String(c!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''; c?.getExtension('WEBGL_lose_context')?.loseContext();
  if (matchMedia('(pointer: coarse)').matches || /swiftshader|llvmpipe|basic render/i.test(name)) return 'low';
  if (/RTX|RX [5-9]\d{3}|Apple M\d|GTX 1[06-9]/i.test(name)) return 'high'; return 'medium';
}

function Scene() {
  const [model, low, collision] = useGLTF(FILES, false, true);
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera), size = useThree((s) => s.size), tier = useStore((s) => s.tier);
  const world = useRef<World | null>(null), [live, setLive] = useState<World | null>(null);
  useEffect(() => {
    if (!tier) return; const set = useStore.getState().set, w = new World(gl, scene, camera as PerspectiveCamera, tier); let off = false; world.current = w;
    w.build({ model: model.scene, low: low.scene, collision: collision.scene }, (progress, step) => { if (!off) set({ progress, step }); })
      .then(() => { if (off) return; setWorld(w); setLive(w); set({ phase: 'ready' }); })
      .catch((e: unknown) => { if (off) return; console.error(e); set({ phase: 'failed', failure: e instanceof Error ? e.message : String(e) }); });
    return () => { off = true; setWorld(null); setLive(null); w.dispose(); };
  }, [tier, gl, scene, camera, model, low, collision]);
  useEffect(() => { live?.resize(size.width, size.height, window.devicePixelRatio || 1); }, [live, size]);
  // nothing is drawn while an opaque section covers the whole window
  useFrame((_, dt) => { if (!live || (!rig.active && useStore.getState().mode !== 'sim')) return; try { live.frame(dt); } catch (e) { console.error(e); if (useStore.getState().mode === 'sim') live.exitSim(); useStore.getState().set({ phase: 'failed', failure: e instanceof Error ? e.message : String(e) }); } }, 1);
  return null;
}

/** Keeps a lost or unsupported GPU from taking the page down with it. */
class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: Error) { useStore.getState().set({ phase: 'failed', failure: e.message }); }
  render() { return this.state.bad ? null : this.props.children; }
}

export default function Stage() {
  const mode = useStore((s) => s.mode), failed = useStore((s) => s.phase === 'failed');
  const [ok, setOk] = useState(false), [run, setRun] = useState(0), losses = useRef<number[]>([]);
  // drivers sometimes reset the GPU: start the 3D again, and settle for stills only if it keeps happening
  const lost = () => {
    const s = useStore.getState(), now = Date.now(); losses.current = [...losses.current.filter((t) => now - t < 120_000), now];
    if (s.mode === 'sim') getWorld()?.exitSim();
    if (losses.current.length > 2) { s.set({ phase: 'failed', failure: 'The graphics card stopped responding' }); return; }
    s.set({ phase: 'loading', progress: 0.38, step: 'Starting the 3D again', tier: losses.current.length > 1 ? 'low' : s.tier }); setTimeout(() => setRun((n) => n + 1), 600);
  };
  useEffect(() => {
    const set = useStore.getState().set; const has = !!document.createElement('canvas').getContext('webgl2');
    if (!has) { set({ phase: 'failed', failure: 'WebGL 2 is not available' }); return; }
    set({ tier: guessTier() }); setOk(true);
  }, []);
  if (failed || !ok) return null;
  return (
    <div className="stage" data-mode={mode} aria-hidden="true">
      <Guard key={run}>
        <Canvas dpr={1} flat={false} gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }} camera={{ fov: 34, near: 0.5, far: 46000 }}
          onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (gl.domElement.isConnected) lost(); })}>
          <Suspense fallback={null}><Scene /></Suspense>
        </Canvas>
      </Guard>
    </div>
  );
}
useGLTF.preload(FILES, false, true);
