/* Saraab Air, home: the scroll flies one aircraft from the Gulf to runway 12 Left at DXB. */
import { THREE, turn, calm } from "/lib/three-kit.js";
import { dubai, P, LAT0, LON0, KX, KZ } from "./city.js?v=11";
import { airliner } from "./plane.js";

// Latitude, longitude, altitude, camera bearing, downward pitch, dusk.
// Bearings are continuous across north. The camera can lead the next bend
// without spinning back to look at a landmark the aircraft has just passed.
const ROUTE = [
  [25.141, 55.097, 1080, 149, 19, 0],
  [25.131, 55.119, 970, 143, 33, 0],
  [25.115, 55.133, 840, 170, 57, 0],
  [25.097, 55.130, 670, 154, 32, 0.02],
  [25.084, 55.137, 560, 87, 27, 0.05],
  [25.087, 55.154, 540, 30, 27, 0.07],
  [25.112, 55.169, 480, 26, 18, 0.10],
  [25.140, 55.182, 510, 56, 34, 0.16],
  [25.155, 55.209, 620, 62, 19, 0.22],
  [25.176, 55.245, 870, 49, 11, 0.30],
  [25.1972, 55.2744, 1050, 37, 42, 0.43],
  [25.2205, 55.2855, 780, 19, 31, 0.52],
  [25.238, 55.294, 560, -5, 24, 0.62],
  [25.258, 55.291, 440, -12, 43, 0.68],
  [25.273, 55.288, 370, 5, 26, 0.74],
  [25.282, 55.293, 320, 49, 19, 0.77],
];

// Follow the northern runway centreline in city.bin. Distances in metres
// from the start of the long central strip, in the city's local coordinates.
const bearing = Math.atan2(3072, -1872);
// Round the turn onto final with a tangent arc instead of a hairpin.
const arcX = 11124.5 - 4100 * Math.sin(bearing) - 1950 * Math.sin(bearing - Math.PI / 2);
const arcZ = -10464 + 4100 * Math.cos(bearing) + 1950 * Math.cos(bearing - Math.PI / 2);
ROUTE.push([LAT0 - (arcZ - 1950) / KZ, LON0 + arcX / KX, 270, 93, 16, .78]);
for (const [distance, altitude, pitch, dusk] of [
  [-4100, 238, 14, 0.79], [-2200, 139, 12, 0.83], [-450, 47, 10, 0.85],
  [0, 23, 9, 0.86], [370, 6.4, 7, 0.87], [1800, 6.4, 6, 0.88],
]) {
  const x = 11124.5 + distance * Math.sin(bearing), z = -10464 - distance * Math.cos(bearing);
  ROUTE.push([LAT0 - z / KZ, LON0 + x / KX, altitude, bearing * 180 / Math.PI, pitch, dusk]);
}

