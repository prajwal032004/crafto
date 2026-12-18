/* Long Sunday in three dimensions: a house with its front wall taken off, and the furniture that lives in it. */
import { THREE, stage, model, texture, softboxes, patch, calm } from "/lib/three-kit.js";
import { finish as photo, sky, garden, front, sash, holed, reveal, curtains, rug, picture, radiator, veranda, frontGarden, doorway } from "./dress.js";

const AT = "/sites/long-sunday/";
export const CLOTH = { navy: ["Midnight", "#1b2a4a"], oat: ["Oat", "#cdbb9b"], rust: ["Rust", "#a3401f"], moss: ["Moss", "#57613a"], rose: ["Plaster rose", "#c98d80"], ink: ["Ink", "#1d1c1e"], mustard: ["Mustard", "#b9831c"], sky: ["Wash blue", "#7d9bb5"] };
export const WALLS = { butter: ["Butter", "#e8c877"], clay: ["Clay", "#b86446"], sage: ["Sage", "#94a283"], dusk: ["Dusk", "#39506a"], bone: ["Bone", "#e6ddcd"], blush: ["Blush", "#dfaa98"], plum: ["Plum", "#5b3240"] };
/** Each piece: its file, and how far to turn it so that it faces you. The scans are already life size. */
export const PIECES = { nap: ["lounge"], matinee: ["sofa"], cup: ["arm"], crumbs: ["round"], feet: ["bench", Math.PI / 2], reach: ["side"], sight: ["cabinet"], somewhere: ["drawers"], half: ["shelf", -Math.PI / 2], dusk: ["lamp"], plant: ["plant"], vase: ["vase"], pot: ["pot"], jug: ["jug"], books: ["books"] };

let skin;
/** A fresh copy of a piece, standing on the floor at its real size, facing you. */
export async function piece(id) {
  const [file, face = 0] = PIECES[id], { scene } = await model(`${AT}${file}.glb`), inner = scene.clone(true), g = new THREE.Group(), mats = new Map();
  inner.traverse((o) => { if (!o.isMesh) return; if (!mats.has(o.material)) mats.set(o.material, o.material.clone()); o.material = mats.get(o.material); o.castShadow = o.receiveShadow = true; });
  inner.rotation.y += face; const s = 1, box = new THREE.Box3().setFromObject(inner, true); const c = box.getCenter(new THREE.Vector3()); inner.position.x -= c.x; inner.position.z -= c.z; inner.position.y -= file === "lamp" ? box.max.y : box.min.y; g.add(inner);
  g.userData = { id, size: box.getSize(new THREE.Vector3()), mats: [...mats.values()] }; const by = (t) => [...mats.values()].find((m) => m.name.includes(t));
  if (file === "sofa") { const m = by("fabric"); m.sheen = 1; m.sheenRoughness = 0.38; m.roughness = 0.82; g.userData.cloth = (c) => { const k = new THREE.Color(c); m.color.copy(k).multiplyScalar(0.62); m.sheenColor?.copy(k).lerp(new THREE.Color("#fff"), 0.25).multiplyScalar(0.55); }; by("legs").color.set("#2a1c12"); by("feet").color.set("#b98d52"); }
  if (file === "arm") { const m = by("pillow"); m.map = null; m.roughness = 0.75; m.roughnessMap = null; m.metalnessMap = null; m.metalness = 0; m.needsUpdate = true; g.userData.cloth = (c) => m.color.set(c); }
  if (file === "lounge") { skin ??= texture(`${AT}skin.webp`, false).then((t) => { t.flipY = false; return t; }); const t = await skin, m = [...mats.values()][0], u = { tint: { value: new THREE.Color("#5a2f1c") }, skin: { value: t } }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D skin;uniform vec3 tint;").replace("#include <map_fragment>", "#include <map_fragment>\nvec3 sk=texture2D(skin,vMapUv).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,tint*(.35+sk.g*1.15),sk.r);"); }; g.userData.cloth = (c) => u.tint.value.set(c); }
  if (file === "lamp") { const glass = [...mats.values()]; g.userData.glow = (k) => glass.forEach((m) => { if (/globe|glass/.test(m.name)) { m.emissive?.set("#ffc98a"); m.emissiveMap = m.map; m.emissiveIntensity = k * 0.42; m.needsUpdate = !m.userData.lit; m.userData.lit = true; } }); g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); }
  const moving = []; inner.traverse((o) => { const n = o.name; if (file === "cabinet" && /door_(l|r)/.test(n)) moving.push({ o, x: /_l/.test(n) ? 0.42 : -0.42 }); if (file === "drawers" && /drawer_0\d$/.test(n)) moving.push({ o, z: 0.3 }); }); moving.forEach((m) => { m.home = m.o.position.clone(); });
  g.userData.parts = moving; g.userData.open = (k) => moving.forEach((m, i) => { const q = Math.min(1, Math.max(0, k * 1.6 - (m.z ? i * 0.18 : 0))); m.o.position.copy(m.home); if (m.z) m.o.position.z += m.z * q / s; else m.o.position.x += m.x * q / s * 0; });
  return g;
}

