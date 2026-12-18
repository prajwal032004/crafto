/* Saraab Air, stopover: the same Dubai, seen from a helicopter that goes where it is told. */
import { THREE, turn, calm } from "/lib/three-kit.js";
import { dubai, P, PLACES } from "./city.js";

// How to frame each place: distance from it (m), height of the point looked at, tilt from straight down (rad), compass bearing to look from.
const SHOTS = {
  khalifa: [1500, 300, 0.95, 200], fountain: [900, 40, 0.8, 170], future: [650, 40, 0.85, 120], frame: [700, 60, 0.9, 190], abra: [900, 0, 0.75, 230],
  souk: [800, 0, 0.7, 200], arab: [1000, 90, 0.95, 120], kite: [1300, 0, 0.85, 140], marina: [1600, 60, 0.8, 200], atlantis: [2600, 0, 0.6, 130],
  alserkal: [800, 0, 0.75, 150], ras: [1600, 0, 0.7, 260], palm: [5200, 0, 0.35, 150], jbr: [1400, 40, 0.85, 120], wheel: [900, 100, 0.9, 120], madinat: [900, 0, 0.8, 160], szr: [1500, 60, 0.9, 200], dxb: [3500, 0, 0.6, 300],
};

export async function explore(box, { signal, progress, start = "khalifa" }) {
  const W = await dubai(box, { signal, progress });
  if (!W) return null;
  const { S, camera, focus, aimShadows, setDusk } = W;
  const cam = { x: 0, z: 0, y: 0, dist: 2000, tilt: 0.9, bearing: 200 }, from = { ...cam }, to = { ...cam };
  let k = 1, dusk = 0, wantDusk = 0;
  const hand = turn(box, { signal, yaw: 0, pitch: 0, low: -0.6, high: 0.55, ease: 4 });
  const shot = (id) => { const p = PLACES[id], s = SHOTS[id] || [1200, 0, 0.8, 180], [x, z] = P(...p.at); return { x, z, y: s[1], dist: s[0], tilt: s[2], bearing: s[3] }; };
  Object.assign(cam, shot(start)); Object.assign(to, cam);
  // Wheel or pinch on the map zooms, but only while the map is held or focused, so the page still scrolls.
  let zoom = 1; box.addEventListener("wheel", (e) => { if (document.activeElement !== box && !hand.held) return; e.preventDefault(); zoom = Math.min(2.5, Math.max(0.35, zoom * Math.exp(e.deltaY * 0.001))); }, { signal, passive: false });

  S.frame = (t, d) => {
    hand.step(d);
    if (k < 1) { k = Math.min(1, k + d / 3.2); const e = calm() ? 1 : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, hop = Math.sin(Math.PI * k) * Math.min(3500, Math.hypot(to.x - from.x, to.z - from.z) * 0.45); for (const key of ["x", "z", "y", "dist", "tilt"]) cam[key] = from[key] + (to[key] - from[key]) * e; let db = to.bearing - from.bearing; db = ((db + 540) % 360) - 180; cam.bearing = from.bearing + db * e; cam.lift = hop; } else cam.lift = 0;
    dusk += (wantDusk - dusk) * (calm() ? 1 : Math.min(1, d * 1.2)); setDusk(dusk);
    const b = ((cam.bearing * Math.PI) / 180) + hand.yaw + (calm() ? 0 : t * 0.012), tilt = THREE.MathUtils.clamp(cam.tilt + hand.pitch, 0.05, 1.35), dist = cam.dist * zoom + cam.lift;
    camera.position.set(cam.x + Math.sin(b) * Math.sin(tilt) * dist, cam.y + Math.cos(tilt) * dist, cam.z - Math.cos(b) * Math.sin(tilt) * dist);
    camera.lookAt(cam.x, cam.y, cam.z);
    camera.near = Math.max(2, dist * 0.02); camera.far = 70000; camera.updateProjectionMatrix();
    focus.x = cam.x; focus.z = cam.z; focus.r = Math.min(6000, dist * (0.9 + tilt)); aimShadows();
    W.U.uTime.value = t;
    return true;
  };
  await S.go(); if (signal?.aborted) return null; S.fresh();
  return {
    fly(id) { if (!PLACES[id]) return; Object.assign(from, cam); Object.assign(to, shot(id)); hand.toYaw = 0; hand.toPitch = 0; zoom = 1; k = calm() ? 1 : 0; if (calm()) Object.assign(cam, to); },
    time(v) { wantDusk = v ? 1 : 0; },
  };
}
