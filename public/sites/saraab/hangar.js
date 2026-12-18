/* Saraab Air, fleet: the aircraft on stand at sunset. Walk round it, look down on it, or lift the roof off. */
import { THREE, Sky, stage, turn, calm } from "/lib/three-kit.js";
import { airliner } from "./plane.js";

export async function hangar(box, { signal, progress }) {
  const S = stage(box, { signal, progress, exposure: 0.55, fov: 30, bloom: [0.05, 0.4, 4] });
  if (!S) return null;
  const { scene, camera, renderer } = S;
  camera.near = 0.5; camera.far = 40000; renderer.localClippingEnabled = true; 

  const sky = new Sky(); sky.scale.setScalar(20000); scene.add(sky);
  const su = sky.material.uniforms; su.turbidity.value = 7; su.rayleigh.value = 1.8; su.mieCoefficient.value = 0.01; su.mieDirectionalG.value = 0.85;
  const el = (14 * Math.PI) / 180, az = (250 * Math.PI) / 180, sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); su.sunPosition.value.copy(sunDir);
  const envScene = new THREE.Scene(), envSky = new Sky(); envSky.scale.setScalar(50); envScene.add(envSky); Object.keys(su).forEach((k) => (envSky.material.uniforms[k].value = su[k].value?.clone ? su[k].value.clone() : su[k].value));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0, 1, 100).texture; scene.environmentIntensity = 0.28;
  scene.fog = new THREE.FogExp2("#d7b896", 0.0011);
  const sun = new THREE.DirectionalLight("#ffc890", 5.5); sun.position.copy(sunDir).multiplyScalar(200); sun.castShadow = true; const sm = S.small ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 50, far: 500 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05; sun.shadow.camera.updateProjectionMatrix(); scene.add(sun);
  scene.add(new THREE.HemisphereLight("#a9c3dc", "#b89270", 0.35));

  // The apron: concrete slabs, joints, a yellow lead-in line, rubber where the nose wheel stops.
  const apron = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.92 });
  apron.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vW; float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec2 p = vW.xz; vec2 slab = p / 10.0; vec2 f = fract(slab); vec2 w = fwidth(slab);
      float joint = 1.0 - min(smoothstep(0.0, w.x * 1.2 + 0.004, min(f.x, 1.0 - f.x)), smoothstep(0.0, w.y * 1.2 + 0.004, min(f.y, 1.0 - f.y)));
      vec3 c = vec3(0.5, 0.48, 0.45) * (0.94 + 0.08 * h2(floor(slab))) * (0.88 + 0.16 * n2(p * 0.08)) * (0.92 + 0.12 * n2(p * 0.7)) * (0.96 + 0.06 * n2(p * 5.0));
      c *= 1.0 - joint * 0.22 * (1.0 - clamp(max(w.x, w.y) * 4.0, 0.0, 1.0));
      float lead = 1.0 - smoothstep(0.12, 0.12 + fwidth(p.x) * 1.5, abs(p.x));
      c = mix(c, vec3(0.85, 0.62, 0.08), lead * step(-60.0, p.y) * 0.9);
      float stop = (1.0 - smoothstep(0.1, 0.1 + fwidth(p.y), abs(p.y + 31.0))) * step(abs(p.x), 3.0);
      c = mix(c, vec3(0.85, 0.62, 0.08), stop);
      float rub = exp(-pow(p.x / 0.9, 2.0)) * smoothstep(-60.0, -25.0, -p.y) * 0.35 * n2(p * vec2(3.0, 0.2));
      c *= 1.0 - rub;
      diffuseColor.rgb = c * c;`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), apron); ground.receiveShadow = true; scene.add(ground);
  const A = airliner({ small: S.small, seats: true }); A.gear.visible = true; A.group.position.y = 5.55; A.group.rotation.y = Math.PI; scene.add(A.group);
  A.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // Lifting the roof: a clipping plane in world space that slides down to the cabin's shoulder.
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
  A.body.material.clippingPlanes = [cut]; A.body.material.side = THREE.DoubleSide; A.body.material.clipShadows = true;
  A.body.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.78, 0.74, 0.68);"); };
  A.body.material.customProgramCacheKey = () => "inside";

  const hand = turn(box, { signal, yaw: 0.75, pitch: 0.16, low: 0.02, high: 1.5, ease: 4 });
  const view = { mode: "walk", dist: 150, toDist: 150, pitch: 0.16, roof: 1000, toRoof: 1000, idle: 0 }, aim = new THREE.Vector3(0, 4, 0), toAim = new THREE.Vector3(0, 4, 0);
  let picked = null, pulse = 0;

  S.frame = (t, d) => {
    hand.step(d); const k = calm() ? 1 : 1 - Math.exp(-3 * d);
    if (!hand.held && view.mode === "walk" && !calm()) { view.idle += d; if (view.idle > 2.5) hand.toYaw += d * 0.07; } else view.idle = 0;
    view.dist += (view.toDist * (S.wide < 1.25 ? 1.25 / Math.max(0.5, S.wide) : 1) - view.dist) * k; view.roof += (view.toRoof - view.roof) * k; aim.lerp(toAim, k);
    cut.constant = 5.55 + view.roof; A.cabin.visible = view.roof < 50;
    const p = hand.pitch, y = hand.yaw; camera.position.set(aim.x + Math.sin(y) * Math.cos(p) * view.dist, aim.y + Math.sin(p) * view.dist, aim.z + Math.cos(y) * Math.cos(p) * view.dist);
    camera.up.set(0, 1, 0); camera.lookAt(aim);
    A.step(t, d, { dusk: 0.6, gearDown: true, load: 0 });
    if (picked) { pulse += d; const o = new THREE.Object3D(); picked.mesh.getMatrixAt(picked.i, o.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); o.scale.setScalar(1 + Math.abs(Math.sin(pulse * 3)) * 0.35); o.updateMatrix(); picked.mesh.setMatrixAt(picked.i, o.matrix); picked.mesh.instanceMatrix.needsUpdate = true; }
    return true;
  };
  S.resize = (w, h) => { camera.fov = w / h < 1 ? 46 : 30; };
  await S.go(); if (signal?.aborted) return null; S.fresh();

  const api = {
    mode: "walk",
    view(m) {
      api.mode = view.mode = m;
      if (m === "walk") { view.toDist = 150; hand.toPitch = 0.16; view.toRoof = 1000; toAim.set(0, 4, 0); }
      if (m === "top") { view.toDist = 175; hand.toPitch = 1.5; hand.toYaw = Math.round(hand.yaw / (2 * Math.PI)) * 2 * Math.PI; view.toRoof = 1000; toAim.set(0, 4, 0); }
      if (m === "cabin") { view.toDist = 120; hand.toPitch = 1.5; hand.toYaw = Math.round(hand.yaw / (2 * Math.PI)) * 2 * Math.PI; view.toRoof = 0.25; toAim.set(0, 4, 0); }
    },
    highlight(cls) { const cl = A.cabin.userData.classes; for (const [id, m] of Object.entries(cl)) { const c = m.userData.colour.clone().multiplyScalar(!cls || cls === id ? 1 : 0.25); for (let i = 0; i < m.count; i++) m.setColorAt(i, c); m.instanceColor.needsUpdate = true; } if (picked) api.seat(picked.id, cls); },
    seat(id) {
      const s = A.cabin.userData.seats[id]; if (picked && picked !== s) { const o = new THREE.Object3D(); picked.mesh.getMatrixAt(picked.i, o.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); o.scale.setScalar(1); o.updateMatrix(); picked.mesh.setMatrixAt(picked.i, o.matrix); picked.mesh.instanceMatrix.needsUpdate = true; }
      if (!s) return; picked = { ...s, id }; s.mesh.setColorAt(s.i, new THREE.Color("#e8874a").multiplyScalar(1.6)); s.mesh.instanceColor.needsUpdate = true;
      const p = new THREE.Vector3(); const o = new THREE.Object3D(); s.mesh.getMatrixAt(s.i, o.matrix); p.setFromMatrixPosition(o.matrix); A.group.localToWorld(p); toAim.set(p.x * 0.6, 4, p.z * 0.6); view.toDist = 90;
    },
  };
  return api;
}