/** Lights shared by every scene: a window's worth of sun, the room's own bounce, and an evening. */
export function daylight(S, { span = 6, env = 0.5 } = {}) {
  const { scene, renderer, small } = S; scene.environment = softboxes(renderer, [{ at: [-9, 5, 6], size: [7, 6], power: 5, colour: "#fff3df" }, { at: [8, 5, 5], size: [6, 5], power: 1.6, colour: "#dfeaff" }, { at: [0, 10, 0], size: [16, 10], power: 1.3, colour: "#fff8ec" }, { at: [0, 2, 14], size: [20, 6], power: 0.7, colour: "#fff4e4" }], "#6b6259"); scene.environmentIntensity = env;
  const sun = new THREE.DirectionalLight("#ffdba6", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1536 : 3072, small ? 1536 : 3072); Object.assign(sun.shadow.camera, { left: -span, right: span, top: Math.max(5, span * 0.8), bottom: -Math.max(4, span * 0.8), near: 0.5, far: 48 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4; scene.add(sun, sun.target);
  const bounce = new THREE.HemisphereLight("#fff6e6", "#d9b48c", 1.5); scene.add(bounce); const bulbs = [];
  const day = { sun, bounce, k: 1, want: 1, bulb(x, y, z, power = 9) { const l = new THREE.PointLight("#ffd3a0", 0, 9, 1.35); l.position.set(x, y, z); if (!small && bulbs.length < 2) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.003; l.shadow.radius = 5; } l.userData.power = power; scene.add(l); bulbs.push(l); return l; }, aim(x) { sun.target.position.set(x + 0.3, 0.95, -0.6); sun.position.set(x - 11.6, 6.9, 17.4); }, lamps: [],
    set(k) { day.k = k; const e = 1 - k; sun.intensity = 3.4 * k; bounce.intensity = 0.62 + 0.88 * k; bounce.color.set("#8ea4cf").lerp(new THREE.Color("#fff6e6"), k); scene.environmentIntensity = env * (0.34 + 0.66 * k); bulbs.forEach((b) => (b.intensity = b.userData.power * e)); day.lamps.forEach((g) => g.userData.glow?.(0.12 * k + 2.6 * e)); },
    step(d) { if (Math.abs(day.want - day.k) < 0.002) { if (day.k !== day.want) { day.set(day.want); return true; } return false; } day.set(day.k + (day.want - day.k) * (calm() ? 1 : 1 - Math.exp(-2.6 * d))); return true; } };
  return day;
}

/** A front wall that only exists as a shadow: its windows cut the sun into panes on the wall and floor. */
export function panes(windows, { y = 2.72, z = 3.4, w = 2.05, h = 1.75, above = 4, below = 4, ends } = {}) {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), g = new THREE.Group(); const add = (a, b, c, d) => { const p = new THREE.Mesh(new THREE.BoxGeometry(c, d, 0.04), m); p.position.set(a, b, 0); p.castShadow = true; g.add(p); };
  const [from, to] = ends || [windows[0] - 14, windows.at(-1) + 14]; add((from + to) / 2, h / 2 + above / 2, to - from, above); add((from + to) / 2, -h / 2 - below / 2, to - from, below); let edge = from;
  for (const x of windows) { add((edge + x - w / 2) / 2, 0, x - w / 2 - edge, h); edge = x + w / 2; add(x, 0, 0.055, h); add(x, 0.3, w, 0.055); } add((edge + to) / 2, 0, to - edge, h); g.position.set(0, y, z); return g;
}

