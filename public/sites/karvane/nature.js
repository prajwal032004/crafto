/* Trees, grass, sky and light for the race. The trees near you are full models; far ones are photographs of the same models. */
import { THREE, model } from "/lib/three-kit.js";

const AT = "/sites/karvane/", TAU = Math.PI * 2;
const loader = new THREE.TextureLoader(), kept = new Map();
/** A picture from this folder, loaded once. `colour` is false for normals. */
export const pic = (name, { colour = true, repeat = true } = {}) => { if (!kept.has(name)) kept.set(name, loader.loadAsync(`${AT}${name}.webp`).then((t) => { if (colour) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })); return kept.get(name); };

/** Three lights to race in. `u` is where the sun sits in the photograph of the sky; `sun` is where it sits in the world. */
export const TIMES = {
  morning: { name: "Morning", sky: "sky-morning", u: 0.585, sun: [0.74, 0.4, 0.62], colour: "#ffdcae", power: 4.4, air: ["#a9c4e6", "#6d6a50", 1.75], env: 1.25, fog: "#b7b3b1", near: 130, far: 2300, exposure: 1.0, lamps: 0.16, shade: 0.9 },
  noon: { name: "Noon", sky: "sky-noon", u: 0.6, sun: [0.42, 0.86, -0.38], colour: "#fff6e6", power: 5.4, air: ["#b4cdf0", "#7d7a5c", 1.9], env: 1.35, fog: "#9fa9bb", near: 200, far: 3000, exposure: 0.98, lamps: 0, shade: 1 },
  night: { name: "Night", sky: "sky-night", u: 0.64, sun: [-0.55, 0.62, 0.5], colour: "#c3d0ea", power: 1.35, air: ["#92a4c4", "#40454f", 1.9], env: 5.5, fog: "#141c2b", near: 60, far: 900, exposure: 1.3, lamps: 1, shade: 0.5 },
};

