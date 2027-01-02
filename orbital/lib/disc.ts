/** Where the Earth sits in the hero, in pixels. The 3D camera and the loading arc both use it, so they line up exactly. */
export function disc(w: number, h: number) { if (w > 860) { const r = Math.max(h * 0.62, w * 0.34); return { x: w * 0.75, y: h * 0.14 + r, r }; } const r = Math.max(w * 0.9, h * 0.4); return { x: w * 0.64, y: h * 0.685 + r, r }; }
