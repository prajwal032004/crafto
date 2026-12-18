/* Saraab Air, home: the scroll flies one aircraft from the Gulf to runway 12 Left at DXB. */
import { THREE, turn, calm } from "/lib/three-kit.js";
import { dubai, P } from "./city.js";
import { airliner } from "./plane.js";

/* Waypoints: lat, lon, altitude (m), camera height above the aircraft (m), camera tilt from straight down (deg), dusk. */
const ROUTE = [
  [25.176, 55.05, 1400, 520, 68, 0],
  [25.152, 55.093, 900, 380, 40, 0],
  [25.1318, 55.1145, 520, 900, 22, 0],
  [25.112, 55.137, 460, 800, 16, 0],
  [25.093, 55.139, 400, 520, 14, 0.02],
  [25.0815, 55.1355, 360, 240, 16, 0.04],
  [25.0905, 55.1515, 380, 250, 12, 0.06],
  [25.116, 55.168, 380, 240, 8, 0.1],
  [25.1435, 55.1825, 420, 250, 14, 0.15],
  [25.153, 55.209, 460, 260, 10, 0.21],
  [25.176, 55.245, 620, 300, 14, 0.3],
  [25.1995, 55.2715, 1020, 290, 30, 0.4],
  [25.2205, 55.2855, 640, 280, 14, 0.52],
  [25.238, 55.2985, 480, 260, 12, 0.62],
  [25.262, 55.3005, 420, 280, 18, 0.68],
  [25.2795, 55.2985, 400, 320, 30, 0.74],
  [25.2885, 55.308, 360, 300, 42, 0.78],
  [25.2855, 55.3127, 300, 240, 50, 0.81],
  [25.2761, 55.3297, 150, 180, 54, 0.84],
  [25.2667, 55.3466, 18, 150, 56, 0.86],
  [25.2618, 55.3555, 4, 140, 58, 0.88],
  [25.2575, 55.3633, 4, 140, 58, 0.88],
];

