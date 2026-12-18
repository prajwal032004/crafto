/* Saraab Air, routes: a night globe in dots, with gold arcs from Dubai. Coastlines are drawn by hand, coarse on purpose. */
import { THREE, stage, turn, calm } from "/lib/three-kit.js";

const LAND = [
  [[-17, 21], [-16, 28], [-9, 32], [-6, 36], [10, 37], [11, 33], [20, 31], [25, 32], [32, 31], [35, 28], [43, 12], [51, 12], [51, 10], [44, 1], [40, -3], [40, -10], [35, -23], [33, -26], [27, -34], [20, -35], [18, -32], [12, -18], [13, -10], [9, -1], [9, 4], [3, 6], [-8, 4], [-13, 8], [-17, 14]],
  [[35, 28], [39, 22], [43, 13], [45, 13], [52, 16], [59, 22], [56.5, 26], [56, 24.5], [54, 24], [51.5, 24.3], [50, 26], [48, 30], [44, 31], [39, 32], [35, 32]],
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 57], [5, 59], [5, 62], [14, 67], [22, 70], [30, 70], [40, 67], [44, 68], [60, 69], [60, 55], [50, 46], [40, 46], [37, 41], [29, 41], [26, 40], [23, 36], [20, 40], [14, 41], [16, 38], [12, 38], [9, 44], [3, 43], [0, 39], [-6, 36]],
  [[26, 40], [36, 36], [36, 42], [42, 41], [50, 46], [60, 55], [60, 69], [70, 73], [90, 76], [110, 77], [140, 72], [160, 70], [180, 68], [180, 62], [163, 58], [156, 51], [142, 53], [140, 46], [130, 42], [127, 38], [121, 40], [122, 31], [120, 22], [110, 21], [106, 10], [100, 13], [100, 4], [104, 1], [98, 8], [98, 16], [92, 22], [88, 22], [80, 15], [78, 8], [73, 17], [72, 22], [67, 25], [62, 25], [57, 26], [54, 27], [50, 30], [48, 30], [44, 37], [36, 36]],
  [[95, 5], [106, -6], [102, -4], [96, 3]], [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]], [[105, -6], [114, -8], [106, -7.5]], [[131, -1], [141, -3], [150, -10], [142, -9], [136, -5]], [[120, 18], [122, 18], [126, 7], [122, 7]],
  [[130, 31], [135, 34], [140, 35], [142, 40], [141, 45], [145, 44], [140, 41], [136, 37], [132, 34]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [151, -34], [146, -39], [140, -38], [135, -35], [129, -32], [115, -34], [113, -26]],
  [[173, -35], [178, -38], [174, -41], [167, -46], [171, -44]],
  [[-168, 66], [-160, 71], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 66], [-65, 60], [-77, 60], [-79, 55], [-90, 57], [-94, 60], [-82, 52], [-67, 48], [-60, 46], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 30], [-97, 27], [-97, 21], [-90, 21], [-87, 16], [-83, 10], [-78, 8], [-80, 7], [-86, 12], [-92, 14], [-105, 20], [-110, 24], [-114, 31], [-110, 23], [-117, 33], [-124, 40], [-124, 48], [-133, 57], [-150, 60], [-165, 60]],
  [[-73, 78], [-60, 82], [-30, 83], [-20, 75], [-22, 70], [-42, 60], [-50, 64], [-55, 70], [-66, 76]],
  [[-78, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-68, -52], [-74, -52], [-73, -40], [-71, -28], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-77, 4]],
  [[-5, 50], [1, 51], [2, 53], [-2, 56], [-3, 58.5], [-6, 58], [-5, 55], [-3, 54], [-4, 53], [-5, 52]], [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]], [[80, 6], [82, 7], [80, 10]], [[-24, 64], [-14, 64], [-15, 66.5], [-23, 66.5]], [[-85, 22], [-74, 20], [-78, 23]],
];
const inside = (lon, lat, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c; } return c; };
const v3 = (lat, lon, r = 1) => { const a = (lat * Math.PI) / 180, o = (lon * Math.PI) / 180; return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
const DXB = [25.25, 55.36];

export async function globe(box, { signal, progress, dests, onPick }) {
  const S = stage(box, { signal, progress, exposure: 1, fov: 30, shadows: false, bloom: [0.7, 0.6, 0.35] });
  if (!S) return null;
  const { scene, camera } = S; scene.background = new THREE.Color("#0a1416"); camera.position.set(0, 0, 4.4); camera.near = 0.1; camera.far = 50;
  const world = new THREE.Group(); scene.add(world);

  // The sea: dark, with a teal rim where the atmosphere would be.
  const sea = new THREE.Mesh(new THREE.SphereGeometry(0.995, 96, 64), new THREE.ShaderMaterial({ uniforms: {}, vertexShader: "varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - max(dot(n, v), 0.0), 3.0); vec3 c = mix(vec3(0.035, 0.085, 0.095), vec3(0.09, 0.42, 0.44), f); c += vec3(0.95, 0.6, 0.3) * pow(max(dot(n, normalize(vec3(-0.6, 0.4, 0.7))), 0.0), 18.0) * 0.08; gl_FragColor = vec4(c, 1.0); }" }));
  world.add(sea);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec3 n; varying vec3 v; void main(){ float f = pow(max(0.0, 0.72 + dot(n, v)), 5.0); gl_FragColor = vec4(vec3(0.16, 0.55, 0.56) * f * 1.4, 1.0); }" }));
  scene.add(halo);

  // Land in dots, roughly equal area.
  const pos = [], tone = [];
  for (let lat = -58; lat <= 84; lat += 1.05) { const ring = Math.max(1, Math.round(342 * Math.cos((lat * Math.PI) / 180))); for (let i = 0; i < ring; i++) { const lon = -180 + (i / ring) * 360 + (lat * 7) % 1; if (LAND.some((p) => inside(lon, lat, p))) { const v = v3(lat, lon, 1.002); pos.push(v.x, v.y, v.z); tone.push(0.55 + Math.random() * 0.45); } } }
  progress?.(0.4);
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute("tone", new THREE.Float32BufferAttribute(tone, 1));
  const dots = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSize: { value: 2.2 * Math.min(devicePixelRatio, 2) } }, vertexShader: "attribute float tone; varying float t; varying float face; uniform float uSize; void main(){ t = tone; vec4 p = modelViewMatrix * vec4(position, 1.0); face = dot(normalize(normalMatrix * position), normalize(-p.xyz)); gl_PointSize = uSize * (4.4 / -p.z); gl_Position = projectionMatrix * p; }", fragmentShader: "varying float t; varying float face; void main(){ vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(vec3(0.85, 0.75, 0.6) * t, smoothstep(-0.05, 0.25, face)); }" }));
  world.add(dots);

  // Routes.
  const home = v3(...DXB, 1.003), gold = new THREE.Color("#f2c14b");
  const arcs = new Map(), arcMat = (k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uOn: { value: k }, uC: { value: gold } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uT, uOn; uniform vec3 uC; varying vec2 vUv; void main(){ float flow = fract(vUv.x * 6.0 - uT * 0.6); float a = mix(0.28, 1.0, uOn) * (0.55 + 0.45 * smoothstep(0.0, 0.3, flow) * (1.0 - smoothstep(0.3, 0.55, flow))); a *= smoothstep(0.0, 0.03, vUv.x); gl_FragColor = vec4(uC * (0.8 + uOn * 1.6), a); }" });
  const markerGeo = new THREE.SphereGeometry(0.012, 12, 8), hitGeo = new THREE.SphereGeometry(0.045, 8, 6), hits = [];
  for (const d of dests) {
    const end = v3(d.lat, d.lon, 1.003), ang = home.angleTo(end), lift = 0.06 + ang * 0.16, pts = [];
    for (let i = 0; i <= 64; i++) { const t = i / 64, p = new THREE.Vector3().copy(home).normalize().lerp(end.clone().normalize(), t).normalize(); const q = slerp(home, end, t); p.copy(q).setLength(1.003 + Math.sin(Math.PI * t) * lift); pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts), mat = arcMat(0), tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0032, 6), mat); world.add(tube);
    const dot = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color("#f2ead8").multiplyScalar(1.4) })); dot.position.copy(end); world.add(dot);
    const hit = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(end); hit.userData.id = d.id; world.add(hit); hits.push(hit);
    arcs.set(d.id, { tube, mat, curve, dot, d, on: 0, want: 0, hours: parseInt(d.time) });
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8874a").multiplyScalar(2.2) })); hub.position.copy(home); world.add(hub);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.036, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8874a").multiplyScalar(1.6), transparent: true, side: THREE.DoubleSide })); ring.position.copy(home); ring.lookAt(home.clone().multiplyScalar(2)); world.add(ring);
  // A little aircraft running along the chosen route.
  const plane = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 3).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(1.5) })); world.add(plane);
  progress?.(0.6);

  const hand = turn(box, { signal, yaw: -(DXB[1] * Math.PI) / 180, pitch: (DXB[0] * Math.PI) / 180, low: -1.1, high: 1.1, ease: 3.5 });
  let chosen = null, hovered = null, limit = 99, fly = 0, idle = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  box.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]), { signal });
  box.addEventListener("pointerup", (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = box.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(hits)[0]; if (h) onPick?.(h.object.userData.id); }, { signal });

  S.frame = (t, d) => {
    hand.step(d); if (!hand.held) idle += d; else idle = 0;
    if (idle > 4 && !calm() && !chosen) hand.toYaw -= d * 0.05;
    world.rotation.set(hand.pitch, hand.yaw, 0, "XYZ");
    for (const a of arcs.values()) { const vis = a.hours < limit; a.want = !vis ? -1 : a.d.id === chosen || a.d.id === hovered ? 1 : 0; a.on += (a.want - a.on) * Math.min(1, d * 5); a.mat.uniforms.uOn.value = Math.max(0, a.on); a.mat.uniforms.uT.value = t; a.tube.visible = a.dot.visible = a.on > -0.95; }
    const pulse = (t * 0.8) % 1; ring.scale.setScalar(1 + pulse * 2.5); ring.material.opacity = 1 - pulse;
    if (chosen) { const a = arcs.get(chosen); fly = (fly + d * 0.12) % 1; const p = a.curve.getPointAt(fly), q = a.curve.getPointAt(Math.min(1, fly + 0.01)); plane.position.copy(p); plane.lookAt(world.localToWorld(q.clone())); plane.visible = true; } else plane.visible = false;
    camera.position.set(0, 0, S.wide < 1 ? 5.6 : 4.4); camera.lookAt(0, 0, 0);
    return true;
  };
  await S.go(); if (signal?.aborted) return null; S.fresh();
  return {
    focus(id, quiet) { chosen = id; fly = 0; const a = arcs.get(id); if (!a) return; const mid = slerp(home, v3(a.d.lat, a.d.lon), 0.5).normalize(); const lat = Math.asin(mid.y), lon = Math.atan2(mid.x, mid.z); let y = -lon; while (y - hand.yaw > Math.PI) y -= Math.PI * 2; while (hand.yaw - y > Math.PI) y += Math.PI * 2; hand.toYaw = y; hand.toPitch = Math.max(-1.1, Math.min(1.1, lat)); if (quiet || calm()) { hand.yaw = hand.toYaw; hand.pitch = hand.toPitch; } },
    hover(id) { hovered = id; },
    limit(h) { limit = h; },
  };
}
function slerp(a, b, t) { const A = a.clone().normalize(), B = b.clone().normalize(), w = Math.acos(Math.min(1, Math.max(-1, A.dot(B)))); if (w < 1e-5) return A; return A.multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).add(B.multiplyScalar(Math.sin(t * w) / Math.sin(w))); }
