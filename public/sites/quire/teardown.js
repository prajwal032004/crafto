/* Quire, taken apart. Loaded only when somebody asks to see inside, so the first visit stays light.
   Everything here is procedural: one material per kind of thing, merged geometry per layer,
   and instancing for the hundreds of tiny parts on the board. */
import { THREE, Buffers } from "/lib/three-kit.js";

const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/** What each part is, in the order it comes out. `lift` is how far it rises when the laptop is fully apart. */
export const PARTS = [
  ["screws", "Screws", "8 × P2, 3.4 mm", "Eight screws, all the same size. They come out in any order and go back in any order, which is the point.", -0.03, 0],
  ["bottom", "Bottom case", "1.1 mm recycled aluminium", "One sheet, pressed and milled. The four feet are glued on, and you will never need to take them off.", -0.06, 0.02],
  ["battery", "Battery", "2 terraced packs, 72 Wh", "Six lithium-polymer cells in two stepped packs, so they follow the curve of the case. Pull tabs, not glue.", 0.02],
  ["haptic", "Haptic engine", "Linear actuator, 4 ms", "There is no hinge under the trackpad. A coil nudges the glass sideways and your finger is sure it clicked.", 0.034],
  ["speakers", "Speakers", "2 × force-cancelling woofers", "Two sealed boxes, back to back with their own echo, so the bass arrives and the case does not buzz.", 0.04],
  ["io", "I/O boards", "Latch charging, 3 × USB-C", "Small boards for the ports you plug things into most, so a bent socket is a ten-minute repair, not a new board.", 0.046],
  ["board", "Logic board", "QB-14 rev 3, 10 layers", "Smaller than a postcard. Everything that thinks sits on it, and nothing on it spins.", 0.06],
  ["soc", "Q1 chip", "10 cores, 3 nm, heat spreader", "Ten cores under a nickel lid. The lid spreads the heat, the copper above takes it away.", 0.06],
  ["memory", "Memory", "16 GB, on package", "Right beside the chip, on the same carrier, because short wires are fast wires.", 0.06],
  ["nand", "Storage", "2 × NAND, 512 GB", "Two flash chips. Soldered down, which is why we tell you to choose the size you will want in five years.", 0.06],
  ["vrm", "Power delivery", "6 phases, chokes + capacitors", "The grey cubes are chokes and the small cans are capacitors. Together they turn battery voltage into chip voltage, quietly.", 0.06],
  ["wifi", "Wi-Fi and Bluetooth", "Wi-Fi 7, BT 5.4, 2 antennas", "A shielded module with two thin coax cables that climb up the hinge to antennas behind the screen.", 0.06],
  ["usbc", "USB-C controllers", "2 × QT-40, 40 Gb/s", "One for each side. They decide who charges whom, and how fast the pictures go.", 0.06],
  ["smc", "System controller", "QS-2, always on", "The small chip that is awake when everything else is asleep. It watches the lid, the battery and the temperature.", 0.06],
  ["flex", "Flex cables", "5 ribbons, ZIF connectors", "Amber film with copper inside. Each one lifts out with a fingernail, once the latch is up.", 0.082],
  ["thermal", "Heat sink", "Copper vapour chamber, fanless", "A sealed copper plate with a drop of water inside. It boils above the chip and condenses at the fins.", 0.1],
  ["top", "Top case", "Unibody, 412 g", "The sides, the palm rest and the hinge mount are one piece. That is why it does not flex.", 0.12, -0.17],
  ["plate", "Keyboard backplate", "0.3 mm steel, 34 screws", "The floor under every key. It is why the keys feel the same in the middle as at the edges.", 0.145, -0.17],
  ["deck", "Keyboard", "80 keys, 1.1 mm travel", "Each key on its own scissor, each one lit from below.", 0.17, -0.17],
  ["hinge", "Display hinge", "2 clutches, 40 N·cm", "Weighted so the base stays down while the lid comes up. It stops where you leave it.", 0.15, -0.19],
];

