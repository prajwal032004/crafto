/* Saraab Air: Dubai from OpenStreetMap (© OpenStreetMap contributors, ODbL), in metres. x is east, z is south, y is up.
   The ground is one plane painted from a signed-distance map of the shore; buildings, roads and runways are merged by tile. */
import { THREE, Sky, Buffers, stage, light as lightDevice } from "/lib/three-kit.js";
import * as icons from "./icons.js";

const BASE = "/sites/saraab/";
export const LAT0 = 25.17, LON0 = 55.24, KX = 111320 * Math.cos((LAT0 * Math.PI) / 180), KZ = 110574;
export const P = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
const BOX = [-16400, 16000, -14200, 13600], TILE = 1500;

export const PLACES = {
  palm: { name: "The Palm", at: [25.1124, 55.139] }, atlantis: { name: "Atlantis, the crescent", at: [25.1304, 55.1172] },
  marina: { name: "Dubai Marina", at: [25.0805, 55.1403] }, jbr: { name: "JBR beach", at: [25.0781, 55.1335] }, wheel: { name: "The wheel, Bluewaters", at: [25.0797, 55.1223] },
  arab: { name: "The sail hotel", at: [25.1412, 55.1853] }, madinat: { name: "Madinat Jumeirah", at: [25.1325, 55.1846] }, kite: { name: "Kite Beach", at: [25.159, 55.1985] },
  szr: { name: "Sheikh Zayed Road", at: [25.2125, 55.2755] }, khalifa: { name: "The tall one", at: [25.1972, 55.2744] }, fountain: { name: "The fountain lake", at: [25.1955, 55.2763] },
  future: { name: "Museum of the Future", at: [25.2193, 55.282] }, frame: { name: "The frame", at: [25.2356, 55.3005] }, alserkal: { name: "Alserkal Avenue", at: [25.1415, 55.2265] },
  abra: { name: "Abra crossing", at: [25.2637, 55.2972] }, souk: { name: "Gold Souk", at: [25.2705, 55.2969] }, ras: { name: "Ras Al Khor flamingos", at: [25.1985, 55.3325] }, dxb: { name: "DXB", at: [25.2532, 55.3657] },
};

/* ---------- shared GLSL ---------- */
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }`;
const worldVarying = (sh) => {
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vWn;${NOISE}`);
};

