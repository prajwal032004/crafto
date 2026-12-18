/* Long Sunday, dressed: the outside of the house, windows and curtains, rugs and pictures, and a photographer's finish. */
import { THREE, Buffers, Composer, Render, Output, GTAOPass, ShaderPass, UnrealBloomPass, texture, model } from "/lib/three-kit.js";

const AT = "/sites/long-sunday/";
/** The same "random" every visit, so the house never rearranges itself. */
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const merged = (parts, m, shade = true) => { const o = new THREE.Mesh(Buffers.mergeGeometries(parts), m); o.castShadow = shade; o.receiveShadow = true; return o; };

/**
 * Takes the picture the way a photographer would: soft contact shadow where things meet, a little glow from the lamps
 * at night, warmth, a vignette and grain. Phones keep the plain render.
 */
export function finish(S, { ao = 0.85, radius = 0.3 } = {}) {
  const { renderer, scene, camera, small } = S;
  if (small) return { glow() {} };
  // Both buffers keep their depth, so the occlusion pass can read the depth the scene was just drawn with.
  const composer = new Composer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) }));
  composer.renderTarget2.depthTexture = new THREE.DepthTexture(1, 1);
  composer.addPass(new Render(scene, camera));
  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.blendIntensity = ao;
  gtao.updateGtaoMaterial({ radius, distanceExponent: 1.6, thickness: 1, scale: 1, samples: 12, distanceFallOff: 1 });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 10 });
  // Read the depth of the frame just drawn, instead of drawing the whole house a second time for it. Normals come
  // from that depth, and leaves are right in it, because their holes were cut out when it was drawn.
  gtao.setGBuffer(composer.renderTarget1.depthTexture);
  const plain = gtao.render.bind(gtao); gtao.render = (r, write, read, ...a) => { const d = read.depthTexture; gtao.gtaoMaterial.uniforms.tDepth.value = gtao.pdMaterial.uniforms.tDepth.value = d; plain(r, write, read, ...a); };
  // Occlusion is soft by nature, so it is worked out at half size and nobody can tell.
  const sized = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => sized(Math.ceil(w / 2), Math.ceil(h / 2));
  composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.65, 0.9); bloom.enabled = false; composer.addPass(bloom);
  composer.addPass(new Output());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) } },
    vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 res;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 q=vUv-.5;q.x*=res.x/res.y;
