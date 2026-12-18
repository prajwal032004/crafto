/* Saraab Air: the landmarks OpenStreetMap draws only as outlines, modelled here at true size. Metres, y up, north is -z. */
import { THREE, Buffers } from "/lib/three-kit.js";

const merge = (list) => Buffers.mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { ["uv1", "uv2"].forEach((a) => g.deleteAttribute(a)); return g; }));
const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const bearing = (deg) => -((deg - 90) * Math.PI) / 180; // compass bearing to a rotation about y for something pointing along +x

/** Facade lines for the big ones: vertical fins and floor bands, glowing a little after dark. */
function facade(m, uniforms, { floor = 4, fin = 2.4, glow = [1, 0.78, 0.5], lit = 0.5 } = {}) {
  const own = { uDusk: uniforms.uDusk, uGrid: { value: new THREE.Vector3(fin, floor, 1 - lit) }, uGlow: { value: new THREE.Color(...glow) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vIw; varying vec3 vIn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvIw = (modelMatrix * vec4(position, 1.0)).xyz; vIn = normalize(mat3(modelMatrix) * normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vIw; varying vec3 vIn; uniform float uDusk; uniform vec3 uGrid, uGlow; float ih(vec2 p){return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5);}")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float side = 1.0 - abs(vIn.y);
        float along = abs(vIn.x) > abs(vIn.z) ? vIw.z : vIw.x;
        vec2 c = vec2(along / uGrid.x, vIw.y / uGrid.y);
        vec2 w = fwidth(c); float k = clamp(max(w.x, w.y) * 1.5, 0.0, 1.0);
        float bands = mix(smoothstep(0.0, w.y * 2.0 + 0.02, fract(c.y)) * smoothstep(0.0, w.x * 2.0 + 0.04, fract(c.x)), 0.82, k);
        diffuseColor.rgb *= mix(1.0, 0.72 + 0.28 * bands, side);
        float on = step(uGrid.z, ih(floor(c))) * bands * side;
        totalEmissiveRadiance += uGlow * on * uDusk * 1.6;`);
  };
  m.customProgramCacheKey = () => "facade";
  return m;
}

/** Burj Khalifa: a Y of three wings round a hexagonal core, stepping back in a spiral, then a spire. 828 m. */
export function burjKhalifa(U) {
  const parts = [];
  const tiers = 27, top = 585, base = 9, core = 15.5;
  for (let k = 0; k < tiers; k++) {
    const y0 = base + (k / tiers) * (top - base), y1 = base + ((k + 1) / tiers) * (top - base);
    for (let w = 0; w < 3; w++) {
      const steps = Math.floor((k + (3 - w)) / 3), L = Math.max(0, 76 * Math.pow(1 - steps / 10.2, 0.92)), width = 26 - k * 0.32;
      if (L < core * 0.8) continue;
      const s = new THREE.Shape(); const r = width / 2;
      s.moveTo(0, -r); s.lineTo(L - r, -r); s.absarc(L - r, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, r); s.lineTo(0, -r);
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); g.rotateY((w * 2 * Math.PI) / 3); parts.push(g);
    }
  }
  const c1 = new THREE.CylinderGeometry(core, core * 1.05, top + 40 - base, 6); c1.translate(0, base + (top + 40 - base) / 2, 0); parts.push(c1);
  const c2 = new THREE.CylinderGeometry(core * 0.62, core * 0.95, 85, 6); c2.translate(0, top + 40 + 42.5, 0); parts.push(c2);
  const podium = new THREE.CylinderGeometry(70, 74, base, 6); podium.translate(0, base / 2, 0); parts.push(podium);
  const glass = facade(new THREE.MeshStandardMaterial({ color: "#b8c4cc", metalness: 0.85, roughness: 0.16 }), U, { floor: 4, fin: 1.6, lit: 0.55 });
  const tower = new THREE.Mesh(merge(parts), glass);
  const spire = new THREE.Mesh(merge([new THREE.CylinderGeometry(1.2, 8.5, 200, 12).translate(0, 710 + 18, 0), new THREE.CylinderGeometry(0.4, 1.2, 30, 8).translate(0, 813, 0)]), new THREE.MeshStandardMaterial({ color: "#c9d0d6", metalness: 0.9, roughness: 0.25 }));
  const g = shadowed(new THREE.Group()); g.add(tower, spire); shadowed(g);
  g.rotation.y = bearing(-25);
  g.userData.top = 828;
  return g;
}

/** Burj Al Arab: a V of two legs and a white sail between them, a mast behind, a helipad on the sea side. 321 m. */
export function burjAlArab(U) {
  const H = 200, levels = 26, seg = 18, pos = [], idx = [];
  // Floor plan at height y: an apex (the spine, to sea) and two arms opening toward the shore, closed by the sail's curve.
  const plan = (y) => { const k = y / H, arm = 105 * Math.sqrt(Math.max(0, 1 - Math.pow(k, 1.6))) + 6, half = 0.55, bulge = 0.38 * arm, pts = [[0, 0]]; for (let i = 0; i <= seg; i++) { const t = i / seg, a = -half + t * 2 * half, rr = arm / Math.cos(a) * (1 - 0.1 * Math.cos(t * Math.PI)); pts.push([Math.cos(a) * rr + Math.sin(t * Math.PI) * bulge, Math.sin(a) * rr]); } return pts; };
  for (let l = 0; l <= levels; l++) { const y = (l / levels) * H; plan(y).forEach(([x, z]) => pos.push(x, y, z)); }
  const n = seg + 2;
  for (let l = 0; l < levels; l++) for (let i = 0; i < n; i++) { const a = l * n + i, b = l * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, d, a, d, c); }
  const body = new THREE.BufferGeometry(); body.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); body.setIndex(idx); body.computeVertexNormals();
  const sail = new THREE.Mesh(body, facade(new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.45 }), U, { floor: 7.7, fin: 30, lit: 0.2, glow: [0.6, 0.75, 1] }));
  const steel = new THREE.MeshStandardMaterial({ color: "#d7dade", metalness: 0.7, roughness: 0.3 });
  const legs = [];
  for (const sgn of [-1, 1]) { const curve = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((k) => { const y = k * H * 1.02, arm = 105 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(0.99, k), 1.6))) + 6; return new THREE.Vector3(Math.cos(0.55) * arm, y, sgn * Math.sin(0.55) * arm); })); legs.push(new THREE.TubeGeometry(curve, 30, 4.2, 8)); }
  legs.push(new THREE.CylinderGeometry(1.5, 6.5, 321, 10).translate(-6, 160.5, 0));
  const helipad = new THREE.CylinderGeometry(12, 12, 1.2, 32).translate(-24, 212, 0);
  const g = new THREE.Group(); g.add(sail, new THREE.Mesh(merge([...legs, helipad]), steel)); shadowed(g);
  g.rotation.y = bearing(135); // spine to the north-west, sail open to the shore
  return g;
}

/** Museum of the Future: a silver torus on a green mound, its windows cut like handwriting. */
export function museumFuture(U) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#c9ced3"; x.fillRect(0, 0, 1024, 256); x.strokeStyle = "#22313a"; x.lineCap = "round";
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 130; i++) { x.lineWidth = 2 + r() * 6; x.beginPath(); let px = r() * 1024, py = 40 + r() * 176; x.moveTo(px, py); for (let k = 0; k < 4; k++) { const nx = px + (r() - 0.3) * 60, ny = py + (r() - 0.5) * 40; x.quadraticCurveTo(px + (r() - 0.5) * 60, py - 30 * r(), nx, ny); px = nx; py = ny; } x.stroke(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 1);
  const m = new THREE.MeshStandardMaterial({ map, metalness: 0.9, roughness: 0.22 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uDusk = U.uDusk; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDusk;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += (1.0 - texture2D(map, vMapUv).r) * vec3(1.0, 0.8, 0.55) * uDusk * 2.2;"); };
  const torus = new THREE.Mesh(new THREE.TorusGeometry(40, 15, 40, 96), m); torus.scale.set(1.25, 1, 0.92); torus.position.y = 50;
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#4f6b2f", roughness: 0.95 })); mound.scale.set(75, 14, 52);
  const g = new THREE.Group(); g.add(torus, mound); shadowed(g); g.rotation.y = bearing(42); // along Sheikh Zayed Road
  return g;
}

/** Dubai Frame: two gold towers and a bridge, 150 m by 93 m, framing old Dubai to the north and new Dubai to the south. */
export function frame(U) {
  const gold = facade(new THREE.MeshStandardMaterial({ color: "#c99a3e", metalness: 0.95, roughness: 0.28 }), U, { floor: 6, fin: 3, lit: 0.15 });
  const t = 24, h = 150, w = 93;
  const parts = [new THREE.BoxGeometry(t, h, 26).translate(-(w - t) / 2, h / 2, 0), new THREE.BoxGeometry(t, h, 26).translate((w - t) / 2, h / 2, 0), new THREE.BoxGeometry(w, 16, 26).translate(0, h - 8, 0), new THREE.BoxGeometry(w + 30, 6, 60).translate(0, 3, 0)];
  const g = new THREE.Group(); g.add(new THREE.Mesh(merge(parts), gold)); shadowed(g); return g;
}

/** Ain Dubai: a 250 m wheel on legs, 48 cabins, spokes of cable. */
export function wheel(U) {
  const R = 126, hub = 140, steel = new THREE.MeshStandardMaterial({ color: "#e4e6e8", metalness: 0.75, roughness: 0.3 });
  const parts = [new THREE.TorusGeometry(R, 2.8, 8, 160).translate(0, hub, 3), new THREE.TorusGeometry(R, 2.8, 8, 160).translate(0, hub, -3), new THREE.CylinderGeometry(6, 6, 22, 20).rotateX(Math.PI / 2).translate(0, hub, 0)];
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; for (const s of [-1, 1]) { const from = new THREE.Vector3(0, hub, s * 10), to = new THREE.Vector3(Math.cos(a) * R, hub + Math.sin(a) * R, s * 3), mid = from.clone().add(to).multiplyScalar(0.5), len = from.distanceTo(to); const c = new THREE.CylinderGeometry(0.35, 0.35, len, 4); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); c.applyQuaternion(q); c.translate(mid.x, mid.y, mid.z); parts.push(c); } }
  for (const [x, z] of [[-60, 34], [60, 34], [-60, -34], [60, -34]]) { const from = new THREE.Vector3(x, 0, z), to = new THREE.Vector3(0, hub, Math.sign(z) * 9), len = from.distanceTo(to), c = new THREE.CylinderGeometry(3.2, 4.8, len, 10), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); c.applyQuaternion(q); c.translate((x + 0) / 2, hub / 2, (z + Math.sign(z) * 9) / 2); parts.push(c); }
  const cabins = new THREE.InstancedMesh(new THREE.CapsuleGeometry(4, 9, 4, 10).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#9fb4c0", metalness: 0.4, roughness: 0.1 }), 48); cabins.userData.glow = true;
  const o = new THREE.Object3D(); for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; o.position.set(Math.cos(a) * (R + 7), hub + Math.sin(a) * (R + 7), 0); o.rotation.set(0, Math.PI / 2, 0); o.updateMatrix(); cabins.setMatrixAt(i, o.matrix); }
  U.glows?.push([cabins.material, new THREE.Color(0.55, 0.75, 1).multiplyScalar(2.5)]);
  const g = new THREE.Group(); g.add(new THREE.Mesh(merge(parts), steel), cabins); shadowed(g); return g;
}

/** Atlantis on the crescent: two coral wings meeting at an arched tower, domes on the corners. */
export function atlantis(U) {
  const coral = facade(new THREE.MeshStandardMaterial({ color: "#e3a98c", roughness: 0.75 }), U, { floor: 3.6, fin: 4.2, lit: 0.45 });
  const parts = [];
  for (const s of [-1, 1]) {
    parts.push(new THREE.BoxGeometry(160, 78, 26).translate(s * 108, 39, 0));
    parts.push(new THREE.BoxGeometry(30, 92, 34).translate(s * 34, 46, 0));
    parts.push(new THREE.BoxGeometry(26, 96, 34).translate(s * 186, 48, 0));
    parts.push(new THREE.CylinderGeometry(9, 9, 12, 16).translate(s * 186, 102, 0), new THREE.SphereGeometry(9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(s * 186, 108, 0));
  }
  parts.push(new THREE.BoxGeometry(80, 22, 34).translate(0, 96, 0)); // the bridge suite over the arch
  parts.push(new THREE.BoxGeometry(46, 8, 34).translate(0, 112, 0));
  const lobby = new THREE.BoxGeometry(160, 22, 120).translate(0, 11, 50); parts.push(lobby);
  const g = new THREE.Group(); g.add(new THREE.Mesh(merge(parts), coral)); shadowed(g); return g;
}