/* ---------- ground and sea ---------- */
function groundMaterial(U, shore, landTex) {
  const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uShore: { value: shore }, uLand: { value: landTex }, uBox: { value: new THREE.Vector4(...BOX) }, uTime: U.uTime, uDusk: U.uDusk, uSky: U.uSky });
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uShore, uLand; uniform vec4 uBox; uniform float uTime, uDusk; uniform vec3 uSky; float gLand, gUrban, gDepth;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec2 guv = vec2((vWp.x - uBox.x) / (uBox.y - uBox.x), 1.0 - (vWp.z - uBox.z) / (uBox.w - uBox.z));
      vec2 cuv = clamp(guv, 0.0005, 0.9995); vec3 gt = vec3(texture2D(uShore, cuv).r, texture2D(uLand, cuv).gb);
      float sd = (gt.r * 255.0 - 128.0) / 127.0; float dist = sign(sd) * sd * sd * 2000.0;
      if (guv.x < 0.0 || guv.y > 1.0) dist = min(dist, -400.0 - 2000.0 * max(-guv.x, guv.y - 1.0));
      if (guv.y < 0.0 && guv.x > 0.6 || guv.x > 1.0) dist = max(dist, 600.0);
      float jag = (vn(vWp.xz * 0.11) - 0.5) * 2.4 + (vn(vWp.xz * 0.013) - 0.5) * 5.0;
      float aa = max(fwidth(dist), 0.35);
      float land = smoothstep(-aa, aa, dist + jag);
      float depth = max(0.0, -dist);
      float big = fbm(vWp.xz * 0.0011), mid = fbm(vWp.xz * 0.009), fine = vn(vWp.xz * 0.35);
      vec3 sea = mix(lin(vec3(0.33, 0.72, 0.70)), lin(vec3(0.12, 0.50, 0.54)), smoothstep(2.0, 24.0, depth + (mid - 0.5) * 16.0));
      sea = mix(sea, lin(vec3(0.05, 0.31, 0.35)), smoothstep(40.0, 500.0, depth + (big - 0.5) * 200.0));
      sea = mix(sea, lin(vec3(0.03, 0.18, 0.2)), smoothstep(500.0, 3500.0, depth + big * 900.0));
      // Creek and canals: inland water in the city is greener and darker than the open shallows.
      sea = mix(sea, lin(vec3(0.09, 0.3, 0.3)) * (0.9 + 0.2 * mid), smoothstep(0.08, 0.35, gt.b) * 0.85);
      sea = mix(lin(vec3(0.58, 0.66, 0.52)), sea, smoothstep(0.0, 6.0, depth + (fine - 0.5) * 3.0));
      // Desert: warm sand with dune ridges and darker scrub.
      vec3 desert = mix(lin(vec3(0.69, 0.54, 0.36)), lin(vec3(0.79, 0.65, 0.48)), smoothstep(0.25, 0.75, big));
      float dune = sin(vWp.x * 0.021 + vWp.z * 0.012 + mid * 9.0); desert *= 0.9 + 0.09 * dune + 0.07 * (fine - 0.5);
      desert = mix(desert, lin(vec3(0.5, 0.43, 0.3)), smoothstep(0.58, 0.72, fbm(vWp.xz * 0.004 + 3.1)) * 0.55);
      float urb = smoothstep(0.08, 0.75, gt.b);
      float blocks = fbm(vWp.xz * 0.012 + 7.3); float lots = vn(vWp.xz * 0.11);
      vec3 paved = mix(lin(vec3(0.4, 0.37, 0.33)), lin(vec3(0.54, 0.48, 0.4)), smoothstep(0.3, 0.7, blocks)) * (0.9 + 0.12 * lots);
      paved = mix(paved, lin(vec3(0.62, 0.52, 0.38)), smoothstep(0.66, 0.74, blocks) * 0.6);
      paved = mix(paved, lin(vec3(0.3, 0.29, 0.28)), (1.0 - smoothstep(0.26, 0.32, blocks)) * 0.5);
      vec3 grass = mix(lin(vec3(0.24, 0.36, 0.13)), lin(vec3(0.36, 0.46, 0.19)), mid) * (0.85 + 0.3 * fine);
      vec3 lc = mix(desert, paved, urb * 0.9);
      lc = mix(lc, grass, smoothstep(0.35, 0.75, gt.g));
      float beach = (1.0 - smoothstep(14.0, 38.0, dist + (mid - 0.5) * 20.0)) * (1.0 - urb * 0.5);
      lc = mix(lc, mix(lin(vec3(0.86, 0.77, 0.62)), lin(vec3(0.7, 0.61, 0.47)), 1.0 - smoothstep(0.0, 4.0, dist)), beach);
      diffuseColor.rgb = mix(sea, lc, land);
      gLand = land; gUrban = urb * land; gDepth = depth;`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.07, 0.95, gLand);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      if (gLand < 0.999) {
        vec2 p = vWp.xz; float t = uTime;
        vec2 gr = vec2(0.0);
        gr += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 0.045 + t * 0.9) * 0.025;
        float e = 0.5;
        vec2 q1 = p * 0.11 + vec2(t * 0.09, t * 0.05), q2 = p * 0.47 - vec2(t * 0.21, -t * 0.13), q3 = p * 1.9 + vec2(t * 0.5, t * 0.3);
        gr += vec2(vn(q1 + vec2(e, 0.0)) - vn(q1 - vec2(e, 0.0)), vn(q1 + vec2(0.0, e)) - vn(q1 - vec2(0.0, e))) * 0.16;
        gr += vec2(vn(q2 + vec2(e, 0.0)) - vn(q2 - vec2(e, 0.0)), vn(q2 + vec2(0.0, e)) - vn(q2 - vec2(0.0, e))) * 0.12;
        gr += vec2(vn(q3 + vec2(e, 0.0)) - vn(q3 - vec2(e, 0.0)), vn(q3 + vec2(0.0, e)) - vn(q3 - vec2(0.0, e))) * 0.08 * clamp(1.5 - length(vViewPosition) / 1500.0, 0.0, 1.0);
        gr *= smoothstep(0.0, 8.0, gDepth) * clamp(1.2 - length(vViewPosition) / 6000.0, 0.15, 1.0) * 0.7;
        vec3 wn = normalize(vec3(-gr.x, 1.0, -gr.y));
        normal = normalize(mix((viewMatrix * vec4(wn, 0.0)).xyz, normal, gLand));
      }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.55, 0.22) * gUrban * uDusk * 0.035;")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\n{ float fr = 0.02 + 0.98 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 5.0); reflectedLight.indirectSpecular += uSky * fr * (1.0 - gLand); }");
  };
  return m;
}

/* ---------- buildings ---------- */
function buildingMaterial(U) {
  const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDusk = U.uDusk;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aTint; attribute vec2 aMeta; varying vec3 vTint; varying vec2 vMeta; varying vec2 vBu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTint = aTint; vMeta = aMeta; vBu = uv;");
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDusk; varying vec3 vTint; varying vec2 vMeta; varying vec2 vBu; float bGlass, bLit, bWin;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      vec3 tint = lin(vTint); float glass = vMeta.x, seed = vMeta.y * 97.0;
      bGlass = 0.0; bLit = 0.0; bWin = 0.0;
      if (vWn.y > 0.5) {
        // Roofs: concrete, a parapet line, plant boxes.
        vec2 q = vWp.xz; float n = vn(q * 0.25) * 0.5 + vn(q * 1.3) * 0.5;
        vec3 roof = tint * (0.62 + 0.22 * n);
        vec2 cell = floor(q / 4.0); float plant = step(0.9, h21(cell + seed)) * step(0.15, fract(q.x / 4.0)) * step(0.15, fract(q.y / 4.0));
        roof = mix(roof, roof * 0.62, plant);
        diffuseColor.rgb = roof;
      } else {
        float fh = mix(3.5, 4.0, glass), cw = mix(2.2, 1.6, glass);
        vec2 c = vec2(vBu.x / cw, vBu.y / fh); vec2 id = floor(c), f = fract(c); vec2 w = fwidth(c);
        float far = clamp(max(w.x, w.y) * 1.2 - 0.2, 0.0, 1.0);
        float wx = mix(0.22, 0.06, glass), wy0 = mix(0.3, 0.18, glass), wy1 = mix(0.86, 0.97, glass);
        float win = smoothstep(wx, wx + w.x, f.x) * (1.0 - smoothstep(1.0 - wx - w.x, 1.0 - wx, f.x)) * smoothstep(wy0, wy0 + w.y, f.y) * (1.0 - smoothstep(wy1 - w.y, wy1, f.y));
        float avg = (1.0 - 2.0 * wx) * (wy1 - wy0);
        win = mix(win, avg, far);
        float ground = 1.0 - step(5.5, vBu.y);
        vec3 pane = mix(lin(vec3(0.12, 0.15, 0.17)), lin(vec3(0.13, 0.19, 0.22)), glass) * (0.8 + 0.4 * h21(id + seed));
        vec3 wall = tint * (0.92 + 0.08 * vn(vec2(vBu.x * 0.05, vBu.y * 0.02) + seed));
        diffuseColor.rgb = mix(wall, pane, win * (1.0 - ground * 0.4));
        diffuseColor.rgb *= 1.0 - ground * 0.25;
        // Floor slabs read as darker bands, and the street level sits in the shade of its neighbours.
        float slab = 1.0 - smoothstep(0.0, 0.08 + w.y, min(f.y, 1.0 - f.y));
        diffuseColor.rgb *= 1.0 - 0.25 * slab * (1.0 - far) * glass;

        // A second, coarser scale keeps the structure readable when a
        // whole floor projects to less than one pixel in the aerial view.
        vec2 bay = c / vec2(4.0 + floor(mod(seed, 4.0)), 8.0 + floor(mod(seed, 6.0)));
        vec2 footprint = max(fwidth(bay), vec2(0.001));
        vec2 edge = abs(fract(bay + 0.5) - 0.5);
        vec2 structure = (1.0 - smoothstep(vec2(.025), vec2(.07) + footprint * .45, edge))
                       * (1.0 - smoothstep(vec2(.22), vec2(.9), footprint));
        float pier = structure.x * (.3 + .7 * glass);
        float belt = structure.y * smoothstep(16., 32., vBu.y);
        vec3 skyTint = mix(vec3(.045,.085,.115), vec3(.27,.46,.59), smoothstep(0., 280., vWp.y));
        float reflectivity = glass * (1.0 - uDusk) * (.45 + .35 * vWn.x);
        diffuseColor.rgb = mix(diffuseColor.rgb, skyTint, reflectivity * (1.0 - pier));
        diffuseColor.rgb = mix(diffuseColor.rgb, tint * 1.55 + .12, pier * .72);
        diffuseColor.rgb *= 1.0 - belt * .48;
        diffuseColor.rgb *= .82 + .25 * vn(vec2(bay.x * .35 + seed, bay.y * .85));
        diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 28.0, vBu.y));
        bWin = win; bGlass = glass;
        float lit = step(0.5 + 0.25 * glass, h21(id * 1.37 + seed)) * win * (1.0 - far * 0.4);
        bLit = mix(lit, avg * 0.45, far) * uDusk * (1.0 - max(pier, belt))
             * (.32 + 1.15 * vn(floor(bay) + seed));
        // Warm light near the foot of every building at dusk.
        bLit += ground * uDusk * 0.6;
      }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.86, 0.16, bWin * (0.5 + 0.5 * bGlass));")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = bWin * bGlass * 0.55;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.74, 0.46) * bLit * 1.4;");
  };
  m.customProgramCacheKey = () => "sar-building";
  return m;
}

/* ---------- roads, runways, taxiways ---------- */
function roadMaterial(U) {
  const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.88, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDusk = U.uDusk;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aRoad; varying vec4 vRoad; varying vec2 vRu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRoad = aRoad; vRu = uv;");
    worldVarying(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDusk; varying vec4 vRoad; varying vec2 vRu; float rGlow;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      float kind = vRoad.x, lanes = vRoad.y, width = vRoad.z, total = vRoad.w;
      float across = vRu.x * width, along = vRu.y;
      vec2 fw = vec2(fwidth(across), fwidth(along)); float far = clamp(fw.x * 3.0 - 0.4, 0.0, 1.0);
      float grain = vn(vWp.xz * 1.7) * 0.5 + vn(vWp.xz * 0.21) * 0.5;
      vec3 col; rGlow = 0.0;
      float line = 0.0;
      #define LINE(d, w) (1.0 - smoothstep((w) * 0.5, (w) * 0.5 + fw.x * 1.2, abs(d)))
      if (kind < 6.5) {
        col = lin(vec3(0.20, 0.20, 0.21)) * (0.85 + 0.3 * grain);
        float lw = width / lanes;
        float inner = 0.0;
        for (int k = 1; k < 8; k++) { if (float(k) >= lanes) break; inner = max(inner, LINE(across - float(k) * lw, 0.18)); }
        float dash = step(fract(along / 12.0), 0.3);
        float edge = max(LINE(across - 0.45, 0.2), LINE(width - across - 0.45, 0.2));
        line = max(inner * dash, edge);
        col = mix(col, lin(vec3(0.92, 0.9, 0.84)), line * (1.0 - far));
        col = mix(col, col * 1.12 + 0.012, far * 0.4);
        // Sodium street lights in pools along the kerbs.
        float pool = exp(-pow((fract(along / 38.0) - 0.5) * 38.0 / 9.0, 2.0)) * (0.55 + 0.45 * exp(-pow(min(across, width - across) / 3.5, 2.0)));
        rGlow = (0.25 + pool * 0.9) * uDusk * step(kind, 5.5);
      } else if (kind < 7.5) {
        // Runway: grooved dark asphalt, rubber at the ends, centre line, edges, threshold bars.
        float ends = min(along, total - along);
        col = lin(vec3(0.17, 0.17, 0.18)) * (0.88 + 0.25 * grain);
        col *= 1.0 - 0.35 * (1.0 - smoothstep(150.0, 900.0, ends)) * smoothstep(width * 0.15, 0.0, abs(across - width * 0.5)) * (0.6 + 0.4 * grain);
        line = LINE(across - width * 0.5, 0.9) * step(fract(along / 50.0), 0.6) * step(120.0, ends);
        line = max(line, max(LINE(across - 1.5, 0.9), LINE(width - across - 1.5, 0.9)));
        float bars = step(abs(across - width * 0.5), width * 0.42) * step(1.0, abs(across - width * 0.5) / 1.8) * step(fract((across - width * 0.5) / 3.6), 0.5) * step(6.0, ends) * step(ends, 36.0);
        float tdz = step(300.0, ends) * step(ends, 360.0) * step(abs(abs(across - width * 0.5) - 9.0), 4.5);
        line = max(line, max(bars, tdz));
        col = mix(col, lin(vec3(0.95, 0.95, 0.93)), line);
        float edgeL = exp(-pow(min(across, width - across) / 1.2, 2.0)) * step(fract(along / 60.0), 0.06);
        float centreL = LINE(across - width * 0.5, 1.2) * step(fract(along / 15.0), 0.12);
        rGlow = (edgeL * 6.0 + centreL * 4.0) * uDusk;
      } else {
        col = lin(vec3(0.42, 0.41, 0.39)) * (0.85 + 0.25 * grain);
        line = LINE(across - width * 0.5, 0.35);
        col = mix(col, lin(vec3(0.9, 0.72, 0.15)), line * (1.0 - far * 0.6));
        rGlow = LINE(across - width * 0.5, 1.0) * step(fract(along / 15.0), 0.15) * uDusk * 3.0;
      }
      diffuseColor.rgb = col;`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += (vRoad.x < 6.5 ? vec3(1.0, 0.6, 0.25) : (vRoad.x < 7.5 ? vec3(1.0, 0.95, 0.85) : vec3(0.3, 1.0, 0.45))) * rGlow;");
  };
  m.customProgramCacheKey = () => "sar-road";
  return m;
}
/* ---------- the world ---------- */
/**
 * Builds Dubai into `box`. Returns a handle: { S, U, sun, setDusk(k), focus, plane? } where focus = { x, z, r } tells the
 * shadows and the lighting where the camera is looking.
 */