const finish = async () => { const [floor, floorN, wallN] = await Promise.all([texture(`${AT}floor.webp`), texture(`${AT}floor-n.webp`, false), texture(`${AT}wall-n.webp`, false)]); for (const t of [floor, floorN, wallN]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { floor, floorN, wallN }; };
export async function shellOf() { const t = await finish(); return { floor(w, d, tone = "#fff") { const f = t.floor.clone(), n = t.floorN.clone(); f.repeat.set(w / 2.1, d / 2.1); n.repeat.copy(f.repeat); return new THREE.MeshStandardMaterial({ map: f, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.52, color: tone, envMapIntensity: 0.9 }); }, wall(w, h, tone) { const n = t.wallN.clone(); n.repeat.set(w / 1.6, h / 1.6); return new THREE.MeshStandardMaterial({ color: tone, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.94 }); } }; }

/**
 * The five rooms, left to right. Furniture is [piece, x, z, turn, height]. A window is on the back wall or the right
 * wall, at `x` along it; rugs are [kind, x, z, width, depth]; pictures are [wall, along, up, width, height, palette].
 */
const W = 4.8, H = 2.95, D = 3.7, DOOR = 0.42;
const ART = [["#efe6d4", "#a3401f", "#2b2118", "#e8c877"], ["#2d3a4f", "#dfaa98", "#e8c877", "#f3ead9"], ["#e6ddcd", "#57613a", "#b86446", "#2b2118"], ["#d9cbb3", "#39506a", "#a3401f", "#efe6d4"], ["#b86446", "#f3ead9", "#2b2118"]];
export const ROOMS = [
  { wall: "butter", window: 1, set: [["nap", 0.5, 0, -0.45], ["crumbs", -1.0, 0.5, 0], ["vase", -1.15, 0.45, 0, 0.49], ["plant", -1.85, -1.25, 0.6], ["dusk", 0.5, -0.2, 0, 2.95]], cloth: "rust", win: ["back", -0.5, 1.25, 1.5], rug: ["berber", -0.2, 0.3, 2.8, 2.05], art: [["back", 1.55, 1.75, 0.6, 0.78, 0]], linen: "#efe3cb" },
  { wall: "blush", window: 1, set: [["matinee", 0.15, -0.85, 0], ["feet", 0.15, 0.55, 0], ["reach", -1.55, -0.85, 0], ["jug", -1.55, -0.85, 0.5, 0.55], ["books", 0.35, 0.55, 0, 0.39]], cloth: "moss", win: ["back", 0.15, 1.55, 1.3], rug: ["kilim", 0.15, 0.4, 2.7, 1.75], art: [["left", 0.85, 1.6, 0.62, 0.82, 1]], linen: "#ecdccb" },
  { wall: "sage", window: 1, set: [["cup", -1.0, -0.1, 0.7], ["cup", 1.05, -0.15, -0.7], ["reach", 0.02, -0.55, 0], ["pot", 0.02, -0.55, 0, 0.55], ["plant", 1.9, -1.25, 2]], cloth: "oat", win: ["back", 0.02, 1.2, 1.5], rug: ["jute", 0, -0.05, 2.4, 2.4], art: [["left", 0.2, 1.65, 0.7, 0.9, 2]], linen: "#e8e1cc" },
  { wall: "dusk", window: 0, set: [["sight", 0.2, -1.45, 0], ["vase", -0.65, -1.45, 0, 0.68], ["jug", -0.35, -1.42, 2.2, 0.68], ["books", 0.95, -1.5, 0, 0.68], ["dusk", -1.5, -0.6, 0, 2.95]], cloth: "ink", rug: ["wool", 0.2, 0.25, 2.5, 1.6], art: [["back", 0.2, 1.62, 1.45, 0.82, 3], ["right", -0.95, 1.6, 0.5, 0.66, 4]], linen: "#d9cdb8" },
  { wall: "bone", window: 1, set: [["somewhere", -1.05, -1.45, 0], ["half", 0.95, -1.5, 0], ["pot", -1.2, -1.45, 1, 1.5], ["nap", 0.15, 0.35, 0.5]], cloth: "navy", win: ["right", 0.25, 1.2, 1.5], rug: ["wool", 0.15, 0.4, 2.2, 1.7], art: [], linen: "#ddd2bf" },
];

export async function house(box, { signal, progress } = {}) {
  const S = stage(box, { signal, progress, fov: 26, exposure: 1, tone: THREE.NeutralToneMapping }); if (!S) return null; const { scene, camera } = S;
  const look2 = photo(S), tint = sky(scene), day = daylight(S, { span: 5.4, env: 0.55 }), paper = await shellOf(), rooms = [], cream = new THREE.MeshStandardMaterial({ color: "#f1e8d8", roughness: 0.9, emissive: "#f1e8d8", emissiveIntensity: 0.12 });
  const full = W * ROOMS.length, t = 0.14, from = -W / 2 - t / 2, to = full - W / 2 + t / 2, mid = (full - W) / 2;
  const slab = (w, h, d, x, y, z, m = cream) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const timber = new THREE.MeshStandardMaterial({ color: "#f5f0e6", roughness: 0.45 }), glass = new THREE.MeshStandardMaterial({ color: "#b9c9cf", transparent: true, opacity: 0.16, roughness: 0.02, envMapIntensity: 2.4, depthWrite: false });
  const shine = new THREE.MeshStandardMaterial({ color: "#8fa3ab", transparent: true, opacity: 0.42, roughness: 0.04, envMapIntensity: 2.6, depthWrite: false, emissive: "#ffc57a", emissiveIntensity: 0 });
  const wallN = (await texture(`${AT}wall-n.webp`, false)).clone(); wallN.wrapS = wallN.wrapT = THREE.RepeatWrapping; wallN.repeat.set(1 / 1.6, 1 / 1.6);
  const brass = new THREE.MeshStandardMaterial({ color: "#c79a52", metalness: 1, roughness: 0.28 }), render = new THREE.MeshStandardMaterial({ color: "#ede3d1", roughness: 0.93, normalMap: wallN, normalScale: new THREE.Vector2(0.5, 0.5) }), iron = new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: 0.5 });
  scene.add(panes(ROOMS.flatMap((r, i) => (r.window ? [i * W - 1.95] : [])), { y: 1.95, z: D / 2 + 0.035, w: 2.1, h: 1.7, above: H - 1.95 - 0.85 + 0.2, below: 1.95 - 0.85, ends: [from, to] })); const grow = garden(scene, { from, to, small: S.small });
  await Promise.all(ROOMS.map(async (r, i) => {
    const cx = i * W, g = new THREE.Group(); g.position.x = cx; scene.add(g); const tone = WALLS[r.wall][1], plane = (w, h, m, x, y, z, rx = 0, ry = 0, geo = new THREE.PlaneGeometry(w, h)) => { const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; g.add(p); return p; };
    const paint = paper.wall(W, H, tone), cut = paper.wall(1, 1, tone), sides = { back: [W, 0, -D / 2, 0], left: [D, -W / 2 + t / 2 + 0.006, 0, Math.PI / 2], right: [D, W / 2 - t / 2 - 0.006, 0, -Math.PI / 2] }, home = { g, paint, items: [], cloth(c) { const hex = CLOTH[c][1]; home.items.forEach((p) => p.userData.cloth?.(hex)); S.dirty = true; } };
    // Each wall stands in its own frame, facing into the room, so a window or a picture is placed the same way on any of them.
    for (const [side, [len, x, z, ry]] of Object.entries(sides)) {
      const f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = ry; g.add(f); const win = r.win?.[0] === side && r.win;
      // Rooms open into each other through a doorway near the front, so it reads as one home, room after room.
      const dx = side === "left" && i > 0 ? -DOOR : side === "right" && i < ROOMS.length - 1 ? DOOR : null;
      if (dx !== null && side === "right") { const d = doorway(0.9, 2.08, t + 0.012, { paint: timber, brass }); d.position.set(dx, 0, 0); d.traverse((o) => { o.castShadow = o.receiveShadow = o.isMesh; }); f.add(d); }
      if (!win && dx === null) { const p = new THREE.Mesh(new THREE.PlaneGeometry(len, H), paint); p.position.y = H / 2; p.receiveShadow = true; f.add(p); }
      else if (!win) { const p = new THREE.Mesh(holed(len, H, [], [[dx, 0.9, 2.08]]), cut); p.position.y = H / 2; p.receiveShadow = true; f.add(p); }
      else {
        const [, wx, ww, wh] = win, wy = 0.95 + wh / 2 - H / 2, p = new THREE.Mesh(holed(len, H, [[wx, wy, ww, wh]], dx === null ? [] : [[dx, 0.9, 2.08]]), cut); p.position.y = H / 2; p.receiveShadow = true; f.add(p);
        const rv = reveal(ww, wh, 0.24, cut); rv.position.set(wx, 0.95 + wh / 2, 0); f.add(rv); const s = sash(ww, wh, { paint: timber, glass, sill: false }); s.position.set(wx, 0.95 + wh / 2, -0.2); f.add(s);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.12, 0.035, 0.3), timber); sill.position.set(wx, 0.95 - 0.018, -0.1); sill.castShadow = sill.receiveShadow = true; f.add(sill);
        const c = curtains(ww, 0.95 + wh + 0.22, r.linen); c.position.x = wx; c.position.z = 0.09; f.add(c); home.drape = c;
        if (side === "back" && i !== 1) { const rad = radiator(Math.min(1.1, ww - 0.1), iron); rad.position.set(wx, 0, 0.06); f.add(rad); }
      }
      for (const [on, along, up, aw, ah, pal] of r.art) if (on === side) { const a = picture(aw, ah, ART[pal], i * 13 + pal + 3, pal % 2 ? "#1f1a16" : "#7a5634"); a.position.set(along, up, 0.004); a.traverse((o) => { o.castShadow = o.isMesh; }); f.add(a); }
    }
    plane(W, D, paper.floor(W, D, ["#fff", "#e8cdb4", "#fff", "#bfae9f", "#fff5e6"][i]), 0, 0, 0, -Math.PI / 2); plane(W, D, new THREE.MeshStandardMaterial({ color: "#f4ede0", roughness: 1 }), 0, H, 0, Math.PI / 2);
    // Skirting at the floor, and a plaster cornice where the walls meet the ceiling.
    const a0 = DOOR - 0.53, b0 = DOOR + 0.53, split = (x, has) => (has ? [[a0 + D / 2, x, (a0 - D / 2) / 2, Math.PI / 2], [D / 2 - b0, x, (b0 + D / 2) / 2, Math.PI / 2]] : [[D, x, 0, Math.PI / 2]]); for (const [w, x, z, ry] of [[W, 0, -D / 2 + 0.012, 0], ...split(-W / 2 + t / 2 + 0.012, i > 0), ...split(W / 2 - t / 2 - 0.012, i < ROOMS.length - 1)]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, 0.024), cream); b.position.set(x, 0.055, z); b.rotation.y = ry; b.receiveShadow = true; g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.07), cream); c.position.set(x, H - 0.035, z); c.rotation.y = ry; c.receiveShadow = true; g.add(c); } for (const [has, x] of [[i > 0, -W / 2 + t / 2 + 0.012], [i < ROOMS.length - 1, W / 2 - t / 2 - 0.012]]) if (has) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.07), cream); c.position.set(x, H - 0.035, DOOR); c.rotation.y = Math.PI / 2; g.add(c); }
    const [rk, rx, rz, rw, rd] = r.rug, mat = rug(rk, rw, rd); mat.position.x = rx; mat.position.z = rz; g.add(mat);
    await Promise.all(r.set.map(async ([id, x, z, turn, y = 0]) => { const p = await piece(id); if (signal.aborted) return; p.position.set(x, y, z); p.rotation.y = turn; g.add(p); home.items.push(p); if (id === "dusk") { day.lamps.push(p); day.bulb(cx + x, 1.95, z, 13); } else if (!y) { const s = p.userData.size, f = patch(s.x * 1.5, s.z * 1.5, 0.38, "40,20,5"); f.position.set(x, 0.016, z); f.rotation.z = turn; g.add(f); } }));
    // The front, which goes down into the garden when you come to this room.
    const face = front(W, H + 0.36, { door: i === 2, paint: timber, glass: shine, wall: render }); face.position.set(cx, H / 2, D / 2 + 0.18); face.traverse((o) => { o.castShadow = false; o.receiveShadow = o.isMesh; }); scene.add(face); home.face = face;
    home.cloth(r.cloth); rooms[i] = home;
  }));
  await grow; if (signal.aborted) return null;
  for (let i = 0; i <= ROOMS.length; i++) { const x = (i - 0.5) * W; if (i === 0 || i === ROOMS.length) { slab(t, H + 0.36, D, x, H / 2, 0); continue; } const a = DOOR - 0.45, b = DOOR + 0.45; slab(t, H + 0.36, a + D / 2, x, H / 2, (a - D / 2) / 2); slab(t, H + 0.36, D / 2 - b, x, H / 2, (b + D / 2) / 2); slab(t, H + 0.18 - 2.08, 0.9, x, (2.08 + H + 0.18) / 2, DOOR); } slab(full + t, 0.18, D + 0.02, mid, -0.095, 0); slab(full + t, 0.18, D + 0.02, mid, H + 0.095, 0);
  for (const x of [from - 0.12, to + 0.12]) { const c = slab(0.3, H + 0.36, D + 0.42, x, H / 2, 0.09, render); c.castShadow = false; }
  // A clay-tile roof with a chimney, so it is a house and not a shelf.
  const [tiles, brick] = await Promise.all([texture(`${AT}roof.webp`), texture(`${AT}brick.webp`)]); tiles.wrapS = tiles.wrapT = brick.wrapS = brick.wrapT = THREE.RepeatWrapping; tiles.repeat.set(0.9, 0.9); brick.repeat.set(0.9, 0.9);
  const ridge = new THREE.Shape([new THREE.Vector2(-D / 2 - 0.7, 0), new THREE.Vector2(D / 2 + 0.7, 0), new THREE.Vector2(0, 2.35)]), roof = new THREE.Mesh(new THREE.ExtrudeGeometry(ridge, { depth: to - from + 0.9, bevelEnabled: false }), [render, new THREE.MeshStandardMaterial({ map: tiles, color: "#e6a283", roughness: 0.8 })]);
  roof.rotation.y = Math.PI / 2; roof.position.set(from - 0.45, H + 0.18, 0); roof.castShadow = roof.receiveShadow = true; scene.add(roof);
  const fascia = slab(to - from + 0.9, 0.16, 0.06, mid, H + 0.2, D / 2 + 0.68, timber); fascia.castShadow = false;
  const bricks = new THREE.MeshStandardMaterial({ map: brick, color: "#b98b78", roughness: 0.95 }); for (const cx of [3 * W + 1.2, 0.6 * W]) { slab(0.7, 2.6, 0.6, cx, H + 2.1, -0.55, bricks); for (const dx of [-0.16, 0.16]) slab(0.16, 0.34, 0.16, cx + dx, H + 3.57, -0.55, new THREE.MeshStandardMaterial({ color: "#9c5a3c", roughness: 0.8 })); }
  // Dormers in the roof, each a small gabled box with its own window.
  for (const dx of [1 * W, 3 * W - 0.6]) { const d = new THREE.Group(); d.position.set(dx, H + 0.75, D / 2 - 0.35); scene.add(d); const bodyM = render; const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.6), bodyM); b1.position.set(0, 0.52, -0.5); b1.castShadow = b1.receiveShadow = true; d.add(b1); const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.95, 0), new THREE.Vector2(0.95, 0), new THREE.Vector2(0, 0.55)]), { depth: 2.0, bevelEnabled: false }), [render, new THREE.MeshStandardMaterial({ map: tiles, color: "#e6a283", roughness: 0.8 })]); cap.position.set(0, 1.05, -1.6); cap.castShadow = cap.receiveShadow = true; d.add(cap); const s2 = sash(0.9, 0.85, { paint: timber, glass: shine, sill: false }); s2.position.set(0, 0.55, 0.31); d.add(s2); }
  // Gutters and a downpipe at each end, because water has to go somewhere.
  const lead = new THREE.MeshStandardMaterial({ color: "#3a3936", metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide }), gut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, to - from + 0.9, 16, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), lead); gut.position.set(mid, H + 0.17, D / 2 + 0.76); scene.add(gut);
  for (const x of [from - 0.35, to + 0.35]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, H + 0.7, 10), lead); p.position.set(x, (H - 0.52) / 2, D / 2 + 0.76); p.castShadow = true; scene.add(p); }
  scene.add(veranda({ from, to, D, H, rooms: ROOMS.length, door: 2 * W })); await frontGarden(scene, { from, to, door: 2 * W, z1: D / 2 + 2.3, small: S.small });
  const sunSpan = (s) => { const c = day.sun.shadow.camera; if (Math.abs(c.right - s) < 0.05) return; c.left = -s; c.right = s; c.top = 10; c.bottom = -10; c.updateProjectionMatrix(); }; day.sun.shadow.camera.right = 0;
  const aim = { x: mid, y: 1.6, z: 31, lift: 3.1, turn: 0, out: 1 }, cam = { ...aim, z: 37 }, look = { x: 0, y: 0 }; day.set(1); day.aim(mid); let k0 = -1;
  // One sun for the whole plot, its shadow drawn once and again only when something that casts one moves (the curtains).
  sunSpan(15); day.sun.shadow.mapSize.set(S.small ? 2048 : 4096, S.small ? 2048 : 4096); S.renderer.shadowMap.autoUpdate = false; S.renderer.shadowMap.needsUpdate = true;
  // Things that follow the hour: the sky, the window glass, the curtains and the glow around the lamps.
  const hour = (k) => { tint(k); cream.emissiveIntensity = 0.02 + 0.1 * k; shine.emissiveIntensity = 1.6 * (1 - k); shine.opacity = 0.42 + 0.3 * (1 - k); rooms.forEach((r) => r.drape?.userData.close(ease(1 - k))); look2.glow(1 - k); };
  S.frame = (time, d) => {
    let moved = day.step(d); if (day.k !== k0) { k0 = day.k; hour(day.k); S.renderer.shadowMap.needsUpdate = true; moved = true; }
    const k = calm() ? 1 : 1 - Math.exp(-3.2 * d); for (const f in aim) { const s = aim[f] - cam[f]; if (Math.abs(s) > 1e-4) { cam[f] += s * k; moved = true; } } cam.lx = (cam.lx || 0) + (look.x - (cam.lx || 0)) * k * 0.6; cam.ly = (cam.ly || 0) + (look.y - (cam.ly || 0)) * k * 0.6; if (Math.abs(look.x - cam.lx) > 1e-3) moved = true;
    // A room's front sinks as the camera arrives at it, and only once we are past the garden.
    rooms.forEach((r, i) => { const near = clampTo(1 - Math.abs(cam.x - i * W) / (W * 0.8)), want = ease(near) * (1 - cam.out), y = H / 2 - want * (H + 1.1); if (Math.abs(r.face.position.y - y) > 1e-4) { r.face.position.y = y; r.face.visible = want < 0.995; } });
    const tall = Math.max(1, 1.5 / S.wide), z = cam.z * tall ** 0.62; camera.position.set(cam.x + cam.lx * 0.7 + cam.turn * 2.5, cam.lift - cam.ly * 0.25, z); camera.lookAt(cam.x + cam.lx * 0.12, cam.y, 0);
    return moved;
  };
  box.stage = S; await S.go(); return { S, rooms, day, aim, cam, look, W, mid };
}
const clampTo = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x);

