'use client';
/** Phones, tablets and low-memory machines get smaller models, smaller textures and no post-processing. */
export const isLite = () => matchMedia('(max-width: 860px), (pointer: coarse)').matches || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
export const saveData = () => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
const probe = (o?: WebGLContextAttributes) => { try { const c = document.createElement('canvas').getContext('webgl2', o); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch { return false; } };
let gl: boolean | null = null, fast: boolean | null = null;
export const hasWebGL = () => (gl ??= probe());
/** False when WebGL would be drawn by the processor. Background scenes stay as stills there, and the viewers wait to be asked. */
export const hasGpu = () => (fast ??= hasWebGL() && probe({ failIfMajorPerformanceCaveat: true }));
/** Runs on the first touch, scroll or key press, or after a few seconds if nothing happens. Returns a cancel function. */
export const whenEngaged = (run: () => void, wait = 7000) => { const ev = ['pointerdown', 'touchstart', 'scroll', 'keydown'], off = () => { clearTimeout(id); ev.forEach((e) => removeEventListener(e, go)); }, go = () => { off(); run(); }, id = setTimeout(go, wait); ev.forEach((e) => addEventListener(e, go, { passive: true })); return off; };