export async function fly(box, { signal, progress }) {
  const W = await dubai(box, { signal, progress });
  if (!W) return null;
  const { S, scene, camera, setDusk, focus, aimShadows, sunDir } = W;
  const A = airliner({ small: S.small }); A.group.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(A.group);

  const pts = ROUTE.map(([lat, lon, alt]) => { const [x, z] = P(lat, lon); return new THREE.Vector3(x, alt, z); });
  const path = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
  // Samples per waypoint, so the extra columns can be read off at any point along the length.
  const lengths = path.getLengths(2000), total = lengths[lengths.length - 1];
  // Arc length of each waypoint along the curve.
  const at = pts.map((p) => { let best = 0, bd = Infinity; for (let i = 0; i <= 400; i++) { const q = path.getPointAt(i / 400); const d = q.distanceToSquared(p); if (d < bd) { bd = d; best = i / 400; } } return best; });
  at[0] = 0; at[at.length - 1] = 1;
  const column = (u, c) => { let i = 0; while (i < at.length - 2 && at[i + 1] < u) i++; const k = THREE.MathUtils.clamp((u - at[i]) / (at[i + 1] - at[i] || 1), 0, 1), s = k * k * (3 - 2 * k); return ROUTE[i][c] + (ROUTE[i + 1][c] - ROUTE[i][c]) * s; };

  // Scroll is not arc length: each chapter gets the stretch of route that passes its landmark. [scroll, waypoint index]
  const KNOTS = [[0, 0], [0.085, 1.5], [0.2, 2.9], [0.33, 5.4], [0.43, 8.0], [0.56, 10.2], [0.68, 11.0], [0.82, 15.4], [1, ROUTE.length - 1]];
  const arcOf = (w) => { const i = Math.min(at.length - 2, Math.floor(w)); return at[i] + (at[i + 1] - at[i]) * (w - i); };
  const remap = (u) => { let i = 0; while (i < KNOTS.length - 2 && KNOTS[i + 1][0] < u) i++; const [u0, w0] = KNOTS[i], [u1, w1] = KNOTS[i + 1]; return arcOf(w0 + (w1 - w0) * THREE.MathUtils.clamp((u - u0) / (u1 - u0), 0, 1)); };
  // What each chapter looks at: [scroll where it starts, lat, lon, height of its middle, radius, camera pitch in degrees].
  const LOOK = [
    [0, 25.1124, 55.139, 0, 1800, 20], [0.085, 25.112, 55.139, 0, 1700, 36], [0.2, 25.0805, 55.1403, 110, 500, 38], [0.33, 25.1412, 55.1853, 150, 140, 34],
    [0.43, 25.205, 55.2715, 120, 600, 30], [0.56, 25.1972, 55.2744, 380, 300, 24], [0.68, 25.2637, 55.2972, 0, 500, 40], [0.82, 25.2565, 55.365, 0, 1500, 16],
  ].map(([u, lat, lon, y, r, p]) => { const [x, z] = P(lat, lon); return { u, v: new THREE.Vector3(x, y, z), r, p }; });
  const mark = new THREE.Vector3(); let markR = 0, markP = 30, chapter = 0;
  const lookAtU = (u) => {
    mark.copy(LOOK[0].v); markR = LOOK[0].r; markP = LOOK[0].p; chapter = 0;
    for (let j = 1; j < LOOK.length; j++) { const w = THREE.MathUtils.smoothstep(u, LOOK[j].u - 0.025, LOOK[j].u + 0.005); if (w > 0) { mark.lerp(LOOK[j].v, w); markR += (LOOK[j].r - markR) * w; markP += (LOOK[j].p - markP) * w; } if (u >= LOOK[j].u) chapter = j; }
  };

  const hand = turn(box, { signal, yaw: 0, pitch: 0, low: -0.5, high: 0.6, left: -1.4, right: 1.4, ease: 4 });
  const view = { t: 0, want: 0, last: -1 }, still = calm();
  const pos = new THREE.Vector3(), ahead = new THREE.Vector3(), fwd = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4();
  const camPos = new THREE.Vector3(), camAim = new THREE.Vector3(), tgtPos = new THREE.Vector3(), tgtAim = new THREE.Vector3();
  let bank = 0, first = true, idle = 0;

  // Framing. `safe` is the part of the picture no text covers, in pixels of the canvas, set by the page. The aircraft is
  // kept inside it every frame: its distance is held between "readable" and "fits", then the picture is slid so the
  // aircraft's projected box sits in the middle of the safe area.
  const safe = { x: 0, y: 0, w: 1, h: 1, set: false };
  const corners = [], box3 = new THREE.Box3(), tmp = new THREE.Vector3(), shot = { x0: 0, y0: 0, x1: 0, y1: 0 };
  { const q0 = A.group.quaternion.clone(), p0 = A.group.position.clone(); A.group.quaternion.identity(); A.group.position.set(0, 0, 0); A.group.updateMatrixWorld(true); A.group.remove(A.trails);
    box3.setFromObject(A.group, true); A.group.add(A.trails); A.group.quaternion.copy(q0); A.group.position.copy(p0);
    // Points on the outline (nose, tail, wingtips, fin top, belly) fit the aircraft better than the corners of its box.
    const { min, max } = box3, cx = (min.x + max.x) / 2, cz = (min.z + max.z) / 2, cy = (min.y + max.y) / 2;
    for (const [x, y, z] of [[cx, cy, min.z], [cx, cy, max.z], [min.x, cy, cz], [max.x, cy, cz], [cx, max.y, min.z + (max.z - min.z) * 0.1], [cx, max.y, max.z - (max.z - min.z) * 0.1], [cx, min.y, cz], [min.x, cy, min.z + (max.z - min.z) * 0.35], [max.x, cy, min.z + (max.z - min.z) * 0.35], [min.x, cy, max.z - (max.z - min.z) * 0.35], [max.x, cy, max.z - (max.z - min.z) * 0.35]]) corners.push(new THREE.Vector3(x, y, z)); }
  const centre = new THREE.Vector3();
  const measure = () => {
    camera.updateMatrixWorld(); A.group.updateMatrixWorld(true);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const c of corners) { tmp.copy(c).applyMatrix4(A.group.matrixWorld).project(camera); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); }
    shot.x0 = x0; shot.x1 = x1; shot.y0 = y0; shot.y1 = y1;
  };
  const mk = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], markShot = { x: 0, y: 0, ok: false };
  const frameIt = (above, angle, pitch, toward) => {
    const W = S.renderer.domElement.clientWidth || innerWidth, H = S.renderer.domElement.clientHeight || innerHeight;
    const sf = safe.set ? safe : { x: W * 0.1, y: H * 0.15, w: W * 0.8, h: H * 0.7 };
    const tall = H > W * 1.15; camera.fov = tall ? 60 : 46;
    // Pixels per metre at distance d: f / d. Aircraft about 70 m long.
    const f = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), span = 72, room = Math.min(sf.w, sf.h);
    const near = (span * f) / (room * (tall ? 0.62 : 0.55)), far = (span * f) / (room * (tall ? 0.3 : 0.22));
    let d = THREE.MathUtils.clamp(above, near, far);
    const P0 = A.group.position, cp = Math.cos(pitch), spn = Math.sin(pitch);
    // The landmark: its middle, and a little of its spread, have to share the free area with the aircraft.
    const rr = markR * 0.3; mk[0].copy(mark); mk[1].copy(mark).add(tmp.set(rr, 0, 0)); mk[2].copy(mark).add(tmp.set(-rr, 0, 0)); mk[3].copy(mark).add(tmp.set(0, 0, rr)); mk[4].copy(mark).add(tmp.set(0, 0, -rr));
    let bx0, bx1, by0, by1, fits = false; const cap = far * 1.2;
    for (let pass = 0; pass < 7; pass++) {
      camera.position.set(P0.x + Math.sin(angle) * cp * d, P0.y + spn * d, P0.z + Math.cos(angle) * cp * d);
      centre.copy(mark).sub(P0).multiplyScalar(toward).add(P0);
      camera.up.set(0, 1, 0); camera.lookAt(centre);
      camera.near = Math.max(2, d * 0.08); camera.far = 70000; camera.updateProjectionMatrix();
      measure();
      bx0 = shot.x0; bx1 = shot.x1; by0 = shot.y0; by1 = shot.y1; markShot.ok = false;
      // Past the distance cap only the landmark's middle has to fit, so the aircraft stays readable.
      const n = d >= cap * 0.999 ? 1 : mk.length;
      for (let i = 0; i < n; i++) { tmp.copy(mk[i]).project(camera); if (tmp.z > 1 || tmp.z < -1) continue; if (i === 0) { markShot.x = tmp.x; markShot.y = tmp.y; markShot.ok = true; } bx0 = Math.min(bx0, tmp.x); bx1 = Math.max(bx1, tmp.x); by0 = Math.min(by0, tmp.y); by1 = Math.max(by1, tmp.y); }
      const pw = ((bx1 - bx0) / 2) * W, ph = ((by1 - by0) / 2) * H, over = Math.max(pw / (sf.w * 0.88), ph / (sf.h * 0.88));
      fits = over <= 1;
      if (fits || (d >= cap * 0.999 && n === 1)) break; d = Math.min(cap, d * Math.min(3, over * 1.06));
    }
    // Slide the picture so aircraft and landmark together sit in the middle of the safe area (a shift of the projection).
    const tx = ((sf.x + sf.w / 2) / W) * 2 - 1, ty = 1 - ((sf.y + sf.h / 2) / H) * 2;
    const sx = tx - (bx0 + bx1) / 2, sy = ty - (by0 + by1) / 2;
    camera.projectionMatrix.elements[8] -= sx; camera.projectionMatrix.elements[9] -= sy; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    shot.x0 += sx; shot.x1 += sx; shot.y0 += sy; shot.y1 += sy; markShot.x += sx; markShot.y += sy;
    return fits;
  };
  const bounds = () => { const W = S.renderer.domElement.clientWidth, H = S.renderer.domElement.clientHeight; return { left: ((shot.x0 + 1) / 2) * W, right: ((shot.x1 + 1) / 2) * W, top: ((1 - shot.y1) / 2) * H, bottom: ((1 - shot.y0) / 2) * H, safe: { ...safe }, chapter, mark: markShot.ok ? { x: ((markShot.x + 1) / 2) * W, y: ((1 - markShot.y) / 2) * H } : null }; };

  const place = (u, time, d) => {
    const su = THREE.MathUtils.clamp(u, 0, 1), uu = remap(su); lookAtU(su);
    path.getPointAt(uu, pos); path.getPointAt(Math.min(1, uu + 0.002), ahead);
    if (uu > 0.998) { path.getPointAt(0.996, ahead); fwd.subVectors(pos, ahead).normalize(); } else fwd.subVectors(ahead, pos).normalize();
    // Bank into turns: compare the heading now with the heading a little further on.
    const a1 = path.getTangentAt(Math.max(0, uu - 0.004)), a2 = path.getTangentAt(Math.min(1, uu + 0.004)), turnRate = Math.atan2(a1.x * a2.z - a1.z * a2.x, a1.x * a2.x + a1.z * a2.z);
    const wantBank = THREE.MathUtils.clamp(-turnRate * 9, -0.45, 0.45) * (1 - THREE.MathUtils.smoothstep(uu, 0.93, 0.97));
    bank += (wantBank - bank) * (still ? 1 : 1 - Math.exp(-3 * d));
    const bob = still ? 0 : Math.sin(time * 0.7) * 2.2 + Math.sin(time * 1.9) * 0.6;
    A.group.position.copy(pos).y += bob * (1 - THREE.MathUtils.smoothstep(uu, 0.93, 0.97));
    m.lookAt(new THREE.Vector3(), fwd.clone().negate(), up); q.setFromRotationMatrix(m);
    A.group.quaternion.copy(q); A.group.rotateZ(bank);
    // Flare: nose up a touch over the threshold.
    if (uu > 0.955) A.group.rotateX(-0.06 * THREE.MathUtils.smoothstep(uu, 0.955, 0.972) * (1 - THREE.MathUtils.smoothstep(uu, 0.975, 0.99)));
    const dusk = column(uu, 5); setDusk(dusk);
    A.step(time, d, { dusk: W.U.uDusk.value + (dusk > 0.6 ? 0.3 : 0), gearDown: uu > 0.86, load: uu > 0.97 ? 0.2 : 1, vapour: THREE.MathUtils.smoothstep(A.group.position.y, 500, 1100) * 0.9 + 0.1 * (1 - THREE.MathUtils.smoothstep(uu, 0.85, 0.9)), landing: uu > 0.8 && uu < 0.995 });

    // Camera: behind and above the aircraft, looking past it toward the chapter's landmark. Close to the landmark it
    // swings round to sit behind the aircraft instead. The visitor's hand turns and tips it.
    const yaw = hand.yaw + (still ? 0 : Math.sin(time * 0.11) * 0.05);
    const dx = mark.x - A.group.position.x, dz = mark.z - A.group.position.z, dist = Math.hypot(dx, dz), wL = THREE.MathUtils.smoothstep(dist, 500, 1400);
    const aBehind = Math.atan2(-fwd.x, -fwd.z), aAway = Math.atan2(-dx, -dz); let diff = aAway - aBehind; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const angle = aBehind + diff * wL + yaw;
    const pitch = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(markP + (1 - wL) * 22) + hand.pitch * 0.9, 0.12, 1.45);
    // If aircraft and landmark will not share the free area, face the landmark squarely, then lower the camera.
    if (!frameIt(column(uu, 3), angle, pitch, 0.5 * wL) && wL > 0.05) {
      const tries = [[aAway + yaw, pitch], [aAway + yaw, pitch * 0.75], [aAway + yaw, pitch * 0.55], [aAway + yaw, pitch * 0.4]];
      for (const [a2, p2] of tries) if (frameIt(column(uu, 3), a2, Math.max(0.12, p2), 0.5 * wL)) break;
    }
    const tiltC = Math.PI / 2 - pitch;
    // Shadows cover what the camera sees of the ground below the aircraft.
    const h = camera.position.y; camAim.copy(A.group.position).lerp(mark, 0.35 * wL).setY(0);
    focus.x = camAim.x; focus.z = camAim.z; focus.r = Math.max(600, h * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * Math.max(1.4, S.wide || 1.6) * (1 + tiltC * 1.2)); aimShadows();
    W.U.uTime.value = time;
    return uu;
  };

  S.frame = (time, d) => {
    hand.step(d);
    if (!hand.held) { hand.toYaw *= 1 - Math.min(1, d * 0.25); hand.toPitch *= 1 - Math.min(1, d * 0.25); }
    view.t += (view.want - view.t) * (still ? 1 : 1 - Math.exp(-2.2 * d));
    idle += d; place(view.t, time, d);
    return true;
  };
  place(0, 0, 0);
  const T1 = performance.now(); await S.go(); window.__saraabT && console.info('saraab go', Math.round(performance.now() - T1), 'programs', S.renderer.info.programs.length, S.renderer.info.programs.map((p) => p.name + ':' + p.cacheKey.slice(0, 60)).join(' | '));
  if (signal?.aborted) return null;
  S.fresh();
  return {
    S, W, A, path, total,
    set: (k) => { view.want = THREE.MathUtils.clamp(k, 0, 1); idle = 0; },
    jump: (k) => { view.want = view.t = THREE.MathUtils.clamp(k, 0, 1); first = true; },
    frame: (r) => { Object.assign(safe, r); safe.set = true; },
    bounds,
    read: () => { const p = A.group.position, alt = Math.max(0, p.y), spd = 150 + 140 * (1 - THREE.MathUtils.smoothstep(view.t, 0.75, 0.97)) - 120 * THREE.MathUtils.smoothstep(view.t, 0.975, 1); fwd.set(0, 0, 1).applyQuaternion(A.group.quaternion); const hdg = (Math.atan2(fwd.x, -fwd.z) * 180) / Math.PI; return { t: view.t, alt, spd, hdg: (hdg + 360) % 360 }; },
  };
}
