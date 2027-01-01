import type { World } from './world';
import { rig, useStore } from '../store';
/** The running world, for buttons and timelines outside the canvas. */
let world: World | null = null; const waiting = new Set<(w: World) => void>();
export const getWorld = () => world;
export function setWorld(w: World | null) { world = w; if (typeof window !== 'undefined' && w) if (process.env.NODE_ENV === 'development' || /[?&]debug/.test(location.search)) Object.assign(window, { __aurel: w, __rig: rig, __store: useStore }); if (w) { waiting.forEach((f) => f(w)); waiting.clear(); } }
export function whenWorld(f: (w: World) => void) { if (world) { f(world); return () => {}; } waiting.add(f); return () => { waiting.delete(f); }; }