/** One piece on a paper sweep, to walk around, with its measurements on request. */
export async function plinth(box, { signal, progress, id, wall = "sage", cloth } = {}) {
  const S = stage(box, { signal, progress, fov: 28, exposure: 1, tone: THREE.NeutralToneMapping }); if (!S) return null; const { scene, camera } = S, day = daylight(S, { span: 9, env: 0.6 });
  const prof = new THREE.Shape(); prof.moveTo(9, 0); prof.lineTo(-1.6, 0); prof.quadraticCurveTo(-3, 0, -3, 1.4); prof.lineTo(-3, 8); const pts = prof.getPoints(40), geo = new THREE.BufferGeometry(), pos = [], idx = []; pts.forEach((p, i) => { pos.push(-16, p.y, p.x, 16, p.y, p.x); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const paper = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, color: WALLS[wall][1] }), sweep = new THREE.Mesh(geo, paper); sweep.receiveShadow = true; scene.add(sweep); scene.background = new THREE.Color(WALLS[wall][1]);
  scene.add(panes([-2.55], { y: 3.0, z: 3.6, w: 2.7, h: 2.5 })); day.aim(0);
  const it = await piece(id); if (signal.aborted) return null; const z = it.userData.size, hang = id === "dusk"; scene.add(it); if (hang) it.position.y = 2.05; if (hang) { day.lamps.push(it); day.bulb(0, 1.25, 0, 10); } else { const f = patch(z.x * 1.5, z.z * 1.6, 0.4, "30,18,8"); f.position.y = 0.004; scene.add(f); }
  const rule = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#1d1a16", transparent: true, opacity: 0, depthTest: false })); rule.renderOrder = 9; const [hx, hz] = [z.x / 2 + 0.08, z.z / 2 + 0.08], top = hang ? 2.05 : z.y, low = hang ? 2.05 - z.y : 0.01; rule.geometry.setFromPoints([[-hx, low, hz], [hx, low, hz], [hx, low, hz], [hx, low, -hz], [hx, low, -hz], [hx, top, -hz], [-hx, low, hz - 0.05], [-hx, low, hz + 0.05], [hx, low, hz - 0.05], [hx, low, hz + 0.05], [hx - 0.05, top, -hz], [hx + 0.05, top, -hz]].map((p) => new THREE.Vector3(...p))); scene.add(rule);
  const marks = [[0, low, hz + 0.1], [hx + 0.12, low, 0], [hx + 0.1, (top + low) / 2, -hz]].map((p) => new THREE.Vector3(...p)), v = new THREE.Vector3(), big = Math.max(z.x * 0.92, z.y * 1.25, z.z), mid = hang ? 2.05 - z.y / 2 : z.y * 0.46;
  const api = { S, day, item: it, spin: { yaw: 0.5, pitch: 0.16 }, size: z, rule: 0, open: 0, shift: [0, 0], onmarks: null, cloth: (c) => { it.userData.cloth?.(CLOTH[c][1]); S.dirty = true; }, wall(w) { api.to = new THREE.Color(WALLS[w][1]); } }; api.cloth(cloth || "rust"); api.to = paper.color.clone(); let o = 0, ru = 0; day.set(1);
  S.frame = (t, d) => { let m = day.step(d); const k = calm() ? 1 : 1 - Math.exp(-5 * d); if (Math.abs(paper.color.r - api.to.r) + Math.abs(paper.color.g - api.to.g) + Math.abs(paper.color.b - api.to.b) > 0.002) { paper.color.lerp(api.to, k); m = true; } scene.background.copy(paper.color).multiplyScalar(0.25 + 0.75 * day.k); if (Math.abs(o - api.open) > 1e-3) { o += (api.open - o) * k; it.userData.open(o); m = true; } if (Math.abs(ru - api.rule) > 1e-3) { ru += (api.rule - ru) * k; rule.material.opacity = ru; m = true; } m = api.each?.(t, d) || m;
    const far = (big * 2.15 + 1.1) * Math.max(1, 1.25 / S.wide) ** 0.8, { yaw, pitch } = api.spin; camera.position.set(Math.sin(yaw) * Math.cos(pitch) * far, mid + Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far); camera.lookAt(0, mid, 0); camera.setViewOffset(S.w, S.h, -api.shift[0] * S.w, -api.shift[1] * S.h, S.w, S.h); if (ru > 0.02) { camera.updateMatrixWorld(); api.onmarks?.(marks.map((p) => { v.copy(p).project(camera); return [(v.x * 0.5 + 0.5) * S.w, (0.5 - v.y * 0.5) * S.h]; }), ru); } else api.onmarks?.(null); return m; };
  await S.go(); return api;
}