c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.18);c.rgb*=vec3(1.015,1.,.975);
c.rgb*=1.-smoothstep(.35,1.25,length(q))*.32;c.rgb+=(h(floor(vUv*res))-.5)*.022;gl_FragColor=c;}`,
  });
  composer.addPass(grade);
  const size = new THREE.Vector2(); let key = "";
  S.target = composer.renderTarget1;
  S.draw = () => { renderer.getDrawingBufferSize(size); const k = `${size.x} ${size.y}`; if (k !== key) { key = k; composer.setPixelRatio(1); composer.setSize(size.x, size.y); grade.uniforms.res.value.copy(size); } composer.render(); };
  return { composer, glow(k) { bloom.strength = 0.6 * k; bloom.enabled = k > 0.02; } };
}

/** A sky that goes from a pale Sunday morning to a blue evening. */
export function sky(scene) {
  const u = { k: { value: 1 }, dayTop: { value: new THREE.Color("#7fa6cc") }, dayLow: { value: new THREE.Color("#f4e6cf") }, nightTop: { value: new THREE.Color("#0b1124") }, nightLow: { value: new THREE.Color("#33395a") } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}",
    fragmentShader: "uniform float k;uniform vec3 dayTop,dayLow,nightTop,nightLow;varying vec3 p;void main(){float y=pow(clamp(p.y+.02,0.,1.),.5);vec3 lo=mix(nightLow,dayLow,k),hi=mix(nightTop,dayTop,k);gl_FragColor=vec4(mix(lo,hi,y),1.);}" });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), m); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
  const day = new THREE.Color("#efe1c8"), night = new THREE.Color("#262b45");
  scene.fog = new THREE.Fog(day.clone(), 30, 140);
  return (k) => { u.k.value = k; scene.fog.color.copy(night).lerp(day, k); };
}

/** Grass, a gravel path and a few old trees, so the house stands somewhere. */
export async function garden(scene, { from, to, small }) {
  const [lawn, gravel, brick] = await Promise.all([texture(`${AT}lawn.webp`), texture(`${AT}gravel.webp`), texture(`${AT}brick.webp`)]);
  for (const t of [lawn, gravel, brick]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  lawn.repeat.set(140, 140);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ map: lawn, color: "#e4ecb0", roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((from + to) / 2, -0.52, 0); ground.receiveShadow = true; scene.add(ground);
  const b2 = brick.clone(); b2.repeat.set((to - from + 0.4) / 1.3, 0.45);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(to - from + 0.4, 0.36, 4.3), new THREE.MeshStandardMaterial({ map: b2, color: "#c7a493", roughness: 0.95 }));
  plinth.position.set((from + to) / 2, -0.35, 0); plinth.receiveShadow = plinth.castShadow = true; scene.add(plinth);
  // Real trees, grown with EZ-Tree: oaks and aspens, one instanced draw per part however many there are.
  const r = seeded(7), spots = [[-8, -7], [-12, -15], [-3, -17], [5, -13], [12, -16], [18, -11], [25, -17], [30, -9], [34, -19], [-13, -2], [35, 3], [14, -24], [-2, -27], [24, -29], [-15, 8], [36, 10], [8, -20], [-20, -9]];
  const kinds = [["oak", 10.5], ["aspen", 13]], files = await Promise.all(kinds.map(([k]) => model(`${AT}tree-${k}.glb`))), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  files.forEach(({ scene: tree }, n) => {
    const mine = (small ? spots.slice(0, 10) : spots).filter((_, i) => i % 2 === n), [, tall] = kinds[n]; tree.updateMatrixWorld(true); const bounds = new THREE.Box3().setFromObject(tree), base = tall / (bounds.max.y - bounds.min.y);
    const places = mine.map(([x, z]) => { const s = base * (0.75 + r() * 0.45); return new THREE.Matrix4().compose(new THREE.Vector3(x, -0.52 - bounds.min.y * s, z), q.setFromAxisAngle(up, r() * 6.28).clone(), new THREE.Vector3(s, s * (0.9 + r() * 0.2), s)); });
    tree.traverse((o) => {
      if (!o.isMesh) return; const leaf = o.material.name === "leaf", m = o.material.clone();
      if (leaf) { m.alphaTest = 0.42; m.side = THREE.DoubleSide; m.alphaToCoverage = !small; m.transparent = false; m.roughness = 0.7; m.color.setRGB(n ? 0.82 : 1.3, n ? 1.15 : 1.3, n ? 0.62 : 0.92); } else m.roughness = 0.95;
      const x = new THREE.InstancedMesh(o.geometry, m, places.length); places.forEach((p, j) => x.setMatrixAt(j, m4.multiplyMatrices(p, o.matrixWorld))); x.computeBoundingSphere(); x.castShadow = true; x.receiveShadow = true; scene.add(x); if (leaf) (scene.userData.foliage ||= []).push(x);
    });
  });
  // A clipped hedge along the back of the plot.
  const hedge = new THREE.Mesh(new RoundedHedge(to - from + 14, 1.3, 0.9), new THREE.MeshStandardMaterial({ color: "#56663a", roughness: 1 }));
  hedge.position.set((from + to) / 2, 0.13, -4.6); hedge.castShadow = hedge.receiveShadow = true; scene.add(hedge);
}

/** A hedge: a long box whose surface has been chewed by the shears. */
class RoundedHedge extends THREE.BoxGeometry {
  constructor(w, h, d) {
    super(w, h, d, Math.round(w * 3), 6, 4); const p = this.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 0.05 * Math.sin(v.x * 4.3) * Math.cos(v.y * 6.1) + 0.04 * Math.sin(v.x * 11 + v.z * 7); p.setXYZ(i, v.x, v.y + (v.y > 0 ? n : 0), v.z + Math.sign(v.z) * n); }
    this.computeVertexNormals();
  }
}

/** One painted timber window: frame, glazing bars, a sill, and glass. Returns two meshes. */
export function sash(w, h, { paint, glass, depth = 0.09, sill = true, bars = true } = {}) {
  const f = 0.065, parts = [box(w, f, depth, 0, h / 2 - f / 2), box(w, f, depth, 0, -h / 2 + f / 2), box(f, h, depth, -w / 2 + f / 2), box(f, h, depth, w / 2 - f / 2)];
  if (bars) parts.push(box(0.045, h - f, depth * 0.7), box(w - f, 0.04, depth * 0.7, 0, h * 0.16));
  if (sill) parts.push(box(w + 0.16, 0.05, 0.16, 0, -h / 2 - 0.025, 0.05));
  const g = new THREE.Group(), frame = merged(parts, paint, false), pane = new THREE.Mesh(new THREE.PlaneGeometry(w - f, h - f), glass);
  g.add(frame, pane); return g;
}

/** A wall with holes in it, `holes` as [x, y, w, h] from the wall's centre, and doorways [x, w, h] cut up from the floor. UVs are in metres. */
export function holed(w, h, holes, doors = []) {
  const edge = [new THREE.Vector2(-w / 2, -h / 2)]; for (const [x, a, b] of [...doors].sort((p, q) => p[0] - q[0])) edge.push(new THREE.Vector2(x - a / 2, -h / 2), new THREE.Vector2(x - a / 2, -h / 2 + b), new THREE.Vector2(x + a / 2, -h / 2 + b), new THREE.Vector2(x + a / 2, -h / 2));
  const s = new THREE.Shape([...edge, new THREE.Vector2(w / 2, -h / 2), new THREE.Vector2(w / 2, h / 2), new THREE.Vector2(-w / 2, h / 2)]);
  for (const [x, y, a, b] of holes) s.holes.push(new THREE.Path([new THREE.Vector2(x - a / 2, y - b / 2), new THREE.Vector2(x - a / 2, y + b / 2), new THREE.Vector2(x + a / 2, y + b / 2), new THREE.Vector2(x + a / 2, y - b / 2)]));
  return new THREE.ShapeGeometry(s);
}

/** The depth of a window opening in a wall, so it looks cut through rather than painted on. */
export function reveal(a, b, deep, m) { return merged([box(a, 0.02, deep, 0, b / 2, -deep / 2), box(a, 0.02, deep, 0, -b / 2, -deep / 2), box(0.02, b, deep, -a / 2, 0, -deep / 2), box(0.02, b, deep, a / 2, 0, -deep / 2)], m); }

/**
 * Linen curtains on a brass rod, gathered at the sides. `close(k)` draws them: 0 is open, 1 is shut.
 * The folds are in the cloth itself, so a drawn curtain still hangs like one.
 */
export function curtains(w, top, colour) {
  const g = new THREE.Group(), drop = top + 0.02, panel = w / 2 + 0.16, gathered = 0.3, wide = w / 2 + 0.38;
  const cloth = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.92, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new THREE.Color(colour).lerp(new THREE.Color("#fff"), 0.4), side: THREE.DoubleSide });
  const make = () => { const q = new THREE.PlaneGeometry(1, drop, 64, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.05 * Math.sin((x + 0.5) * Math.PI * 14) * (0.8 + 0.2 * Math.sin(y * 3)) + 0.02 * Math.sin((x + 0.5) * Math.PI * 5)); } q.computeVertexNormals(); q.translate(0, -drop / 2, 0); const m = new THREE.Mesh(q, cloth); m.castShadow = m.receiveShadow = true; return m; };
  const L = make(), R = make(); g.add(L, R);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, w + 0.9, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#b48a4c", metalness: 1, roughness: 0.3 }));
  rod.castShadow = true; g.add(rod); g.position.y = top;
  g.userData.close = (k) => { const s = gathered + (panel - gathered) * k; L.scale.x = R.scale.x = s; L.position.x = -wide + s / 2; R.position.x = wide - s / 2; };
  g.userData.close(0); return g;
}

/** Rugs, woven on a canvas: a berber, a kilim, a round jute and a plain wool with a border. */
export function rug(kind, w, d) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"), r = seeded(kind.length * 31 + 5);
  const paint = { berber: ["#ece2cf", "#4a3a2c"], kilim: ["#b5512c", "#e3c58f", "#283a52", "#7a2f22"], jute: ["#c7a877", "#a88a5c"], wool: ["#59624a", "#d9c9a6"] }[kind];
  x.fillStyle = paint[0]; x.fillRect(0, 0, 512, 512);
  if (kind === "berber") { x.strokeStyle = paint[1]; x.lineWidth = 3; for (let i = -6; i < 7; i++) { x.beginPath(); for (let j = 0; j <= 8; j++) x.lineTo(256 + i * 80 + (j % 2 ? 40 : -40), j * 64); x.stroke(); } }
  if (kind === "kilim") { const bands = [0, 1, 2, 3, 1, 2, 0, 3, 1]; bands.forEach((b, i) => { x.fillStyle = paint[b]; x.fillRect(0, i * 57, 512, 57); x.fillStyle = paint[(b + 2) % 4]; for (let j = 0; j < 9; j++) { x.beginPath(); x.moveTo(j * 57 + 28, i * 57 + 8); x.lineTo(j * 57 + 48, i * 57 + 28); x.lineTo(j * 57 + 28, i * 57 + 48); x.lineTo(j * 57 + 8, i * 57 + 28); x.fill(); } }); }
  if (kind === "jute") { x.strokeStyle = paint[1]; for (let i = 0; i < 32; i++) { x.lineWidth = 3 + (i % 3); x.beginPath(); x.arc(256, 256, i * 8 + 4, 0, Math.PI * 2); x.stroke(); } }
  if (kind === "wool") { x.strokeStyle = paint[1]; x.lineWidth = 10; x.strokeRect(34, 34, 444, 444); x.lineWidth = 3; x.strokeRect(58, 58, 396, 396); }
  // Fibre: thousands of short strokes a shade either side of whatever is underneath.
  const img = x.getImageData(0, 0, 512, 512), px = img.data; for (let i = 0; i < px.length; i += 4) { const n = (r() - 0.5) * 34 + (((i >> 2) % 512) % 3 === 0 ? -8 : 0); px[i] += n; px[i + 1] += n; px[i + 2] += n; } x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (kind === "berber" || kind === "wool") { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.4, d / 1.4); }
  const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.4, roughness: 1 });
  const geo = kind === "jute" ? new THREE.CylinderGeometry(w / 2, w / 2, 0.012, 72) : new THREE.BoxGeometry(w, 0.012, d);
  const o = new THREE.Mesh(geo, m); o.position.y = 0.006; o.receiveShadow = true; return o;
}

/** A framed picture: a few quiet shapes in paint, in an oak or black frame, standing off the wall. */
export function picture(w, h, palette, seed, frame = "#6b4a2e") {
  const c = document.createElement("canvas"), k = 384; c.width = Math.round(k * w / h); c.height = k; const x = c.getContext("2d"), r = seeded(seed);
  x.fillStyle = palette[0]; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5; i++) { x.fillStyle = palette[1 + (i % (palette.length - 1))]; x.globalAlpha = 0.85; const a = r() * c.width, b = r() * c.height, s = (0.18 + r() * 0.32) * k; if (i % 2) { x.beginPath(); x.arc(a, b, s / 2, 0, Math.PI * 2); x.fill(); } else { x.save(); x.translate(a, b); x.rotate((r() - 0.5) * 0.6); x.fillRect(-s / 2, -s * 0.12, s, s * 0.24 + r() * s * 0.6); x.restore(); } }
  x.globalAlpha = 1; const img = x.getImageData(0, 0, c.width, c.height), px = img.data; for (let i = 0; i < px.length; i += 4) { const n = (r() - 0.5) * 14; px[i] += n; px[i + 1] += n; px[i + 2] += n; } x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(), b = 0.045, deep = 0.035, art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  art.position.z = deep * 0.4; art.receiveShadow = true;
  g.add(art, merged([box(w + 2 * b, b, deep, 0, h / 2 + b / 2, deep / 2), box(w + 2 * b, b, deep, 0, -h / 2 - b / 2, deep / 2), box(b, h, deep, -w / 2 - b / 2, 0, deep / 2), box(b, h, deep, w / 2 + b / 2, 0, deep / 2)], new THREE.MeshStandardMaterial({ color: frame, roughness: 0.6 })));
  return g;
}

/** A painted radiator under a window, the kind that knocks at six in the morning. */
export function radiator(w, m) { const parts = []; for (let x = -w / 2 + 0.03; x < w / 2; x += 0.06) parts.push(box(0.035, 0.55, 0.07, x, 0.36, 0)); parts.push(box(w, 0.03, 0.03, 0, 0.1, 0), box(w, 0.03, 0.03, 0, 0.62, 0)); return merged(parts, m); }

/** The front of one room, seen from the garden: render, two windows (or a door), and a frame to lift it by. */
export function front(w, h, { door = false, paint, glass, wall }) {
  const holes = door ? [[-1.35, 0.25, 1.05, 1.45], [0, -0.28, 1.0, 2.25], [1.35, 0.25, 1.05, 1.45]] : [[-1.1, 0.25, 1.15, 1.5], [1.1, 0.25, 1.15, 1.5]];
  const g = new THREE.Group(), face = new THREE.Mesh(holed(w, h, holes), wall); face.receiveShadow = true; g.add(face);
  const panes = [];
  for (const [x, y, a, b] of holes) {
    const out = reveal(a, b, 0.16, wall); out.position.set(x, y, 0); g.add(out);
    if (door && x === 0) {
      const d = merged([box(a - 0.04, b - 0.02, 0.05, 0, 0, -0.1), box(0.04, 0.04, 0.06, 0.36, 0, -0.06)], paint); d.position.set(x, y, 0); g.add(d);
      const fan = new THREE.Mesh(new THREE.PlaneGeometry(a * 0.6, 0.5), glass); fan.position.set(x, y + 0.65, -0.07); g.add(fan); panes.push(fan);
      const step = new THREE.Mesh(new THREE.BoxGeometry(a + 0.5, 0.16, 0.5), wall); step.position.set(x, -h / 2 - 0.1, 0.24); step.receiveShadow = true; g.add(step);
      continue;
    }
    const s = sash(a, b, { paint: paint, glass }); s.position.set(x, y, -0.07); g.add(s); panes.push(s.children[1]);
  }
  g.userData.panes = panes; return g;
}

/** Planks, drawn once: warm boards with joints and a bit of grain. */
function planks() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d"), r = seeded(19);
  for (let i = 0; i < 8; i++) { const tone = 150 + r() * 40; x.fillStyle = `rgb(${tone},${tone * 0.72},${tone * 0.5})`; x.fillRect(0, i * 64, 512, 64); for (let g = 0; g < 40; g++) { x.strokeStyle = `rgba(60,35,20,${0.05 + r() * 0.08})`; x.beginPath(); const y = i * 64 + r() * 64; x.moveTo(0, y); x.bezierCurveTo(170, y + (r() - 0.5) * 8, 340, y + (r() - 0.5) * 8, 512, y); x.stroke(); } x.fillStyle = "rgba(40,24,14,.55)"; x.fillRect(0, i * 64, 512, 2); x.fillRect(r() * 512, i * 64, 2, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/**
 * A timber veranda along the whole front: a deck at floor height, a post at every party wall so each room is framed,
 * steps down to the path at the door, and a pergola that throws striped shade.
 */
export function veranda({ from, to, D, H, rooms, door }) {
  const g = new THREE.Group(), z0 = D / 2 + 0.2, deep = 2.1, z1 = z0 + deep, len = to - from, mid = (from + to) / 2, wood = planks();
  const deckMap = wood.clone(); deckMap.repeat.set(len / 3, deep / 0.9); deckMap.rotation = 0;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, deep), new THREE.MeshStandardMaterial({ map: deckMap, roughness: 0.7 })); deck.position.set(mid, -0.03, z0 + deep / 2); deck.receiveShadow = deck.castShadow = true; g.add(deck);
  const paint = new THREE.MeshStandardMaterial({ color: "#f3eee4", roughness: 0.55 }), parts = [], posts = [];
  for (let i = 0; i <= rooms; i++) posts.push(from + (i * len) / rooms);
  for (const x of posts) parts.push(box(0.13, H - 0.2, 0.13, x, (H - 0.2) / 2, z1 - 0.1), box(0.2, 0.08, 0.2, x, 0.04, z1 - 0.1), box(0.18, 0.06, 0.18, x, H - 0.23, z1 - 0.1));
  parts.push(box(len + 0.1, 0.18, 0.12, mid, H - 0.2 + 0.07, z1 - 0.1));
  g.add(merged(parts, paint));
  const steps = []; for (let k = 1; k <= 3; k++) steps.push(box(1.9, 0.52 - 0.13 * k, 0.32, door, -0.52 + (0.52 - 0.13 * k) / 2, z1 + 0.16 + (k - 1) * 0.32));
  const stair = merged(steps, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.75 })); g.add(stair);
  // A skirt of painted boards hides the space under the deck.
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(len, 0.46, 0.03), paint); skirt.position.set(mid, -0.29, z1 + 0.01); skirt.receiveShadow = true; g.add(skirt);
  // A pergola rather than a roof: open rafters, so the rooms keep their sun and the deck gets striped shade.
  const beams = [box(len + 0.4, 0.2, 0.1, mid, H - 0.02, z1 - 0.1), box(len + 0.4, 0.12, 0.08, mid, H + 0.02, z0 - 0.12)];
  for (let x = from - 0.1; x <= to + 0.1; x += 0.42) beams.push(box(0.06, 0.17, deep + 0.75, x, H + 0.12, z0 + deep / 2 + 0.2));
  for (let z = z0 + 0.25; z < z1 + 0.3; z += 0.55) beams.push(box(len + 0.3, 0.04, 0.04, mid, H + 0.225, z));
  g.add(merged(beams, paint));
  g.traverse((o) => { if (o.isMesh && o !== deck) o.receiveShadow = true; });
  return g;
}

/** A noisy ball, the shape of every shrub ever clipped. */
const bush = (r, seed) => { const g = Buffers.mergeVertices(new THREE.IcosahedronGeometry(r, 3).deleteAttribute("normal").deleteAttribute("uv")), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.09 * Math.sin(v.x * 23 + seed) * Math.cos(v.z * 19) + 0.06 * Math.sin(v.y * 31 + v.x * 11); p.setXYZ(i, v.x * n, v.y * n * 0.82, v.z * n); } g.computeVertexNormals(); return g; };
/** Paint a geometry one colour, so several can share one material through vertex colours. */
const dye = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };

/**
 * The front garden: a deep bed along the veranda (box balls, lavender, roses, hydrangeas), a stone path from the
 * steps to a white picket gate, and a cottage border inside the fence. Everything is instanced: a few draws in all.
 */
export async function frontGarden(scene, { from, to, door, z1, small }) {
  const r = seeded(41), ground = -0.52, g = new THREE.Group(); scene.add(g); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const soilTex = (await texture(`${AT}gravel.webp`)).clone(); soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping; soilTex.repeat.set((to - from) / 1.2, 1); soilTex.needsUpdate = true;
  const soil = new THREE.MeshStandardMaterial({ map: soilTex, color: "#6b5140", roughness: 1 }), leafy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const fence = 7.7, gate = 0.75, bed = [z1 + 0.15, z1 + 1.35], border = [fence - 0.85, fence - 0.12];
  const strip = (x0, x1, za, zb) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06, zb - za), soil); m.position.set((x0 + x1) / 2, ground + 0.02, (za + zb) / 2); m.receiveShadow = true; g.add(m); };
  const beds = [[from - 0.3, door - 1.15], [door + 1.15, to + 0.3]]; for (const [a, b] of beds) { strip(a, b, ...bed); strip(a - 0.6, b + 0.6, ...border); }
  strip(door - gate, door - 0.65, ...border); strip(door + 0.65, door + gate, ...border);
  const place = (list, geo, mat, shade = true) => { const x = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([px, py, pz, s, ry = 0, sy = s], i) => x.setMatrixAt(i, m4.compose(v.set(px, py, pz), q.setFromEuler(e.set(0, ry, 0)), sc.set(s, sy, s)))); x.castShadow = shade; x.receiveShadow = true; x.computeBoundingSphere(); g.add(x); return x; };
  const along = (step, fn) => { for (const [a, b] of beds) for (let x = a + step / 2; x < b; x += step * (0.85 + r() * 0.3)) fn(x); };
  // Box balls at the back of the bed, against the deck skirt; lavender, roses and hydrangeas in front of them.
  const balls = [], laven = [], roses = [], hydra = [], blooms = [], petals = [];
  along(1.6, (x) => balls.push([x, ground + 0.32, bed[0] + 0.35, 0.95 + r() * 0.25, r() * 6]));
  along(0.42, (x) => laven.push([x + (r() - 0.5) * 0.15, ground + 0.04, bed[1] - 0.25 - r() * 0.2, 0.85 + r() * 0.35, r() * 6]));
  along(2.3, (x) => { const k = r() > 0.5, s = 0.8 + r() * 0.3, px = x + 0.7, pz = bed[0] + 0.62; (k ? roses : hydra).push([px, ground + (k ? 0.38 : 0.34), pz, s, r() * 6]); for (let i = 0; i < (k ? 22 : 9); i++) { const a = r() * Math.PI * 2, b = r() * 1.2, rad = (k ? 0.36 : 0.4) * s; (k ? petals : blooms).push([px + Math.cos(a) * Math.cos(b) * rad, ground + (k ? 0.38 : 0.34) + Math.sin(b) * rad * 0.82, pz + Math.sin(a) * Math.cos(b) * rad, k ? 0.8 + r() * 0.5 : 0.8 + r() * 0.6, r() * 6]); } });
  const boxGeo = dye(bush(0.36, 2), "#3f5a2c"), roseGeo = dye(bush(0.38, 5), "#4a6233"), hydGeo = dye(bush(0.42, 9), "#557140");
  place(balls, boxGeo, leafy); place(roses, roseGeo, leafy); place(hydra, hydGeo, leafy);
  // Lavender: a tuft of grey-green stems, each with a purple spike.
  const tuft = []; for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = r() * 0.12, h = 0.38 + r() * 0.22, lean = new THREE.Euler((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); const stem = dye(new THREE.CylinderGeometry(0.004, 0.006, h, 3, 1, true).translate(0, h / 2, 0), "#7d8f6a"), spike = dye(new THREE.CapsuleGeometry(0.016, 0.09, 1, 4).translate(0, h + 0.03, 0), r() > 0.3 ? "#7b62a8" : "#9a83c4"); for (const p of [stem, spike]) { p.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(lean)); p.translate(Math.cos(a) * d, 0, Math.sin(a) * d); tuft.push(p); } }
  for (let i = 0; i < 8; i++) tuft.push(dye(new THREE.ConeGeometry(0.03, 0.16, 4).translate((r() - 0.5) * 0.2, 0.08, (r() - 0.5) * 0.2), "#8a9a76"));
  const lavGeo = Buffers.mergeGeometries(tuft.map((t) => (t.index ? t.toNonIndexed() : t)).map((t) => { t.deleteAttribute("uv"); return t; })); lavGeo.computeVertexNormals(); place(laven, lavGeo, leafy, !small);
  // Flower heads: roses are small and pink or cream; hydrangea heads are big mopheads, blue to white.
  const head = new THREE.IcosahedronGeometry(0.045, 1), mop = new THREE.IcosahedronGeometry(0.1, 2), fl = new THREE.MeshStandardMaterial({ roughness: 0.7 }); const rose = place(petals, head, fl, false), hyd = place(blooms, mop, fl, false);
  const tone = (x, list, cols) => list.forEach((_, i) => x.setColorAt(i, new THREE.Color(cols[Math.floor(r() * cols.length)]))); tone(rose, petals, ["#e58a9a", "#f3c6c9", "#f6eddc", "#d9586f"]); tone(hyd, blooms, ["#8fa8d6", "#b8c6ea", "#eef0f6", "#a99bd0"]);
  // A cottage border inside the fence: low clumps with flowers in every colour that does not clash.
  const clumps = [], dots = []; for (const [a, b] of beds) for (let x = a - 0.4; x < b + 0.4; x += 0.34 + r() * 0.2) { const pz = border[0] + 0.15 + r() * 0.45, s = 0.45 + r() * 0.35; clumps.push([x, ground + 0.08, pz, s, r() * 6]); for (let i = 0; i < 6; i++) dots.push([x + (r() - 0.5) * 0.32 * s * 2, ground + 0.12 + r() * 0.22 * s, pz + (r() - 0.5) * 0.3 * s * 2, 0.5 + r() * 0.5]); }
  place(clumps, dye(bush(0.3, 13), "#5d7a3c"), leafy, false); const dd = place(dots, new THREE.IcosahedronGeometry(0.04, 1), fl, false); tone(dd, dots, ["#f2d24b", "#f6f1e6", "#e0663f", "#c75b9b", "#f29e4c", "#ffffff"]);
  // Stone slabs from the steps to the gate.
  const slabs = []; for (let z = z1 + 1.1; z < fence; z += 0.62) slabs.push([door + (r() - 0.5) * 0.06, ground + 0.01, z, 1, (r() - 0.5) * 0.05]); for (let z = fence + 0.7; z < 22; z += 0.78) slabs.push([door + Math.sin(z * 0.7) * 0.12, ground + 0.004, z, 0.62 + r() * 0.12, (r() - 0.5) * 0.4, 1]); place(slabs, new THREE.BoxGeometry(1.15, 0.05, 0.52), new THREE.MeshStandardMaterial({ color: "#cfc6b6", roughness: 0.9 }));
  // The picket fence and its gate, standing open a little.
  const white = new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.55 }), pick = [], gateParts = [], left = from - 1, right = to + 1;
  const pale = (x, list) => list.push(box(0.07, 0.82, 0.025, x, 0.41, 0), new THREE.ConeGeometry(0.05, 0.07, 4).rotateY(Math.PI / 4).translate(x, 0.855, 0));
  for (const [a, b] of [[left, door - gate], [door + gate, right]]) { for (let x = a; x < b; x += 0.14) pale(x, pick); pick.push(box(b - a, 0.06, 0.03, (a + b) / 2, 0.22, -0.03), box(b - a, 0.06, 0.03, (a + b) / 2, 0.62, -0.03)); for (let x = a; x <= b; x += 2.4) pick.push(box(0.1, 0.95, 0.1, x, 0.47, -0.05)); pick.push(box(0.12, 1.05, 0.12, b, 0.52, -0.05)); }
  const pk = merged(pick.map((p) => (p.index ? p.toNonIndexed() : p)), white); pk.position.set(0, ground, fence); g.add(pk);
  for (let x = 0.07; x < gate * 2 - 0.1; x += 0.14) pale(x, gateParts); gateParts.push(box(gate * 2 - 0.1, 0.06, 0.03, gate - 0.05, 0.22, -0.03), box(gate * 2 - 0.1, 0.06, 0.03, gate - 0.05, 0.62, -0.03));
  const gt = merged(gateParts.map((p) => (p.index ? p.toNonIndexed() : p)), white); gt.position.set(door - gate, ground, fence); gt.rotation.y = 0.55; g.add(gt);
  // Mowing stripes: the lawn was cut this morning, up and back.
  const c = document.createElement("canvas"); c.width = 64; c.height = 4; const cx = c.getContext("2d"); cx.fillStyle = "rgba(220,240,160,.05)"; cx.fillRect(0, 0, 32, 4); cx.fillStyle = "rgba(20,40,0,.05)"; cx.fillRect(32, 0, 32, 4);
  const st = new THREE.CanvasTexture(c); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.magFilter = THREE.LinearFilter; const span = to - from + 40; st.repeat.set(span / 3.2, 1);
  const mow = new THREE.Mesh(new THREE.PlaneGeometry(span, 40), new THREE.MeshStandardMaterial({ map: st, transparent: true, depthWrite: false, roughness: 1 })); mow.rotation.x = -Math.PI / 2; mow.position.set((from + to) / 2, ground + 0.003, fence + 20.2); mow.renderOrder = 1; g.add(mow);
  scene.userData.foliage ||= [];
  return g;
}

/**
 * A four-panel door in its casing, standing open into the room. The casing goes on both faces of the wall;
 * `open` is how far it has swung, in radians.
 */
export function doorway(w, h, thick, { paint, brass, open = 2.85 }) {
  const g = new THREE.Group(), c = 0.075, casing = [];
  for (const z of [0.012, -thick - 0.012]) casing.push(box(c, h + c, 0.022, -w / 2 - c / 2, (h + c) / 2, z), box(c, h + c, 0.022, w / 2 + c / 2, (h + c) / 2, z), box(w + 2 * c, c, 0.022, 0, h + c / 2, z));
  casing.push(box(w, 0.012, thick, 0, h - 0.006, -thick / 2), box(0.012, h, thick, -w / 2 + 0.006, h / 2, -thick / 2), box(0.012, h, thick, w / 2 - 0.006, h / 2, -thick / 2), box(w + 0.02, 0.018, thick + 0.04, 0, 0.009, -thick / 2));
  g.add(merged(casing, paint));
  const lw = w - 0.02, lh = h - 0.02, leaf = [box(lw, lh, 0.04, -lw / 2, lh / 2 + 0.005, 0)];
  for (const [y, ph] of [[0.62, 0.95], [1.62, 0.7]]) for (const x of [-lw * 0.27, -lw * 0.73]) leaf.push(box(lw * 0.36, 0.022, 0.012, x, y - ph / 2, 0.024), box(lw * 0.36, 0.022, 0.012, x, y + ph / 2, 0.024), box(0.022, ph, 0.012, x - lw * 0.18, y, 0.024), box(0.022, ph, 0.012, x + lw * 0.18, y, 0.024));
  const hinge = new THREE.Group(); hinge.position.set(w / 2 - 0.005, 0, 0.03); hinge.rotation.y = open; g.add(hinge);
  hinge.add(merged(leaf, paint)); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), brass); knob.position.set(-lw + 0.07, 1.0, 0.055); knob.castShadow = true; hinge.add(knob);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.006), brass); plate.position.set(-lw + 0.07, 1.0, 0.024); hinge.add(plate);
  return g;
}