/** The dome: a photograph of a real sky, turned so that its sun is where the light comes from. */
export function skyDome() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { map: { value: null }, turn: { value: 0 }, low: { value: new THREE.Color() }, sunTo: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, disc: { value: 0 }, gain: { value: 1 }, under: { value: 1 } },
    vertexShader: "varying vec3 v;void main(){v=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D map;uniform float turn,disc,gain,under;uniform vec3 low,sunTo,sunCol;varying vec3 v;
      void main(){vec3 d=normalize(v);float u=atan(d.z,d.x)/6.2831853+.5+turn,y=acos(clamp(d.y,-1.,1.))/3.14159265;vec2 p=vec2(u,1.-y/.53);
      vec3 c=textureGrad(map,p,dFdx(vec2(d.x,p.y))*.16,dFdy(vec2(d.x,p.y))*.16).rgb*gain;c=mix(low,c,smoothstep(-.035,.07,d.y));c*=mix(under,1.,smoothstep(-.02,.05,d.y));c+=sunCol*disc*pow(max(dot(d,sunTo),0.),900.);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` });
}

/** Where a tree may stand is decided by the map. This draws them: up to `room` whole trees around the camera, the rest flat. */
const KIND = { pine: [5.458, 13.77], oak: [5.29, 11.22], aspen: [3.695, 12.24] };
export async function forest(G, list, { small, U }) {
  const names = Object.keys(KIND).filter((k) => list.some((t) => t.kind === k)), NEAR = small ? 30 : 44, ROOM = small ? 14 : 40, SWAP = `smoothstep(${(NEAR - 6).toFixed(1)},${(NEAR - 18).toFixed(1)},`, NOISE = "float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n", groups = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  await Promise.all(names.map(async (kind) => {
    const [{ scene }, map, nor] = await Promise.all([model(`${AT}tree-${kind}.glb`), pic(`tree-${kind}`, { repeat: false }), pic(`tree-${kind}-n`, { colour: false, repeat: false })]);
    const trees = list.filter((t) => t.kind === kind), n = trees.length, [half, tall] = KIND[kind]; scene.updateMatrixWorld(true);
    const near = []; scene.traverse((o) => { if (!o.isMesh) return; const leaf = o.material.name === "leaf", g = o.geometry.clone().applyMatrix4(o.matrixWorld), tex = o.material.map; tex.anisotropy = 4;
      const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: leaf ? THREE.DoubleSide : THREE.FrontSide, alphaTest: leaf ? 0.42 : 0, alphaToCoverage: leaf && !small }); if (leaf) { m.color.setScalar(1.9); sway(m, U, 0.05); } const melt = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float here;").replace("#include <begin_vertex>", `#include <begin_vertex>\nhere=${SWAP}distance(instanceMatrix[3].xz,cameraPosition.xz));`); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float here;\n${NOISE}`).replace("#include <alphatest_fragment>", `if(here<=grain(gl_FragCoord.xy))discard;${leaf ? "{vec2 tx=vMapUv*vec2(textureSize(map,0)),ax=dFdx(tx),ay=dFdy(tx);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(ax,ax),dot(ay,ay))))*.32;}" : ""}\n#include <alphatest_fragment>`); }; m.onBeforeCompile = both(m.onBeforeCompile, melt); m.customProgramCacheKey = () => `tree ${leaf} ${small}`; if (leaf) { m.onBeforeCompile = both(m.onBeforeCompile, (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;"); }); } else m.color.setScalar(1.35);
      const x = new THREE.InstancedMesh(g, m, ROOM); x.count = 0; x.castShadow = !small; x.receiveShadow = !leaf; x.frustumCulled = false; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.add(x); near.push(x); });
    // Flat ones: a card that always faces you, and picks the photograph taken from your side
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-half, -0.1, 0, half, -0.1, 0, half, tall, 0, -half, tall, 0], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    const at = new Float32Array(n * 4), look = new Float32Array(n * 3); trees.forEach((t, i) => { at.set([t.x, t.y, t.z, t.s], i * 4); look.set([t.yaw, 0, t.tone], i * 3); }); g.setAttribute("at", new THREE.InstancedBufferAttribute(at, 4)); const L = new THREE.InstancedBufferAttribute(look, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute("look", L);
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: !small, uniforms: { map: { value: map }, nor: { value: nor }, ...U },
      vertexShader: `attribute vec4 at;attribute vec3 look;varying vec2 p;varying vec2 f0,f1;varying float mixer,tone;varying vec3 rt,fw,w;varying float gone;
        void main(){vec3 c=at.xyz;gone=look.y*${SWAP}distance(c.xz,cameraPosition.xz));vec3 d=cameraPosition-c;d.y=0.;d=normalize(d);rt=vec3(d.z,0.,-d.x);fw=d;float a=(atan(d.x,d.z)-look.x)/6.2831853*8.;float b=floor(a);mixer=smoothstep(.3,.7,a-b);if(distance(c.xz,cameraPosition.xz)>110.)mixer=step(.5,mixer);float i0=mod(b+16.,8.),i1=mod(b+17.,8.);f0=vec2(mod(i0,4.),1.-floor(i0/4.));f1=vec2(mod(i1,4.),1.-floor(i1/4.));p=uv;tone=look.z;
        vec3 q=c+rt*position.x*at.w+vec3(0.,position.y*at.w,0.);w=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.)*step(gone,.999);}`,
      fragmentShader: `uniform sampler2D map,nor;uniform vec3 sunTo,sunCol,airTop,airLow,fogCol,head,headTo;uniform float fogNear,fogFar,beam;varying vec2 p,f0,f1;varying float mixer,tone;varying vec3 rt,fw,w;varying float gone;
        ${NOISE}void main(){if(gone>grain(gl_FragCoord.xy))discard;vec2 k=vec2(.25,.5),q=clamp(p,.004,.996);vec2 gx=dFdx(q*k),gy=dFdy(q*k);bool two=mixer>.01&&mixer<.99;vec2 g0=mixer<.5?f0:f1;vec4 c=textureGrad(map,(g0+q)*k,gx,gy);if(two)c=mix(textureGrad(map,(f0+q)*k,gx,gy),textureGrad(map,(f1+q)*k,gx,gy),mixer);float cut=.42;float al=clamp((c.a-cut)/max(fwidth(c.a),.0001)+.5,0.,1.);if(al<.04)discard;
        vec3 n=textureGrad(nor,(g0+q)*k,gx,gy).xyz*2.-1.;n=normalize(rt*n.x+vec3(0.,1.,0.)*n.y+fw*n.z);
        vec3 o=c.rgb*tone*2.3;vec3 light=sunCol*max(dot(n,sunTo)*.8+.2,0.)+mix(airLow,airTop,n.y*.5+.5);vec3 h=w-head;float hd=length(h);h/=hd;light+=vec3(1.,.96,.88)*beam*smoothstep(.80,.97,dot(h,headTo))*max(0.,1.-hd/120.)*1.1;o*=light;
        o=mix(o,fogCol,.7*smoothstep(fogNear,fogFar,distance(w,cameraPosition)));gl_FragColor=vec4(o,al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` });
    const far = new THREE.Mesh(g, m); far.frustumCulled = false; G.add(far); groups.push({ trees, near, L, look, on: new Set() });
  }));
  let last = null;
  return { names, /** Called often; does nothing until the camera has moved or turned far enough to matter. Trees behind you are left out. */
    tick(cam, force) { const p = cam.position, e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, ax = -e[8] / l, az = -e[10] / l; if (!force && last && Math.hypot(p.x - last.x, p.z - last.z) < 2 && ax * last.ax + az * last.az > 0.995) return; last = { x: p.x, z: p.z, ax, az };
      for (const g of groups) { const hit = []; g.trees.forEach((t, i) => { const dx = t.x - p.x, dz = t.z - p.z; if (dx > NEAR || dx < -NEAR || dz > NEAR || dz < -NEAR) return; const d = Math.hypot(dx, dz); if (d < NEAR && (d < 12 || (dx * ax + dz * az) / d > 0.2)) hit.push([d, i]); }); if (hit.length > ROOM) { hit.sort((a, b) => a[0] - b[0]); hit.length = ROOM; }
        const now = new Set(hit.map((h) => h[1])); let dirty = force || now.size !== g.on.size; if (!dirty) for (const i of now) if (!g.on.has(i)) { dirty = true; break; } if (!dirty) continue; for (const i of g.on) g.look[i * 3 + 1] = 0;
        hit.forEach(([, i], k) => { const t = g.trees[i]; g.look[i * 3 + 1] = 1; M.compose(V.set(t.x, t.y, t.z), Q.setFromAxisAngle(Y, t.yaw), S.setScalar(t.s)); for (const x of g.near) x.setMatrixAt(k, M); }); for (const x of g.near) { x.count = hit.length; x.visible = hit.length > 0; x.instanceMatrix.needsUpdate = true; } g.L.needsUpdate = true; g.on = now; } } };
}

