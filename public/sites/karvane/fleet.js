/* Everything on wheels that is not racing: buses, parked cars, scooters and motorcycles, all from one file and one picture. */
import { THREE, model } from "/lib/three-kit.js";

export async function fleet() {
  const { scene } = await model("/sites/karvane/fleet.glb"), kinds = {}; scene.updateMatrixWorld(true); let map = null;
  scene.traverse((o) => {
    if (!o.isMesh) return; const g = new THREE.BufferGeometry(), v = new THREE.Vector3(), N = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), part = o.material.name; let name = o.name; for (let p = o; p && p !== scene; p = p.parent) if (/^(bus|compact|sedan|scooter|cruiser|moto)$/.test(p.name)) name = p.name;
    for (const k of ["position", "normal"]) { const a = o.geometry.attributes[k], b = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); (k === "position" ? v.applyMatrix4(o.matrixWorld) : v.applyMatrix3(N).normalize()).toArray(b, i * 3); } g.setAttribute(k, new THREE.BufferAttribute(b, 3)); }
    for (const k of ["color", "uv"]) if (o.geometry.attributes[k]) g.setAttribute(k, o.geometry.attributes[k]); g.setIndex(o.geometry.index.clone()); if (part === "rest" && o.material.map) map = o.material.map; (kinds[name] = kinds[name] || {})[part] = g;
  });
  const mats = { paint: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2, envMapIntensity: 1 }), rest: new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.42, metalness: 0.12, envMapIntensity: 0.9, side: THREE.DoubleSide }), glass: new THREE.MeshStandardMaterial({ color: "#0b1013", roughness: 0.06, metalness: 0.3, envMapIntensity: 1.5, transparent: true, opacity: 0.72, side: THREE.DoubleSide }) };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), One = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  /** Leaves `list` of [x, y, z, yaw, colour] standing about in `to`. */
  const SIZE = { compact: [1.75, 2.75], sedan: [1.72, 4.3], scooter: [0.5, 1.7], moto: [0.5, 1.9], cruiser: [0.6, 2.2] }, D = new THREE.Vector3(), Q2 = new THREE.Quaternion();
  const park = (kind, list, to, cast = true, T = null) => { if (!list.length) return; const made = []; for (const [part, g] of Object.entries(kinds[kind])) { const m = new THREE.InstancedMesh(g, mats[part], list.length); list.forEach(([x, y, z, t, c], i) => { m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, t), One)); if (part === "paint") m.setColorAt(i, C.set(c || "#f3f3f0")); }); m.castShadow = cast && part !== "glass"; m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += 9; to.add(m); made.push(m); }
    if (!T) return; const [w, d] = SIZE[kind], car = kind === "compact" || kind === "sedan", lay = (i) => { for (const m of made) { m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; } };
    list.forEach(([x, y, z, t], i) => { const lift = y - T.height(x, z), s = Math.sin(t), c = Math.cos(t); if (car) T.shove(x, z, w, d, t, (b) => { M.compose(P.set(b.x, T.height(b.x, b.z) + lift, b.z), Q.setFromAxisAngle(Y, b.h), One); lay(i); });
      else T.topple([-0.6, 0, 0.6].map((e) => [x + s * e, z + c * e]), 0.26, (f) => { const side = f.dx * c - f.dz * s < 0 ? -1 : 1, a = Math.min(f.a, 1.32); Q.setFromAxisAngle(D.set(0, 0, 1), -side * a); M.compose(P.set(x + f.dx * f.slide, y + 0.2 * Math.sin(a), z + f.dz * f.slide), Q2.setFromAxisAngle(Y, t).multiply(Q), One); lay(i); }); }); };
  return { kinds, mats, park };
}