export async function dubai(box, { signal, progress, bloom = true } = {}) {
  const focus0 = [0, 0];
  const small = lightDevice();
  const S = stage(box, { signal, progress, exposure: 0.62, fov: 46, bloom: bloom ? [0.05, 0.5, 6] : undefined });
  if (!S) return null;
  const { scene, camera, renderer } = S;
  camera.near = 4; camera.far = 70000; camera.updateProjectionMatrix();
  const U = { uTime: { value: 0 }, uDusk: { value: 0 }, uSky: { value: new THREE.Color() }, glows: [] };
  const tell = (k) => progress?.(k); const T0 = performance.now(), lap = (n) => window.__saraabT && console.info('saraab', n, Math.round(performance.now() - T0));

  // Data, with progress.
  const fetchBin = async (url, from, to) => { const r = await fetch(url, { signal }); const all = +r.headers.get("content-length") || 0, reader = r.body.getReader(), chunks = []; let got = 0; for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; if (all) tell(from + ((to - from) * got) / all); } const b = new Uint8Array(got); let o = 0; for (const c of chunks) { b.set(c, o); o += c.length; } return b.buffer; };
  const tl = new THREE.TextureLoader();
  const [bin, shoreMap, landMap] = await Promise.all([fetchBin(BASE + "city.bin", 0.02, 0.4), tl.loadAsync(BASE + "shore.webp"), tl.loadAsync(BASE + "land.webp")]);
  lap('fetched');
  if (signal?.aborted) return null;
  for (const t of [shoreMap, landMap]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; }

  // Sky, sun, haze.
  const sky = new Sky(); sky.scale.setScalar(60000); scene.add(sky);
  const su = sky.material.uniforms; su.turbidity.value = 6.5; su.rayleigh.value = 1.6; su.mieCoefficient.value = 0.012; su.mieDirectionalG.value = 0.86;
  const sun = new THREE.DirectionalLight("#ffd8a8", 3.2); sun.castShadow = true; const sm = small ? 1024 : 1536; sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0004; sun.shadow.camera.near = 100; sun.shadow.camera.far = 16000; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight("#9dc0e0", "#c7a57d", 0.9); scene.add(hemi);
  scene.fog = new THREE.FogExp2("#d9c3a6", 0.000051);
  const envScene = new THREE.Scene(), envSky = new Sky(); envSky.scale.setScalar(50); envScene.add(envSky); const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;
  const sunDir = new THREE.Vector3();
  const state = { az: 245, el: 30, dusk: 0, envAt: -1 };
  const setSun = (az, el) => {
    state.az = az; state.el = el; const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
    sunDir.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
    su.sunPosition.value.copy(sunDir); envSky.material.uniforms.sunPosition.value.copy(sunDir);
    Object.keys(su).forEach((k) => { if (k !== "sunPosition" && envSky.material.uniforms[k]) envSky.material.uniforms[k].value = su[k].value; });
    const day = THREE.MathUtils.smoothstep(el, -4, 12), gold = 1 - THREE.MathUtils.smoothstep(el, 8, 58);
    sun.intensity = 4.2 * THREE.MathUtils.smoothstep(el, -1.5, 8);
    sun.color.setRGB(1, 0.93 - gold * 0.2, 0.84 - gold * 0.36);
    hemi.intensity = 0.26 + 0.16 * day; hemi.color.setRGB(0.55 + 0.1 * gold, 0.68, 0.85).lerp(new THREE.Color(0.18, 0.22, 0.42), 1 - day);
    hemi.groundColor.setRGB(0.78, 0.64, 0.49).multiplyScalar(0.3 + 0.7 * day);
    // Haze takes the colour of the sky low on the horizon: warm at golden hour, dusky blue after the sun goes.
    scene.fog.color.setRGB(0.80 + 0.04 * gold, 0.66 - 0.06 * gold, 0.5 - 0.12 * gold).multiplyScalar(0.25 + 0.75 * day).lerp(new THREE.Color(0.16, 0.18, 0.3), (1 - day) * 0.6);
    U.uSky.value.copy(scene.fog.color).convertSRGBToLinear().multiplyScalar(1.6 * (0.3 + 0.7 * day)).lerp(new THREE.Color(0.42, 0.52, 0.6), 0.25 * day);
    renderer.toneMappingExposure = 0.58 + 0.32 * (1 - day);
    if (Math.abs(state.envAt - el) > 1.2 || state.envAt < 0) { state.envAt = el; envRT?.dispose(); envRT = pmrem.fromScene(envScene, 0, 1, 100); scene.environment = envRT.texture; } scene.environmentIntensity = 0.2 + 0.12 * day;
  };
  // The sky low on the horizon fades into the same haze as the far ground, so there is no seam where the ground ends.
  su.uHaze = { value: scene.fog.color };
  sky.material.fragmentShader = sky.material.fragmentShader.replace("uniform float mieDirectionalG;", "uniform float mieDirectionalG; uniform vec3 uHaze;").replace("gl_FragColor = vec4( texColor, 1.0 );", "texColor = mix(texColor, uHaze, 1.0 - smoothstep(-0.01, 0.09, direction.y)); gl_FragColor = vec4( texColor, 1.0 );");
  setSun(245, 30);

  // Ground and sea: one plane, 120 km across.
  const groundGeo = new THREE.PlaneGeometry(120000, 120000, 1, 1); groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, groundMaterial(U, shoreMap, landMap)); ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);

  // Unpack and build off the main thread.
  const working = new Promise((ok, no) => { const w = new Worker(new URL("./city-worker.js?v=11", import.meta.url), { type: "module" }); w.onmessage = (e) => { ok(e.data); w.terminate(); }; w.onerror = no; signal?.addEventListener("abort", () => w.terminate()); w.postMessage(bin, [bin]); });
  // Landmarks.
  const place = (o, lat, lon) => { const [x, z] = P(lat, lon); o.position.set(x, 0, z); scene.add(o); return o; };
  const marks = {
    khalifa: place(icons.burjKhalifa(U), 25.19716, 55.27437), arab: place(icons.burjAlArab(U), 25.14117, 55.18532), future: place(icons.museumFuture(U), 25.21925, 55.28204),
    frame: place(icons.frame(U), 25.23563, 55.30046), wheel: place(icons.wheel(U), 25.07968, 55.12226), atlantis: place(icons.atlantis(U), 25.13045, 55.11717),
  };
  marks.wheel.rotation.y = -Math.PI / 4 - 0.2; marks.atlantis.rotation.y = Math.atan2(-1, 1) + 0.05;
  // A red light on the very top of the tall one.
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), new THREE.MeshStandardMaterial({ color: "#300", emissive: new THREE.Color(4, 0.3, 0.2) })); beacon.position.set(0, 829, 0); marks.khalifa.add(beacon);

  // While the worker builds, compile the city's own materials on stand-ins, so the reveal does not wait for them.
  const bMat = buildingMaterial(U), rMat = roadMaterial(U), stand = [];
  { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.setAttribute("aTint", new THREE.Float32BufferAttribute(new Array(9).fill(1), 3)); g.setAttribute("aMeta", new THREE.Float32BufferAttribute(new Array(6).fill(0), 2)); g.setAttribute("aRoad", new THREE.Float32BufferAttribute(new Array(12).fill(1), 4));
    for (const m of [bMat, rMat]) { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.position.set(focus0[0], 1, focus0[1]); scene.add(x); stand.push(x); } }
  // Compile for the buffer the scene is really drawn into (bloom draws into a linear target first).
  const into = S.glow ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null; renderer.setRenderTarget(into);
  const compiling = renderer.compileAsync(scene, camera).catch(() => {}); renderer.setRenderTarget(null);
  const [work] = await Promise.all([working, compiling]);
  stand.forEach((x) => scene.remove(x)); into?.dispose();
  if (signal?.aborted) return null;
  tell(0.6); lap('worker');
  const key = (x, z) => `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`, roads = work.lines;
  const city = new THREE.Group(); city.name = "buildings"; scene.add(city);
  for (const t of work.built) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(t.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(t.nor, 3, true)); g.setAttribute("uv", new THREE.BufferAttribute(t.uv, 2));
    g.setAttribute("aTint", new THREE.BufferAttribute(t.tint, 3, true)); g.setAttribute("aMeta", new THREE.BufferAttribute(t.meta, 2, true)); g.setIndex(new THREE.BufferAttribute(t.idx, 1)); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, bMat); mesh.castShadow = mesh.receiveShadow = true; city.add(mesh);
  }
  const rt = work.roadTiles;
  const roadGroup = new THREE.Group(); scene.add(roadGroup);
  for (const t of rt) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(t.pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(t.uv, 2)); g.setAttribute("aRoad", new THREE.BufferAttribute(t.road, 4));
    const nrm = new Float32Array(t.pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1; g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(t.idx, 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, rMat); m.receiveShadow = true; roadGroup.add(m);
  }
  tell(0.66); lap('roads');

  // Palms: in parks and gardens, read from the ground picture, and along the big roads where the city is built up.
  {
    const img = landMap.image, simg = shoreMap.image, cw = 1024, ch = Math.round((cw * img.height) / img.width), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(simg, 0, 0, cw, ch); const sp = cx.getImageData(0, 0, cw, ch).data; cx.drawImage(img, 0, 0, cw, ch); const px = cx.getImageData(0, 0, cw, ch).data;
    const at = (x, z) => { const u = Math.floor(((x - BOX[0]) / (BOX[1] - BOX[0])) * cw), v = Math.floor(((z - BOX[2]) / (BOX[3] - BOX[2])) * ch); if (u < 0 || v < 0 || u >= cw || v >= ch) return null; const i = (v * cw + u) * 4; return [sp[i], px[i + 1], px[i + 2]]; };
    const spots = []; let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const want = small ? 14000 : 30000;
    for (let tries = 0; tries < want * 14 && spots.length < want * 0.7; tries++) { const x = BOX[0] + rnd() * (BOX[1] - BOX[0]), z = BOX[2] + rnd() * (BOX[3] - BOX[2]), g = at(x, z); if (g && g[0] > 134 && g[1] > 120) spots.push(x, z, 0.8 + rnd() * 0.5); }
    for (const r of roads) { if (r.c > 2 || spots.length > want * 3) continue; for (let k = 0; k < r.n - 1; k++) { const ax = r.pts[k * 2], az = r.pts[k * 2 + 1], bx = r.pts[k * 2 + 2], bz = r.pts[k * 2 + 3], L = Math.hypot(bx - ax, bz - az), w = r.lanes * 3.6 + 4; for (let d = rnd() * 22; d < L; d += 22) { const x = ax + ((bx - ax) * d) / L, z = az + ((bz - az) * d) / L, g = at(x, z); if (!g || g[0] < 134 || g[2] < 70) continue; spots.push(x + ((bz - az) / L) * w, z - ((bx - ax) / L) * w, 0.85 + rnd() * 0.3); } } }
    const leaves = new THREE.PlaneGeometry(1.1, 4.8, 1, 3); leaves.translate(0, 2.4, 0);
    { const lp = leaves.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i); lp.setX(i, lp.getX(i) * Math.max(0.15, 1 - Math.abs(y / 4.8 - 0.4) * 1.3)); lp.setZ(i, Math.pow(y / 4.8, 2) * 1.7); } }
    leaves.rotateX(-Math.PI / 2 + 0.3);
    const fronds = []; for (let k = 0; k < 9; k++) { const g = leaves.clone(); g.rotateY((k / 9) * Math.PI * 2 + (k % 2) * 0.3); g.translate(0, 10, 0); fronds.push(g.toNonIndexed()); }
    const trunk = new THREE.CylinderGeometry(0.2, 0.32, 10, 5, 1, true).translate(0, 5, 0).toNonIndexed();
    const geo = Buffers.mergeGeometries([...fronds, trunk].map((g) => { g.deleteAttribute("uv"); return g; }));
    const col = new Float32Array(geo.attributes.position.count * 3), fc = fronds.reduce((s, g) => s + g.attributes.position.count, 0);
    for (let i = 0; i < geo.attributes.position.count; i++) col.set(i < fc ? [0.2, 0.3, 0.1] : [0.42, 0.33, 0.24], i * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
    // Instances by tile as well, so the hidden ones cost nothing.
    const pt = new Map(); for (let i = 0; i < spots.length; i += 3) { const k = key(spots[i], spots[i + 1]); if (!pt.has(k)) pt.set(k, []); pt.get(k).push(i); }
    const o = new THREE.Object3D();
    for (const list of pt.values()) {
      const im = new THREE.InstancedMesh(geo, pm, list.length);
      list.forEach((i, n) => { o.position.set(spots[i], 0, spots[i + 1]); o.rotation.set(0, (i * 2.399) % 6.283, 0); o.scale.setScalar(spots[i + 2]); o.updateMatrix(); im.setMatrixAt(n, o.matrix); });
      im.castShadow = true; im.receiveShadow = false; im.computeBoundingSphere(); scene.add(im);
    }
  }
  tell(0.68); lap('palms');

  // Shadows follow the view: the box is sized to what the camera can see, and snapped to whole texels so edges do not crawl.
  const lightView = new THREE.Matrix4(), tmp = new THREE.Vector3();
  const focus = { x: 0, z: 0, r: 1500 };
  const aimShadows = () => {
    const r = Math.min(6000, Math.max(500, focus.r)), cam = sun.shadow.camera; cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    tmp.set(focus.x, 0, focus.z);
    lightView.lookAt(sunDir, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0));
    const inv = lightView.clone().invert(); tmp.applyMatrix4(inv); const tex = (2 * r) / sm; tmp.x = Math.round(tmp.x / tex) * tex; tmp.y = Math.round(tmp.y / tex) * tex; tmp.applyMatrix4(lightView);
    sun.target.position.copy(tmp); sun.position.copy(tmp).addScaledVector(sunDir, 8000);
    sun.shadow.normalBias = tex * 1.2; cam.updateProjectionMatrix(); sun.target.updateMatrixWorld();
  };

  const setDusk = (k) => {
    state.dusk = k; U.uDusk.value = THREE.MathUtils.smoothstep(k, 0.45, 1); for (const [m, c] of U.glows) m.emissive.copy(c).multiplyScalar(U.uDusk.value);
    // Golden hour at 0, the sun touching the sea at about .8, blue hour at 1.
    setSun(243 + k * 8, 42 - k * 46);
    if (S.glow) { S.glow.strength = 0.05 + U.uDusk.value * 0.6; S.glow.threshold = 6 - U.uDusk.value * 5; }
  };
  setDusk(0);

  return { S, U, P, PLACES, scene, camera, renderer, sun, sunDir, setDusk, setSun, focus, aimShadows, marks, state };
}