// Shape-preserving Hermite interpolation keeps speed continuous through
// chapter boundaries without overshooting the runway or reversing direction.
function profile(xs, ys) {
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const velocity = xs.map((_, i) => {
    const a = slopes[i - 1] ?? slopes[0], b = slopes[i] ?? a;
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return (x) => {
    let i = 0;
    while (i < xs.length - 2 && xs[i + 1] < x) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h;
    return THREE.MathUtils.lerp(ys[i], ys[i + 1], t * t * (3 - 2 * t))
      + h * t * (1 - t) * ((1 - t) * velocity[i] - t * velocity[i + 1]);
  };
}

export async function fly(box, { signal, progress }) {
  const W = await dubai(box, { signal, progress });
  if (!W) return null;
  const { S, scene, camera, setDusk, focus, aimShadows, sunDir } = W;
  const A = airliner({ small: S.small }); A.group.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(A.group);

  const pts = ROUTE.map(([lat, lon, alt]) => { const [x, z] = P(lat, lon); return new THREE.Vector3(x, alt, z); });
  const path = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
  const samples = 128;
  path.arcLengthDivisions = samples * (pts.length - 1);
  const lengths = path.getLengths(), total = lengths.at(-1);
  const at = pts.map((_, i) => lengths[i * samples] / total);
  const [altitude, direction, elevation, duskAt] = [2, 3, 4, 5].map(c => profile(at, ROUTE.map(row => row[c])));
  const remap = profile(
    [0, .085, .16, .20, .28, .33, .408, .43, .56, .65, .68, .742, .787, .826, .87, .9, .95, .976, 1],
    [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 21, 22].map(i => at[i])
  );

  const hand = turn(box, { signal, yaw: 0, pitch: 0, low: -0.5, high: 0.6, left: -1.4, right: 1.4, ease: 4 });
  const view = { t: 0, want: 0 }, still = calm();
  const pos = new THREE.Vector3(), ahead = new THREE.Vector3(), fwd = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4();
  const before = new THREE.Vector3(), after = new THREE.Vector3();
  const sample = (u, v) => {
    const k = THREE.MathUtils.clamp(u, 0, 1);
    path.getPointAt(k, v);
    v.y = altitude(k);
    return v;
  };
  let chapter = 0;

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
  const frameIt = (u, angle, pitch) => {
    const W = S.renderer.domElement.clientWidth || innerWidth, H = S.renderer.domElement.clientHeight || innerHeight;
    const sf = safe.set ? safe : { x: W * .1, y: H * .15, w: W * .8, h: H * .7 };
    camera.fov = H > W ? 55 : 43;
    const f = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const room = Math.min(sf.w, sf.h * 1.14);
    const opening = 1 - THREE.MathUtils.smoothstep(u, 0, .14);
    const arrival = THREE.MathUtils.smoothstep(u, .87, 1);
    const distance = 74 * f / (room * (.46 + .21 * opening + .11 * arrival));
    const horizontal = distance * Math.cos(pitch);
    centre.copy(A.group.position);
    camera.position.set(centre.x + Math.sin(angle) * horizontal, centre.y + distance * Math.sin(pitch), centre.z + Math.cos(angle) * horizontal);
    camera.lookAt(centre);
    camera.near = Math.max(1, distance * .04);
    camera.far = 70000;
    camera.updateProjectionMatrix();
    measure();
    // Offset the lens instead of changing the heading during a scroll.
    const tx = 2 * (sf.x + sf.w / 2) / W - 1;
    const ty = 1 - 2 * (sf.y + sf.h * (.55 + .07 * opening)) / H;
    const sx = tx - (shot.x0 + shot.x1) / 2, sy = ty - (shot.y0 + shot.y1) / 2;
    camera.projectionMatrix.elements[8] -= sx;
    camera.projectionMatrix.elements[9] -= sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    shot.x0 += sx; shot.x1 += sx; shot.y0 += sy; shot.y1 += sy;
  };
  const bounds = () => { const W = S.renderer.domElement.clientWidth, H = S.renderer.domElement.clientHeight; return { left: ((shot.x0 + 1) / 2) * W, right: ((shot.x1 + 1) / 2) * W, top: ((1 - shot.y1) / 2) * H, bottom: ((1 - shot.y0) / 2) * H, safe: { ...safe }, chapter }; };

  const place = (u, time, d) => {
    const uu = remap(u);
    chapter = [.085, .2, .33, .43, .56, .68, .82].filter(k => u >= k).length;
    sample(uu, pos);
    const width = 85 / total, bend = 480 / total;
    fwd.subVectors(sample(uu + width, ahead), sample(uu - width, before)).normalize();
    before.subVectors(pos, sample(uu - bend, before)).normalize();
    after.subVectors(sample(uu + bend, after), pos).normalize();
    const turnRate = before.x * after.z - before.z * after.x;
    const airborne = 1 - THREE.MathUtils.smoothstep(uu, at[18], at[20]);
    const bank = .43 * Math.tanh(turnRate * 3) * airborne;
    const bob = still ? 0 : Math.sin(time * .7) * .8;
    A.group.position.copy(pos).y += bob * airborne;
    m.lookAt(pos, ahead.copy(pos).sub(fwd), up);
    A.group.quaternion.setFromRotationMatrix(m);
    A.group.rotateZ(bank);
    const flare = THREE.MathUtils.smoothstep(uu, at[19], at[20]) * (1 - THREE.MathUtils.smoothstep(uu, at[20], at[21]));
    A.group.rotateX(-.095 * flare);
    const dusk = duskAt(uu);
    setDusk(dusk);
    A.step(time, d, { dusk: dusk + (dusk > .6 ? .3 : 0), gearDown: uu > at[15], load: uu > at[21] ? .2 : 1, vapour: THREE.MathUtils.smoothstep(pos.y, 400, 1050), landing: uu > at[14] && u < .995 });

    const angle = -THREE.MathUtils.degToRad(direction(uu)) + hand.yaw;
    const pitch = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(elevation(uu)) + hand.pitch * .9, .065, 1.45);
    frameIt(u, angle, pitch);
    const h = camera.position.y;
    focus.x = pos.x; focus.z = pos.z;
    focus.r = Math.max(600, h * Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * Math.max(1.4, S.wide || 1.6) * (1 + (Math.PI / 2 - pitch) * 1.2));
    aimShadows();
    W.U.uTime.value = time;
  };

  S.frame = (time, d) => {
    hand.step(d);
    if (!hand.held) { hand.toYaw *= 1 - Math.min(1, d * 0.25); hand.toPitch *= 1 - Math.min(1, d * 0.25); }
    view.t += (view.want - view.t) * (still ? 1 : 1 - Math.exp(-6 * d));
    if (Math.abs(view.t - view.want) < .0001) view.t = view.want;
    place(view.t, time, d);
    return true;
  };
  place(0, 0, 0);
  const T1 = performance.now(); await S.go(); window.__saraabT && console.info('saraab go', Math.round(performance.now() - T1), 'programs', S.renderer.info.programs.length, S.renderer.info.programs.map((p) => p.name + ':' + p.cacheKey.slice(0, 60)).join(' | '));
  if (signal?.aborted) return null;
  S.fresh();
  return {
    S, W, A, path, total,
    set: (k) => { view.want = THREE.MathUtils.clamp(k, 0, 1); },
    jump: (k) => { view.want = view.t = THREE.MathUtils.clamp(k, 0, 1); place(view.t, 0, 0); },
    frame: (r) => { Object.assign(safe, r); safe.set = true; },
    bounds,
    read: () => { const p = A.group.position, alt = Math.max(0, p.y), spd = 150 + 140 * (1 - THREE.MathUtils.smoothstep(view.t, 0.75, 0.97)) - 120 * THREE.MathUtils.smoothstep(view.t, 0.975, 1); fwd.set(0, 0, 1).applyQuaternion(A.group.quaternion); const hdg = (Math.atan2(fwd.x, -fwd.z) * 180) / Math.PI; return { t: view.t, alt, spd, hdg: (hdg + 360) % 360 }; },
  };
}
