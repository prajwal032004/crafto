/* The person at the wheel: race suit, gloves and a closed helmet, made from a few round limbs and drawn in one go. The seat and the wheel are in the middle of this car. */
import { THREE, Buffers } from "/lib/three-kit.js";

const V = (a) => new THREE.Vector3(...a), UP = new THREE.Vector3(0, 1, 0), K = new THREE.Color();
const tint = (g, c, f) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { K.set(f ? f(p.getX(i), p.getY(i), p.getZ(i)) || c : c); C.set([K.r, K.g, K.b], i * 3); } n.setAttribute("color", new THREE.BufferAttribute(C, 3)); n.deleteAttribute("uv"); return n; };
/** A limb from a to b, thicker at one end than at the other. */
const limb = (a, b, r0, r1, c) => { const A = V(a), B = V(b), d = B.clone().sub(A), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), parts = [new THREE.CylinderGeometry(r1, r0, l, 12, 1, true).translate(0, l / 2, 0), new THREE.SphereGeometry(r0, 12, 8), new THREE.SphereGeometry(r1, 12, 8).translate(0, l, 0)]; return parts.map((g) => tint(g.applyQuaternion(q).translate(...a), c)); };

export function driver() {
  const suit = "#1d222b", dark = "#0c0d10", red = "#c4271b", white = "#f1efe9", P = [], G = new THREE.Group();
  // legs, reaching for the pedals
  for (const s of [1, -1]) P.push(...limb([s * 0.1, 0.31, 0.42], [s * 0.14, 0.5, 0.82], 0.092, 0.07, suit), ...limb([s * 0.14, 0.5, 0.82], [s * 0.1, 0.27, 1.2], 0.066, 0.05, suit), ...limb([s * 0.1, 0.27, 1.2], [s * 0.1, 0.29, 1.34], 0.05, 0.045, dark));
  // the body leans back with the seat
  const trunk = new THREE.SphereGeometry(1, 20, 16); trunk.scale(0.2, 0.29, 0.135).rotateX(-0.36).translate(0, 0.53, 0.34); P.push(tint(trunk, suit, (x, y) => (Math.abs(x) > 0.055 && Math.abs(x) < 0.095 && y > 0.42 ? red : null)));
  P.push(...limb([-0.15, 0.71, 0.25], [0.15, 0.71, 0.25], 0.078, 0.078, suit), ...limb([0, 0.72, 0.25], [0, 0.82, 0.25], 0.062, 0.06, dark));
  for (const s of [1, -1]) P.push(...limb([s * 0.2, 0.7, 0.27], [s * 0.255, 0.55, 0.52], 0.06, 0.05, suit), ...limb([s * 0.255, 0.55, 0.52], [s * 0.155, 0.69, 0.79], 0.047, 0.036, suit), ...limb([s * 0.155, 0.69, 0.79], [s * 0.145, 0.71, 0.845], 0.044, 0.04, red));
  const body = new THREE.Mesh(Buffers.mergeGeometries(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, envMapIntensity: 0.9 })); G.add(body);
  // the helmet turns with the road
  const head = new THREE.Group(); head.position.set(0, 0.9, 0.27);
  const shell = tint(new THREE.SphereGeometry(0.133, 30, 22).scale(0.92, 0.98, 1.06), white, (x, y) => (Math.abs(x) < 0.026 && y > 0.02 ? red : y < -0.06 ? red : y < -0.045 ? dark : null)), chin = tint(new THREE.SphereGeometry(0.085, 18, 12).scale(1.02, 0.62, 0.8).translate(0, -0.062, 0.078), red), hans = tint(new THREE.TorusGeometry(0.1, 0.022, 8, 18, Math.PI).rotateX(Math.PI / 2 + 0.3).rotateY(Math.PI).translate(0, -0.13, -0.02), dark);
  head.add(new THREE.Mesh(Buffers.mergeGeometries([shell, chin, hans]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, envMapIntensity: 1.3 })));
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.1365, 26, 10, Math.PI / 2 - 1.12, 2.24, 1.18, 0.5).scale(0.925, 0.98, 1.065), new THREE.MeshStandardMaterial({ color: "#07090c", roughness: 0.05, metalness: 0.5, envMapIntensity: 2, side: THREE.DoubleSide }))); G.add(head);
  G.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; } });
  /** `steer` from -1 to 1, `side` is the sideways push in g. */
  G.act = (steer, side, d) => { const k = 1 - Math.exp(-d * 7); head.rotation.y += (steer * 0.42 - head.rotation.y) * k; head.rotation.z += (side * 0.1 - head.rotation.z) * k; body.rotation.z += (side * 0.018 - body.rotation.z) * k; };
  return G;
}

/** Somebody who only has to sit there: at the wheel of a bus, or on a scooter, in a closed helmet. One piece, so that it can be drawn many times over. */
export function sitting(where) {
  const bus = where === "bus", P = [], shirt = bus ? "#8fb0cf" : "#4e6f8c", legs = bus ? "#2c3340" : "#33405a", shoe = "#15161a", skin = "#23262c", y = bus ? 1.02 : 0.9, z = bus ? 4.05 : -0.2, x = bus ? 0.55 : 0, at = ([a, b, c]) => [x + a, y + b, z + c], L = (a, b, r0, r1, c) => P.push(...limb(at(a), at(b), r0, r1, c));
  for (const s of [1, -1]) { const knee = bus ? [s * 0.14, 0.04, 0.44] : [s * 0.15, -0.04, 0.38], foot = bus ? [s * 0.13, -0.4, 0.52] : [s * 0.12, -0.48, 0.34]; L([s * 0.09, 0.05, 0], knee, 0.1, 0.075, legs); L(knee, foot, 0.07, 0.05, legs); L(foot, [foot[0], foot[1] - 0.02, foot[2] + 0.15], 0.055, 0.045, shoe); const hand = bus ? [s * 0.17, 0.3, 0.5] : [s * 0.27, 0.16, 0.5], elbow = bus ? [s * 0.28, 0.26, 0.24] : [s * 0.31, 0.24, 0.24]; L([s * 0.2, 0.5, 0.02], elbow, 0.065, 0.05, shirt); L(elbow, hand, 0.048, 0.036, shirt); L(hand, [hand[0], hand[1], hand[2] + 0.05], 0.045, 0.042, skin); }
  P.push(tint(new THREE.SphereGeometry(1, 14, 12).scale(0.21, 0.33, 0.14).translate(...at([0, 0.28, 0])), shirt)); L([-0.15, 0.51, 0.01], [0.15, 0.51, 0.01], 0.08, 0.08, shirt); L([0, 0.52, 0.01], [0, 0.63, 0.02], 0.06, 0.06, skin);
  P.push(tint(new THREE.SphereGeometry(0.138, 18, 14).scale(0.95, 1.02, 1.08).translate(...at([0, 0.74, 0.03])), bus ? "#eceae2" : "#c8402b"), tint(new THREE.SphereGeometry(0.142, 16, 6, Math.PI / 2 - 1.1, 2.2, 1.2, 0.62).scale(0.955, 1.02, 1.085).translate(...at([0, 0.74, 0.03])), "#090b0f"));
  if (bus) P.push(tint(new THREE.TorusGeometry(0.23, 0.02, 6, 22).rotateX(-0.9).translate(...at([0, 0.3, 0.52])), "#111")); return Buffers.mergeGeometries(P);
}