export function teardown(b, { sans = "system-ui, sans-serif", mono = "ui-monospace, monospace" } = {}) {
  const { w, d } = b, D = b.dims, floor = D.F + D.BOT, base = b.base;
  const groups = {}, lay = (id) => { const g = new THREE.Group(); g.name = id; base.add(g); groups[id] = g; return g; };

  /* ---------- Materials, one per kind ---------- */
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    chip: std({ color: "#121214", roughness: 0.42, metalness: 0.05 }),
    substrate: std({ color: "#1f3527", roughness: 0.5, metalness: 0.1 }),
    nickel: std({ color: "#a4a7ab", roughness: 0.34, metalness: 1 }),
    shield: std({ color: "#9a9da1", roughness: 0.45, metalness: 1 }),
    gold: std({ color: "#d9ad55", roughness: 0.28, metalness: 1 }),
    copper: std({ color: "#c77c4e", roughness: 0.3, metalness: 1 }),
    pad: std({ color: "#7f97a6", roughness: 0.92, metalness: 0 }),
    ferrite: std({ color: "#4a4c50", roughness: 0.6, metalness: 0.3 }),
    flex: std({ color: "#c98a2c", roughness: 0.38, metalness: 0.15 }),
    plastic: std({ color: "#18181a", roughness: 0.62 }),
    steel: std({ color: "#5c5f64", roughness: 0.38, metalness: 1 }),
    dark: std({ color: "#232427", roughness: 0.4, metalness: 0.85 }),
    coax: std({ color: "#2b2b2e", roughness: 0.5 }),
  };

  /* ---------- The board's skin: solder mask, copper traces, silkscreen, gold pads ---------- */
  const BW = Math.min(0.19, w * 0.6), BD = 0.07, bz = -d / 2 + 0.017 + BD / 2, TW = 2048, TH = Math.round((TW * BD) / BW);
  const [cc, cx] = canvas(TW, TH), [mc, mx] = canvas(TW, TH), u = (x) => ((x + BW / 2) / BW) * TW, v = (z) => ((z + BD / 2) / BD) * TH;
  cx.fillStyle = "#0e2116"; cx.fillRect(0, 0, TW, TH); mx.fillStyle = "#000"; mx.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 420; i++) {
    let x = rnd() * TW, y = rnd() * TH; const n = 2 + Math.floor(rnd() * 4), wd = rnd() < 0.15 ? 6 : rnd() < 0.5 ? 2.5 : 1.6;
    cx.beginPath(); mx.beginPath(); cx.moveTo(x, y); mx.moveTo(x, y);
    for (let k = 0; k < n; k++) { const len = 20 + rnd() * 180, dir = Math.floor(rnd() * 8) * (Math.PI / 4); x += Math.cos(dir) * len; y += Math.sin(dir) * len; cx.lineTo(x, y); mx.lineTo(x, y); }
    cx.strokeStyle = "#1c3d26"; cx.lineWidth = wd; cx.stroke(); mx.strokeStyle = "#7a7a7a"; mx.lineWidth = wd; mx.stroke();
  }
  for (let i = 0; i < 260; i++) { const x = rnd() * TW, y = rnd() * TH; cx.fillStyle = "#c79a45"; cx.beginPath(); cx.arc(x, y, 2.2, 0, 7); cx.fill(); mx.fillStyle = "#fff"; mx.fillRect(x - 2, y - 2, 4, 4); }
  const silk = (t, x, z, s = 15, a = 0) => { cx.save(); cx.translate(u(x), v(z)); cx.rotate(a); cx.fillStyle = "#e9eee6"; cx.font = `500 ${s}px ${mono}`; cx.fillText(t, 0, 0); cx.restore(); };
  const box2 = (x, z, a, c) => { cx.strokeStyle = "#e9eee6"; cx.lineWidth = 2; cx.strokeRect(u(x - a / 2) - 4, v(z - c / 2) - 4, (a / BW) * TW + 8, (c / BD) * TH + 8); };
  for (const [x, z] of [[-BW / 2 + 0.004, -BD / 2 + 0.004], [BW / 2 - 0.004, -BD / 2 + 0.004], [-BW / 2 + 0.004, BD / 2 - 0.004], [BW / 2 - 0.004, BD / 2 - 0.004]]) { cx.fillStyle = "#d8b45c"; cx.beginPath(); cx.arc(u(x), v(z), 22, 0, 7); cx.fill(); cx.fillStyle = "#0b0b0b"; cx.beginPath(); cx.arc(u(x), v(z), 12, 0, 7); cx.fill(); mx.fillStyle = "#fff"; mx.beginPath(); mx.arc(u(x), v(z), 22, 0, 7); mx.fill(); }
  silk("QB-14  820-0Q14-A  REV 3", -BW / 2 + 0.012, BD / 2 - 0.004, 22); silk("MADE FOR READING  2026", 0.02, BD / 2 - 0.004, 17);

  /* ---------- Chip tops: one atlas for every printed label ---------- */
  const [lc, lx] = canvas(1024, 512), atlas = {}; let ax = 0, ay = 0;
  const label = (key, lines, ink = "#9a9ca0", paper = null, h = 120) => {
    const wd = 240; if (ax + wd > 1024) { ax = 0; ay += 128; }
    if (paper) { lx.fillStyle = paper; lx.fillRect(ax, ay, wd, h); }
    lx.fillStyle = ink; lx.textBaseline = "top"; lines.forEach((t, i) => { lx.font = `${i ? 400 : 600} ${i ? 17 : 22}px ${mono}`; lx.fillText(t, ax + 14, ay + 14 + i * 26); });
    lx.beginPath(); lx.arc(ax + wd - 18, ay + h - 18, 5, 0, 7); lx.fill();
    atlas[key] = [ax / 1024, 1 - (ay + h) / 512, wd / 1024, h / 512]; ax += wd + 16;
  };
  label("soc", ["Q1", "QX1-2026 10C", "TW 2611  E2"], "#55585c");
  label("mem", ["QM-16", "LPDDR5X", "8GB 2611"]);
  label("nand", ["QN-256", "NAND 256GB", "KR 2609"]);
  label("usbc", ["QT-40", "USB4 40G"]);
  label("smc", ["QS-2", "SMC"]);
  label("wifi", ["QW-7", "WI-FI 7 BT5.4", "FCC ID: NONE"], "#4d5054");
  label("cell", ["Q-CELL  A2614", "Li-ion polymer  11.4 V  36 Wh", "Do not puncture. We mean it."], "#2f3134", "#c4c7cb", 120);
  const labelMat = new THREE.MeshStandardMaterial({ map: tex(lc), transparent: true, roughness: 0.5, metalness: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

  /* ---------- A bag of geometry per layer, merged into one mesh per material ---------- */
  const bags = new Map();
  const put = (layer, mat, geo, x, y, z, ry = 0) => { if (ry) geo.rotateY(ry); geo.translate(x, y, z); const k = `${layer}|${mat.uuid}`; if (!bags.has(k)) bags.set(k, { layer, mat, list: [] }); bags.get(k).list.push(geo); };
  const box = (layer, mat, x, y, z, a, h, c, ry = 0) => put(layer, mat, new THREE.BoxGeometry(a, h, c), x, y + h / 2, z, ry);
  const decal = (layer, key, x, y, z, a, c) => { const g = new THREE.PlaneGeometry(a, c).rotateX(-Math.PI / 2), uv = g.attributes.uv, [U, V, S, T] = atlas[key]; for (let i = 0; i < uv.count; i++) uv.setXY(i, U + uv.getX(i) * S, V + uv.getY(i) * T); put(layer, labelMat, g, x, y + 0.00002, z); };

  /* Screws: each its own little group, because each one comes out on its own. */
  const screwG = lay("screws"), screws = [], screwGeo = Buffers.mergeGeometries([new THREE.CylinderGeometry(0.0017, 0.0017, 0.0005, 20).translate(0, 0.00025, 0), new THREE.CylinderGeometry(0.0007, 0.0007, 0.0034, 12).translate(0, 0.0005 + 0.0017, 0)]);
  const lobe = (() => { const [c, x] = canvas(64, 64); x.fillStyle = "#6a6d72"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#111"; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(32 + Math.cos((i * 2 * Math.PI) / 5) * 11, 32 + Math.sin((i * 2 * Math.PI) / 5) * 11, 7, 0, 7); x.fill(); } x.beginPath(); x.arc(32, 32, 9, 0, 7); x.fill(); return tex(c); })();
  const screwMat = new THREE.MeshStandardMaterial({ color: "#8e9196", roughness: 0.35, metalness: 1, map: lobe });
  for (const sx of [-1, 1]) for (const z of [-d / 2 + 0.012, -d / 2 + 0.075, d / 2 - 0.07, d / 2 - 0.012]) { const s = new THREE.Mesh(screwGeo, screwMat); s.position.set(sx * (w / 2 - 0.012), D.F - 0.0004, z); s.castShadow = true; screwG.add(s); screws.push(s); }

  /* Battery: two terraced packs under the palm rests, and the connector between them. */
  const cellW = Math.min(0.105, w / 2 - 0.05), cz = d / 2 - 0.012 - 0.05, cellMat = new THREE.MeshStandardMaterial({ color: "#7d8085", roughness: 0.5, metalness: 0.35 });
  for (const sx of [-1, 1]) {
    const x = sx * (0.026 + cellW / 2); let y = floor;
    [[cellW, 0.0021, 0.1], [cellW - 0.012, 0.0017, 0.084], [cellW - 0.026, 0.0013, 0.066]].forEach(([a, h, c], i) => { box("battery", cellMat, x + sx * i * 0.003, y, cz - i * 0.004, a, h, c); y += h; if (i === 2) decal("battery", "cell", x + sx * i * 0.003, y, cz - i * 0.004, Math.min(a - 0.008, 0.06), 0.03); });
  }
  box("battery", M.plastic, 0, floor, cz - 0.036, 0.016, 0.0016, 0.006); box("battery", M.gold, 0, floor + 0.0016, cz - 0.036, 0.012, 0.0002, 0.002);

  /* The haptic engine under the trackpad. */
  box("haptic", M.dark, 0, floor + 0.0004, D.tz, 0.046, 0.003, 0.018); box("haptic", M.copper, -0.012, floor + 0.0034, D.tz, 0.014, 0.0007, 0.011); box("haptic", M.copper, 0.012, floor + 0.0034, D.tz, 0.014, 0.0007, 0.011);
  box("haptic", M.steel, 0, floor + 0.0034, D.tz, 0.006, 0.0006, 0.016);

  /* Speakers, with a grille pattern on top. */
  const [gc, gx] = canvas(128, 256); gx.fillStyle = "#1b1b1d"; gx.fillRect(0, 0, 128, 256); gx.fillStyle = "#050505"; for (let y = 8; y < 256; y += 10) for (let x = 8 + ((y / 10) % 2) * 5; x < 128; x += 10) { gx.beginPath(); gx.arc(x, y, 2.6, 0, 7); gx.fill(); }
  const spkMat = new THREE.MeshStandardMaterial({ map: tex(gc), roughness: 0.6 }), sx0 = w / 2 - 0.036;
  for (const sx of [-1, 1]) { box("speakers", spkMat, sx * sx0, floor, -0.045, 0.024, 0.0062, 0.08); box("speakers", M.steel, sx * sx0, floor + 0.0062, -0.045 - 0.032, 0.02, 0.0003, 0.008); }

  /* I/O boards: charging and USB-C on the left, USB-C, card and headphones on the right. */
  const ioX = w / 2 - 0.012;
  for (const sx of [-1, 1]) { box("io", M.substrate, sx * ioX, floor + 0.0008, -d / 2 + 0.058, 0.016, 0.0008, 0.07); box("io", M.chip, sx * ioX, floor + 0.0016, -d / 2 + 0.04, 0.006, 0.0006, 0.006); }
  for (const [sx, z, a] of [[-1, -d / 2 + 0.032, 0.0125], [-1, -d / 2 + 0.052, 0.0086], [-1, -d / 2 + 0.067, 0.0086], [1, -d / 2 + 0.05, 0.0086]]) box("io", M.shield, sx * (ioX + 0.004), floor + 0.0016, z, 0.007, 0.0028, a);
  box("io", M.steel, ioX + 0.003, floor + 0.0016, -d / 2 + 0.08, 0.009, 0.0016, 0.024); box("io", M.chip, ioX + 0.002, floor + 0.0016, -d / 2 + 0.03, 0.006, 0.0042, 0.006);

  /* The logic board. */
  const board = lay("board"), by = floor + 0.0007, top = by + 0.0009;
  const pcbMap = tex(cc), bump = tex(mc, false), pcb = new THREE.MeshStandardMaterial({ map: pcbMap, bumpMap: bump, bumpScale: 0.6, metalnessMap: bump, metalness: 0.6, roughness: 0.48 });
  const boardGeo = new THREE.BoxGeometry(BW, 0.0009, BD); boardGeo.translate(0, by + 0.00045, bz); put("board", pcb, boardGeo, 0, 0, 0);
  const keep = [], spot = (id, x, z, a, c) => keep.push([bz + z, x, a, c, id]);
  // SoC on its carrier, with memory beside the nickel lid.
  const sx = -0.03, sz = 0; box("soc", M.substrate, sx, top, bz + sz, 0.038, 0.0008, 0.028); box("soc", M.nickel, sx - 0.006, top + 0.0008, bz + sz, 0.02, 0.0009, 0.02); decal("soc", "soc", sx - 0.006, top + 0.0017, bz + sz, 0.016, 0.008);
  for (const s of [-1, 1]) { box("memory", M.chip, sx + 0.0125, top + 0.0008, bz + sz + s * 0.0068, 0.009, 0.0008, 0.0115); decal("memory", "mem", sx + 0.0125, top + 0.0016, bz + sz + s * 0.0068, 0.008, 0.004); }
  spot("soc", sx, sz, 0.042, 0.032);
  for (const s of [-1, 1]) { box("nand", M.chip, 0.022, top, bz + s * 0.014, 0.014, 0.0011, 0.012); decal("nand", "nand", 0.022, top + 0.0011, bz + s * 0.014, 0.012, 0.006); spot("nand", 0.022, s * 0.014, 0.016, 0.014); }
  for (const [x, z] of [[-0.078, -0.016], [-0.078, 0.014]]) { box("usbc", M.chip, x, top, bz + z, 0.008, 0.0008, 0.008); decal("usbc", "usbc", x, top + 0.0008, bz + z, 0.007, 0.0035); spot("usbc", x, z, 0.01, 0.01); }
  box("smc", M.chip, 0.046, top, bz + 0.024, 0.006, 0.0007, 0.006); decal("smc", "smc", 0.046, top + 0.0007, bz + 0.024, 0.0055, 0.0028); spot("smc", 0.046, 0.024, 0.008, 0.008);
  box("wifi", M.shield, 0.068, top, bz - 0.012, 0.02, 0.0013, 0.016); decal("wifi", "wifi", 0.068, top + 0.0013, bz - 0.012, 0.012, 0.006); spot("wifi", 0.068, -0.012, 0.022, 0.018);
  for (const t of [0.004, -0.004]) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.074 + t, top + 0.0015, bz - 0.019), new THREE.Vector3(0.078 + t, top + 0.003, bz - 0.03), new THREE.Vector3(0.082 + t * 3, top + 0.0024, -d / 2 + 0.006)]); put("wifi", M.coax, new THREE.TubeGeometry(c, 20, 0.0004, 6), 0, 0, 0); box("wifi", M.gold, 0.074 + t, top + 0.0013, bz - 0.019, 0.0016, 0.0004, 0.0016); }
  box("board", M.shield, 0.084, top, bz + 0.016, 0.014, 0.0011, 0.026); spot("shield", 0.084, 0.016, 0.016, 0.028);
  // Board connectors: black housings with gold teeth.
  for (const [x, z, a, c] of [[-BW / 2 + 0.005, 0, 0.004, 0.02], [BW / 2 - 0.005, -0.004, 0.004, 0.018], [0, BD / 2 - 0.004, 0.018, 0.004], [0.034, BD / 2 - 0.004, 0.012, 0.004], [-0.004, -BD / 2 + 0.004, 0.02, 0.004]]) { box("board", M.plastic, x, top, bz + z, a, 0.0009, c); box("board", M.gold, x, top + 0.0009, bz + z, a * 0.8, 0.0001, c * 0.8); spot("conn", x, z, a + 0.002, c + 0.002); }

  /* Instanced detail: chokes, capacitors, resistors, test pads. */
  const dummy = new THREE.Object3D(), color = new THREE.Color(), inst = [];
  const many = (layer, geo, mat, list, colors) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, ry = 0, s = 1], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (colors) m.setColorAt(i, color.set(colors[i])); }); m.castShadow = false; m.receiveShadow = true; m.userData.part = layer; inst.push([layer, m]); return m; };
  const chokes = [], caps = [];
  for (let i = 0; i < 6; i++) { const x = -0.066 + i * 0.0072, z = 0.026; chokes.push([x, top + 0.0012, bz + z]); caps.push([x, top + 0.0009, bz + z - 0.0065], [x + 0.0034, top + 0.0009, bz + z - 0.0065]); }
  for (let i = 0; i < 4; i++) { chokes.push([0.003 + i * 0.0072, top + 0.0012, bz - 0.026]); }
  spot("vrm", -0.048, 0.023, 0.048, 0.016); spot("vrm", 0.014, -0.026, 0.032, 0.008);
  const chokeM = many("vrm", new THREE.BoxGeometry(0.0055, 0.0024, 0.0055), M.ferrite, chokes);
  const capM = many("vrm", new THREE.CylinderGeometry(0.0013, 0.0013, 0.0018, 14), M.steel, caps);
  const smd = [], smdC = [], hit = (x, z) => keep.some(([zz, xx, a, c]) => Math.abs(x - xx) < a / 2 + 0.001 && Math.abs(z - zz) < c / 2 + 0.001);
  for (let n = 0; smd.length < 900 && n < 9000; n++) { const x = (rnd() - 0.5) * (BW - 0.008), z = bz + (rnd() - 0.5) * (BD - 0.008); if (hit(x, z)) continue; const big = rnd() < 0.25; smd.push([x, top + 0.00018 * (big ? 1.4 : 1), z, rnd() < 0.5 ? 0 : Math.PI / 2, big ? 1.6 : 1]); smdC.push(rnd() < 0.55 ? "#b99a72" : rnd() < 0.7 ? "#141414" : "#8a8c90"); }
  // keep caps tight around the chip, like real decoupling
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, x = sx + Math.cos(a) * 0.024, z = bz + Math.sin(a) * 0.019; if (!hit(x, z)) { smd.push([x, top + 0.00018, z, a, 1]); smdC.push("#b99a72"); } }
  const smdM = many("board", new THREE.BoxGeometry(0.001, 0.00036, 0.0005), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.2 }), smd, smdC);
  const pads = []; for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * (BW - 0.01), z = bz + (rnd() - 0.5) * (BD - 0.01); if (!hit(x, z)) pads.push([x, top + 0.00003, z]); }
  const padM = many("board", new THREE.CylinderGeometry(0.0006, 0.0006, 0.00006, 10), M.gold, pads);

  /* Flex cables, amber film from each connector to where it is going. */
  const strip = (pts, wd) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = 40, pos = [], idx = [], up = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3(), side = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); c.getTangent(i / n, t); side.crossVectors(t, up).normalize().multiplyScalar(wd / 2); pos.push(p.x - side.x, p.y, p.z - side.z, p.x + side.x, p.y, p.z + side.z); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const uvs = new Float32Array((pos.length / 3) * 2); g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2)); return g; };
  const fy = top + 0.0016, flexes = [
    [[[-BW / 2 + 0.005, fy, bz], [-BW / 2 - 0.004, fy + 0.0006, bz + 0.004], [-ioX + 0.004, fy - 0.0004, bz + 0.008]], 0.012],
    [[[BW / 2 - 0.005, fy, bz - 0.004], [BW / 2 + 0.004, fy + 0.0006, bz], [ioX - 0.004, fy - 0.0004, bz + 0.004]], 0.012],
    [[[0, fy, bz + BD / 2 - 0.004], [0, fy + 0.0008, bz + BD / 2 + 0.012], [0, floor + 0.003, cz - 0.036]], 0.014],
    [[[0.034, fy, bz + BD / 2 - 0.004], [0.03, fy + 0.0006, bz + BD / 2 + 0.03], [0.006, floor + 0.0045, D.tz - 0.009]], 0.008],
    [[[-0.004, fy, bz - BD / 2 + 0.004], [-0.004, fy + 0.001, -d / 2 + 0.008], [-0.004, D.F + D.BOT + 0.004, -d / 2 + 0.002]], 0.016],
  ];
  for (const [pts, wd] of flexes) { put("flex", M.flex, strip(pts, wd), 0, 0, 0); const e = pts.at(-1); box("flex", M.plastic, e[0], e[1] - 0.0004, e[2], wd * 0.9, 0.0007, 0.003); }

  /* The heat sink: thermal pads, a copper vapour chamber, a pipe and a row of fins by the hinge vent. */
  box("thermal", M.pad, sx - 0.006, top + 0.0019, bz, 0.02, 0.0005, 0.02); box("thermal", M.pad, 0.022, top + 0.0013, bz, 0.016, 0.0004, 0.04);
  const vc = new THREE.BoxGeometry(0.07, 0.0007, 0.05); vc.translate(sx + 0.004, top + 0.0028, bz); put("thermal", M.copper, vc, 0, 0, 0);
  const pipe = new THREE.CatmullRomCurve3([new THREE.Vector3(sx + 0.03, top + 0.0032, bz + 0.012), new THREE.Vector3(sx + 0.03, top + 0.0034, bz - 0.022), new THREE.Vector3(-0.07, top + 0.0034, bz - 0.03), new THREE.Vector3(-0.1, top + 0.0034, -d / 2 + 0.009)]);
  put("thermal", M.copper, new THREE.TubeGeometry(pipe, 48, 0.0013, 10).scale(1, 0.55, 1).translate(0, (top + 0.0034) * 0.45, 0), 0, 0, 0);
  for (let i = 0; i < 22; i++) box("thermal", M.copper, -0.112 + i * 0.0021, top - 0.0004, -d / 2 + 0.008, 0.0003, 0.0046, 0.01);

  /* Keyboard backplate and the display hinge. */
  const pl = new THREE.BoxGeometry(D.KW + 0.004, 0.0003, D.KD + 0.004); pl.translate(0, floor + D.BODY - 0.0006, D.kz0 + D.KD / 2); put("plate", M.steel, pl, 0, 0, 0);
  const plScrews = []; for (let i = 0; i < 34; i++) { const r = Math.floor(i / 9), c = i % 9; plScrews.push([-D.KW / 2 + 0.008 + c * ((D.KW - 0.016) / 8), floor + D.BODY - 0.0003, D.kz0 + 0.008 + r * ((D.KD - 0.016) / 3)]); }
  const plScrewM = many("plate", new THREE.CylinderGeometry(0.0011, 0.0011, 0.0003, 10), M.dark, plScrews);
  for (const s of [-1, 1]) { const x = s * (D.hw / 2 - 0.022); box("hinge", M.dark, x, floor + 0.001, -d / 2 + 0.012, 0.03, 0.0032, 0.012); put("hinge", M.steel, new THREE.CylinderGeometry(0.0028, 0.0028, 0.026, 24).rotateZ(Math.PI / 2), x, floor + 0.0055, -d / 2 + 0.006); }

  /* Merge each bag into one mesh. */
  for (const { layer, mat, list } of bags.values()) {
    const g = list.length > 1 ? Buffers.mergeGeometries(list) : list[0];
    const m = new THREE.Mesh(g, mat); m.castShadow = ["battery", "board", "thermal", "speakers", "io", "plate"].includes(layer) && mat !== labelMat; m.receiveShadow = mat !== labelMat; m.userData.part = layer;
    (groups[layer] || lay(layer)).add(m);
  }
  for (const [layer, m] of inst) (groups[layer] || lay(layer)).add(m);
  // The board's own parts ride with the board.
  for (const id of ["soc", "memory", "nand", "usbc", "smc", "wifi", "vrm"]) if (groups[id]) { base.remove(groups[id]); board.add(groups[id]); }

  /* Existing parts of the book join the list. */
  groups.bottom = b.parts.bottom; groups.top = b.parts.top; groups.deck = b.parts.deck;
  b.parts.top.userData.part = "top"; b.parts.deck.traverse((o) => (o.userData.part = "deck")); b.parts.top.traverse((o) => (o.userData.part = "top")); b.parts.bottom.traverse((o) => (o.userData.part = "bottom"));
  for (const [id, g] of Object.entries(groups)) g.traverse((o) => { if (o.isMesh && !o.userData.part) o.userData.part = id; });
  const rest = {}; for (const [id, g] of Object.entries(groups)) rest[id] = g.position.clone();

  /** Timing for each part: screws first, then the bottom drops, then everything else rises in order. */
  const order = PARTS.map(([id]) => id).filter((id) => groups[id] && !["soc", "memory", "nand", "vrm", "wifi", "usbc", "smc"].includes(id));
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const lifts = Object.fromEntries(PARTS.map(([id, , , , l]) => [id, l])), backs = Object.fromEntries(PARTS.map(([id, , , , , z = 0]) => [id, z]));
  const apart = (t) => {
    screws.forEach((s, i) => { const k = ease((t - i * 0.012) / 0.16); s.position.y = D.F - 0.0004 - k * 0.03 - Math.max(0, k - 0.6) * 0.02; s.rotation.y = k * 14; });
    const kb = ease((t - 0.1) / 0.22); groups.bottom.position.y = rest.bottom.y + lifts.bottom * kb; groups.bottom.position.z = rest.bottom.z + backs.bottom * kb;
    order.filter((id) => id !== "screws" && id !== "bottom").forEach((id, i) => { const k = ease((t - 0.24 - i * 0.035) / 0.42); groups[id].position.y = rest[id].y + lifts[id] * k; groups[id].position.z = rest[id].z + backs[id] * k; });
    return ease((t - 0.5) / 0.5);
  };
  const info = Object.fromEntries(PARTS.map(([id, name, spec, text]) => [id, { id, name, spec, text }]));
  return { groups, apart, info, order: PARTS.map(([id]) => id).filter((id) => groups[id]) };
}