/** The mountains: the real shape of the Maroon Bells in Colorado, measured from the air, with a flat valley floor cut out for the road. */
const WIDE = 10400, MID = [315, -20], EDGE_Z = [375, 475];
const pixels = (img, n) => { const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }); x.drawImage(img, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
export async function relief({ small, U }) {
  const end = small ? "-s" : "", [map, nor, tall, grass, wood, crag] = await Promise.all([pic(`relief${end}`, { repeat: false }), pic(`relief-n${end}`, { colour: false, repeat: false }), pic("relief-h", { colour: false, repeat: false }), pic("g-grass"), pic("g-forest"), pic("crag", { colour: false })]), n = 832, raw = pixels(tall.image, n), H = new Float32Array(n * n), P = pixels(map.image, 512); for (let i = 0; i < H.length; i++) H[i] = (raw[i * 4] * 256 + raw[i * 4 + 1]) / 16;
  const height = (x, z) => { const a = Math.min(n - 1.001, Math.max(0, ((x - MID[0]) / WIDE + 0.5) * n - 0.5)), b = Math.min(n - 1.001, Math.max(0, ((z - MID[1]) / WIDE + 0.5) * n - 0.5)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * n + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + n] * (1 - u) + H[k + n + 1] * u) * v; };
  /** What grows there, read from the picture of the ground. */
  const grows = (x, z) => { const i = (((x - MID[0]) / WIDE + 0.5) * 512) | 0, j = (((z - MID[1]) / WIDE + 0.5) * 512) | 0, k = (j * 512 + i) * 4, r = P[k], g = P[k + 1], b = P[k + 2]; return r > 120 && r - b > 62 ? "aspen" : g > r && r + g + b < 225 ? "pine" : ""; };
  // A wooded slope seen from across the valley: row upon row of treetops
  const rows = (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; x.fillStyle = "#555"; x.fillRect(0, 0, 512, 512); for (let pass = 0; pass < 2; pass++) for (let j = 0; j < 34; j++) for (let i = 0; i < 30; i++) { const a = (i + r()) * 17.1, b = j * 15.1 + r() * 11, h = 26 + r() * 22, w = 5.5 + r() * 4.5, v = 62 + r() * 120, g = x.createLinearGradient(0, b - h, 0, b + 4); g.addColorStop(0, `rgb(${v + 62},${v + 62},${v + 58})`); g.addColorStop(0.5, `rgb(${v},${v},${v})`); g.addColorStop(1, "rgb(26,26,28)"); x.fillStyle = g; for (const ox of [0, -512, 512]) for (const oy of [0, 512]) { if (a + ox < -12 || a + ox > 524 || b + oy - h > 512) continue; x.save(); x.translate(ox, oy); x.beginPath(); x.moveTo(a, b - h); x.lineTo(a + w, b + 2); x.lineTo(a - w, b + 2); x.fill(); x.restore(); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })(); crag.anisotropy = wood.anisotropy = nor.anisotropy = 2; grass.anisotropy = 4;
  const m = new THREE.MeshLambertMaterial({ map: grass, vertexColors: true });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { wood: { value: wood }, land: { value: map }, landN: { value: nor }, rows: { value: rows }, crag: { value: crag }, airFar: U.fogFar, mist: U.mist }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float wild;varying float vWild;varying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWild=wild;vAt=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D wood,land,landN,rows,crag;uniform float airFar,mist;varying float vWild;varying vec3 vAt;").replace("#include <map_fragment>", `vec2 at=vec2((vAt.x-${MID[0]}.)/${WIDE}.+.5,.5-(vAt.z+${-MID[1]}.)/${WIDE}.);vec3 g2=texture2D(map,vMapUv*.137+.31).rgb;float lum=dot(g2,vec3(.33));vec3 close=vec3(0.),afar=vec3(0.);float trees=0.,white=0.;vec2 lump=vec2(0.);
      if(vWild<.999){vec3 g1=texture2D(map,vMapUv).rgb,g3=texture2D(wood,vMapUv*.6).rgb;float bare=smoothstep(.30,.16,texture2D(map,vMapUv*.041).g);close=mix(g1*(.45+lum*2.1),g3*1.1,bare*.55)*vColor.rgb;}
      if(vWild>.001){float l2=dot(texture2D(wood,vMapUv*.093).rgb,vec3(.33)),l3=dot(texture2D(wood,vMapUv*.021+.4).rgb,vec3(.33));vec3 k=texture2D(land,at).rgb;vec2 o=vAt.xz-vec2(315.,-20.);float len=length(o),lk=dot(k,vec3(.33));trees=max(smoothstep(.085,.045,lk),smoothstep(.16,.30,k.r-k.b))*smoothstep(150.,420.,len-300.);white=smoothstep(.45,.62,k.b);vec2 f=vec2(atan(o.y,o.x)*1500.,vAt.y*1.25+len*.22);vec3 top=texture2D(rows,f/150.).rgb;
      vec3 c1=texture2D(crag,f/vec2(430.,390.)).xyz,c2=texture2D(crag,f.yx/vec2(118.,131.)+.37).xyz;float steep=1.-texture2D(landN,at).y*2.+1.;float cliff=smoothstep(.10,.34,steep)*(1.-trees);lump=((c1.xy-.5)*1.5+(c2.yx-.5)*.9)*cliff*(1.-white*.45);float tone=(.38+c1.z*.75+c2.z*.55);
      afar=mix(k*(.55+l2*1.2+l3*.8)*mix(1.,tone,max(cliff,.35)*(1.-white*.75)),k*(.25+top*3.1),trees);afar=mix(afar,vec3(.72,.77,.86)*(.82+c2.z*.3),white*(1.-smoothstep(.34,.6,steep)*.7));}
      diffuseColor.rgb=mix(close,afar,vWild);`).replace("#include <color_fragment>", "").replace("#include <normal_fragment_maps>", "{vec3 q=texture2D(landN,at).xyz*2.-1.;vec2 rd=normalize(vAt.xz-vec2(315.,-20.));q=normalize(q*vec3(1.35,1.,1.35)+vec3(-rd.y,0.,rd.x)*lump.x*1.5+vec3(0.,1.,0.)*lump.y*1.5);normal=normalize(mix(normal,normalize((viewMatrix*vec4(q,0.)).xyz),smoothstep(.35,1.,vWild)));}")
      .replace("#include <fog_fragment>", "float haze=.78*(1.-exp(-vFogDepth/airFar));haze+=(1.-haze)*mist*exp(-max(vAt.y,0.)/70.)*smoothstep(500.,3200.,vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);"); }; m.customProgramCacheKey = () => "land";
  /** Everything from the edge of the valley to the horizon, in eight pieces so that only those in view are drawn. */
  const ring = (G, drop = 0, from = 1188) => { const A = small ? 320 : 640, D = small ? 36 : 72, P2 = [], uv = [], col = [], wild = [], far = WIDE / 2 - 30; for (let j = 0; j <= D; j++) { const r = from * (far / from) ** (j / D); for (let i = 0; i <= A; i++) { const t = (i / A) * 8, s = t | 0, f = t - s, e = [[1, f], [1 - f, 1], [-f, 1], [-1, 1 - f], [-1, -f], [f - 1, -1], [f, -1], [1, f - 1]][s % 8], x = MID[0] + e[0] * r, z = MID[1] + e[1] * r; P2.push(x, height(x, z) - drop - (j ? 0 : 6), z); uv.push(x / 7, z / 7); col.push(1, 1, 1); wild.push(1); } }
    const at = { position: new THREE.Float32BufferAttribute(P2, 3), uv: new THREE.Float32BufferAttribute(uv, 2), color: new THREE.Float32BufferAttribute(col, 3), wild: new THREE.Float32BufferAttribute(wild, 1) }, whole = new THREE.BufferGeometry(); for (const k in at) whole.setAttribute(k, at[k]); const X = [[], [], [], [], [], [], [], []]; for (let j = 0; j < D; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + 1, c = a + A + 1, d = c + 1; X[((i / A) * 8) | 0].push(a, b, c, b, d, c); } whole.setIndex(X.flat()); whole.computeVertexNormals();
    for (const x of X) { const g = part(whole, x), q = new THREE.Mesh(g, m); q.matrixAutoUpdate = false; q.renderOrder = 12; G.add(q); } };
  return { height, grows, m, ring };
}
/** A piece of a larger shape that shares its points, with a boundary of its own so that it can be skipped when out of view. */
export function part(whole, index) { const g = new THREE.BufferGeometry(), b = new THREE.Box3(), v = new THREE.Vector3(), p = whole.attributes.position; for (const k in whole.attributes) g.setAttribute(k, whole.attributes[k]); g.setIndex(index); for (const i of index) b.expandByPoint(v.fromBufferAttribute(p, i)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); return g; }

const both = (a, b) => (s, r) => { a?.(s, r); b(s, r); };
/** Wind: the higher a leaf is, the more it moves. */
export const sway = (m, U, much) => { m.onBeforeCompile = (s) => { s.uniforms.blow = U.blow; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float blow;").replace("#include <begin_vertex>", `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fq=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.x+=sin(blow*1.7+fq+position.y*.9)*${much.toFixed(3)}*position.y*.14;transformed.z+=sin(blow*2.3+fq*1.3+position.x)*${(much * 0.8).toFixed(3)}*position.y*.12;\n#endif`); }; return m; };

/** Tufts of grass along the edge of the road. */
export function tufts(G, spots, { U, dry }) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 190; i++) { const a = 128 + (r() + r() + r() - 1.5) * 84, h = (26 + r() * 88) * (1 - Math.abs(a - 128) / 175), b = (r() - 0.5) * 40 + (a - 128) * 0.16, g = x.createLinearGradient(0, 128, 0, 128 - h), hue = 64 + r() * 22 - (dry ? 14 : 0), l = 24 + r() * 20; g.addColorStop(0, `hsl(${hue} 30% ${l * 0.6}%)`); g.addColorStop(1, `hsl(${hue - 12} 38% ${l + 15}%)`); x.fillStyle = g; x.beginPath(); x.moveTo(a - 2.2, 128); x.quadraticCurveTo(a + b * 0.2, 128 - h * 0.6, a + b, 128 - h); x.quadraticCurveTo(a + b * 0.3 + 2, 128 - h * 0.5, a + 2.2, 128); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const P = [], N = [], V = [], I = []; [0, TAU / 6, TAU / 3].forEach((a, k) => { const p = Math.cos(a) * 0.75, q = Math.sin(a) * 0.75; P.push(-p, 0, -q, p, 0, q, p, 0.62, q, -p, 0.62, -q); for (let i = 0; i < 4; i++) N.push(0, 1, 0); V.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I);
  const m = sway(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: 0.36 }), U, 0.5), old = m.onBeforeCompile; m.onBeforeCompile = (q) => { old(q); q.fragmentShader = q.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;"); };
  // In pieces along the road, so that only the ones in front of you are drawn
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), K = new THREE.Color(), size = 420;
  for (let i = 0; i < spots.length; i += size) { const part = spots.slice(i, i + size), mesh = new THREE.InstancedMesh(g, m, part.length); part.forEach(([a, y, b, k], j) => { mesh.setMatrixAt(j, M.compose(A.set(a, y, b), Q.setFromAxisAngle(Y, k * 40), B.set(k, k * (0.7 + ((k * 91) % 1) * 0.6), k))); mesh.setColorAt(j, K.setHSL(0.2 + ((k * 37) % 1) * 0.05, 0.3, 0.62 + ((k * 53) % 1) * 0.3)); }); mesh.computeBoundingSphere(); mesh.receiveShadow = true; G.add(mesh); }
}