/** An empty room to fill: two walls, a floor, and pieces you can pick up and move. */
export async function planner(box, { signal, progress, wide = 4.6, deep = 3.8, wall = "sage" } = {}) {
  const S = stage(box, { signal, progress, fov: 27, exposure: 1, tone: THREE.NeutralToneMapping }); if (!S) return null; const { scene, camera, canvas } = S, day = daylight(S, { span: 6, env: 0.6 }), mat = await shellOf(); scene.background = new THREE.Color("#f3ead9"); let room; const cream = new THREE.MeshStandardMaterial({ color: "#fbf5e9", roughness: 0.9, emissive: "#fbf5e9", emissiveIntensity: 0.35 });
  const api = { S, day, items: [], wide, deep, wall, picked: null, yaw: 0.62, onpick: null, onchange: null };
  const build = () => { if (room) { scene.remove(room); room.traverse((o) => { o.geometry?.dispose(); }); } room = new THREE.Group(); const { wide: w, deep: d } = api, h = 2.6, t = 0.12, tone = WALLS[api.wall][1]; const bx = (a, b, c, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); q.position.set(x, y, z); q.receiveShadow = true; q.castShadow = true; room.add(q); return q; };
    bx(w + t, 0.14, d + t, -t / 2, -0.075, -t / 2, cream); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat.floor(w, d, "#dcc3a6")); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; room.add(f); const p1 = mat.wall(w, h, tone), p2 = mat.wall(d, h, tone);
    bx(w + t, h, t, -t / 2, h / 2, -d / 2 - t / 2 - 0.004, cream); bx(t, h, d, -w / 2 - t / 2 - 0.004, h / 2, 0, cream); day.sun.intensity = 2.7; const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), p1); a.position.set(0, h / 2, -d / 2); a.receiveShadow = true; const b = new THREE.Mesh(new THREE.PlaneGeometry(d, h), p2); b.position.set(-w / 2, h / 2, 0); b.rotation.y = Math.PI / 2; b.receiveShadow = true; room.add(a, b); for (const [l, x, z, r] of [[w, 0, -d / 2 + 0.012, 0], [d, -w / 2 + 0.012, 0, Math.PI / 2]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(l, 0.1, 0.024), cream); s.position.set(x, 0.05, z); s.rotation.y = r; room.add(s); } scene.add(room); api.items.forEach(keep); S.dirty = true; };
  const keep = (g) => { const s = g.userData.size, r = Math.abs(Math.cos(g.rotation.y)), q = Math.abs(Math.sin(g.rotation.y)), hx = (s.x * r + s.z * q) / 2, hz = (s.x * q + s.z * r) / 2; g.position.x = Math.max(-api.wide / 2 + hx, Math.min(api.wide / 2 - hx, g.position.x)); g.position.z = Math.max(-api.deep / 2 + hz, Math.min(api.deep / 2 - hz, g.position.z)); if (g.userData.light) g.userData.light.position.set(g.position.x, 1.65, g.position.z); };
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 72), new THREE.MeshBasicMaterial({ color: "#1d1a16", transparent: true, opacity: 0.85, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; ring.renderOrder = 5; ring.visible = false; scene.add(ring);
  // Sun from over the right shoulder, so both walls catch it.
  day.sun.position.set(9, 6.6, 1.6); day.sun.target.position.set(0, 0.5, 0); day.aim = () => {};
  Object.assign(api, {
    async add(id, at = {}) { const g = await piece(id); if (signal.aborted) return; const n = api.items.length; g.position.set(at.x ?? ((n * 0.9) % api.wide) - api.wide / 2 + 0.6, id === "dusk" ? 2.6 : 0, at.z ?? (id === "sight" || id === "somewhere" || id === "half" ? -9 : 0.3)); g.rotation.y = at.r ?? 0; g.userData.cloth?.(CLOTH[at.c || "rust"][1]); g.userData.c = at.c || "rust"; if (id !== "dusk") { const z = g.userData.size, f = patch(z.x * 1.45, z.z * 1.45, 0.42, "40,20,5"); f.position.y = 0.006; f.raycast = () => {}; g.add(f); } if (id === "dusk") { g.userData.light = day.bulb(0, 1.65, 0, 9); day.lamps.push(g); day.set(day.k); } keep(g); scene.add(g); api.items.push(g); if (!at.quiet) api.pick(g); api.onchange?.(); S.dirty = true; return g; },
    pick(g) { api.picked = g; api.onpick?.(g); S.dirty = true; }, turn(by = Math.PI / 4) { const g = api.picked; if (!g) return; g.userData.to = (g.userData.to ?? g.rotation.y) + by; }, drop() { const g = api.picked; if (!g) return; scene.remove(g); if (g.userData.light) { scene.remove(g.userData.light); g.userData.light.userData.power = 0; } api.items.splice(api.items.indexOf(g), 1); api.pick(null); api.onchange?.(); }, recloth(c) { const g = api.picked; g?.userData.cloth?.(CLOTH[c][1]); if (g) g.userData.c = c; api.onchange?.(); S.dirty = true; },
    size(w, d) { api.wide = w; api.deep = d; build(); api.onchange?.(); }, paint(w) { api.wall = w; build(); api.onchange?.(); }, keep });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), off = new THREE.Vector3(); let drag = null, swing = null; const cast = (e) => { const b = canvas.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, camera); };
  box.style.touchAction = "none"; box.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; cast(e); const h = ray.intersectObjects(api.items, true)[0]; if (h) { let g = h.object; while (!api.items.includes(g)) g = g.parent; api.pick(g); ground.constant = -h.point.y; ray.ray.intersectPlane(ground, hit); off.copy(g.position).sub(hit); drag = g; } else { api.pick(null); swing = e.clientX; } box.setPointerCapture(e.pointerId); }, { signal });
  box.addEventListener("pointermove", (e) => { if (drag) { cast(e); if (ray.ray.intersectPlane(ground, hit)) { drag.position.x = hit.x + off.x; drag.position.z = hit.z + off.z; keep(drag); S.dirty = true; } } else if (swing !== null) { api.yaw = Math.max(0.12, Math.min(1.35, api.yaw - (e.clientX - swing) * 0.005)); swing = e.clientX; } else if (e.pointerType === "mouse") { cast(e); box.style.cursor = ray.intersectObjects(api.items, true).length ? "grab" : "default"; } }, { signal });
  for (const n of ["pointerup", "pointercancel"]) box.addEventListener(n, () => { if (drag) api.onchange?.(); drag = swing = null; }, { signal });
  build(); day.set(1); let yaw = api.yaw;
  S.frame = (t, d) => { let m = day.step(d); if (m) { cream.emissiveIntensity = 0.02 + 0.33 * day.k; scene.background.set("#1c2438").lerp(new THREE.Color("#f3ead9"), day.k); } const k = calm() ? 1 : 1 - Math.exp(-7 * d); for (const g of api.items) if (g.userData.to !== undefined && Math.abs(g.userData.to - g.rotation.y) > 1e-3) { g.rotation.y += (g.userData.to - g.rotation.y) * k; keep(g); m = true; } if (Math.abs(yaw - api.yaw) > 1e-3) { yaw += (api.yaw - yaw) * k; m = true; }
    const g = api.picked; ring.visible = !!g; if (g) { const s = g.userData.size; ring.scale.setScalar(Math.hypot(s.x, s.z) / 2 + 0.1); ring.position.x = g.position.x; ring.position.z = g.position.z; } const far = (Math.hypot(api.wide, api.deep) * 1.62 + 2.6) * Math.max(1, 1.35 / S.wide) ** 0.85; camera.position.set(Math.sin(yaw) * far * 0.86, far * 0.52, Math.cos(yaw) * far * 0.86); camera.lookAt(0, 0.75, 0); return m; };
  await S.go(); return api;
}