/** Our own sign: the mark, the name, and the car maker on either side of it. */
export async function signs() {
  const css = (el, v) => (el ? getComputedStyle(el).getPropertyValue(v).trim() : ""), krona = css(document.querySelector(".kv"), "--f-krona") || "Arial", house = css(document.documentElement, "--font-display") || krona; try { await Promise.all([document.fonts.load(`400 80px ${krona}`), document.fonts.load(`600 80px ${house}`)]); } catch { /* the fallback letters will do */ }
  const mark = (x, a, b, s, dark) => { x.save(); x.translate(a, b); x.scale(s / 32, s / 32); x.fillStyle = dark ? "#161616" : "#f7f6f2"; x.beginPath(); x.roundRect(0, 0, 32, 32, 6.5); x.fill(); x.strokeStyle = dark ? "#f7f6f2" : "#161616"; x.lineWidth = 5; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(9, 9.4); x.lineTo(22, 9.4); x.moveTo(15.5, 9.4); x.lineTo(15.5, 22.8); x.stroke(); x.fillStyle = "#ff6436"; x.beginPath(); x.arc(23.2, 23, 2.8, 0, TAU); x.fill(); x.restore(); };
  const word = (x, t, a, b, size, face, colour, gap = 0, align = "left") => { x.font = `${face === house ? 600 : 400} ${size}px ${face}, Arial`; x.letterSpacing = `${gap}px`; x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = colour; x.fillText(t, a, b); return x.measureText(t).width; };
  /** The mark and the name together, centred on (cx, cy). */
  const tevanza = (x, cx, cy, size, ink, dark) => { x.font = `600 ${size}px ${house}, Arial`; x.letterSpacing = `${size * 0.04}px`; const w = x.measureText("TEVANZA").width, m = size * 1.12, g = size * 0.36, a = cx - (w + m + g) / 2; mark(x, a, cy - m / 2, m, dark); word(x, "TEVANZA", a + m + g, cy + size * 0.04, size, house, ink, size * 0.04); };
  return { krona, house, word, tevanza, mark };
}
