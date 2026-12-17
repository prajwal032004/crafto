/* The Karvane in three dimensions: one car, a road, and a sky that knows what time it is. */
import { THREE, Reflector, stage, model, patch, light, calm } from "/lib/three-kit.js";

const C = (h) => new THREE.Color(h), mix = (a, b, t) => C(a).lerp(C(b), t);
/** The sky at five moments between 04:40 and 07:40. t runs from 0 to 1. */
const HOURS = [
  { t: 0, top: "#05080f", mid: "#0f1826", low: "#26303d", sun: "#1c2430", power: 0.6, strips: 15, high: -0.1, floor: "#08090b" },
  { t: 0.28, top: "#070d1a", mid: "#182236", low: "#5a3426", sun: "#c4572a", power: 0.95, strips: 8, high: -0.03, floor: "#0c0d11" },
  { t: 0.5, top: "#1b2a45", mid: "#6b5360", low: "#e0793c", sun: "#ff9b4a", power: 1.6, strips: 3, high: 0.04, floor: "#17161a" },
  { t: 0.75, top: "#4f7092", mid: "#c9a58c", low: "#f7c489", sun: "#ffd9a0", power: 2.1, strips: 1.2, high: 0.16, floor: "#2b2827" },
  { t: 1, top: "#86a9c4", mid: "#cfd9dd", low: "#f1e9dd", sun: "#fff3dc", power: 2, strips: 0.5, high: 0.42, floor: "#4b4a48" },
];
export const hour = (t) => { t = Math.min(1, Math.max(0, t)); const i = Math.max(1, HOURS.findIndex((h) => h.t >= t)), a = HOURS[i - 1], b = HOURS[i], k = (t - a.t) / (b.t - a.t); const n = (f) => a[f] + (b[f] - a[f]) * k; return { top: mix(a.top, b.top, k), mid: mix(a.mid, b.mid, k), low: mix(a.low, b.low, k), sun: mix(a.sun, b.sun, k), floor: mix(a.floor, b.floor, k), power: n("power"), strips: n("strips"), high: n("high") }; };
export const clock = (t) => { const m = Math.round(280 + t * 180); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

export const PAINTS = { dawn: ["Dawn Red", "#8d0a08", 0.9, 0.3], night: ["Last Night", "#07090d", 0.85, 0.28], fog: ["Sea Fog", "#9aa3a6", 0.85, 0.34], salt: ["Salt", "#dedbd2", 0.1, 0.4], pine: ["Wet Pine", "#0c2f23", 0.85, 0.3], ember: ["Ember", "#c43c06", 0.75, 0.32], slate: ["Blue Hour", "#16304f", 0.9, 0.3], brass: ["First Light", "#a67a3a", 0.95, 0.34] };
export const WHEELS = { graphite: ["Graphite", "#1a1b1d", 0.35], silver: ["Silver", "#c6c9cc", 0.22], bronze: ["Bronze", "#7c5531", 0.3] };
export const CABINS = { ink: ["Ink", "#0b0c0e"], saddle: ["Saddle", "#6d3517"], oxblood: ["Oxblood", "#3d0808"], chalk: ["Chalk", "#b9b3a6"] };
export const CALIPERS = { red: ["Red", "#a50505"], yellow: ["Yellow", "#d09a00"], black: ["Black", "#0a0a0a"], paint: ["Same as the paint", null] };
/** Camera places: yaw, pitch, distance, and the point looked at. Yaw 0 is straight in front of the car. */
export const VIEWS = { hero: [0.62, 0.1, 7.2, 0, 0.62, 0], front: [0.02, 0.07, 6.8, 0, 0.6, 0.6], side: [Math.PI / 2, 0.06, 8.2, 0, 0.62, 0], rear: [2.62, 0.13, 6.6, 0, 0.72, -0.4], tail: [3.0, 0.12, 4.2, 0.1, 0.8, -1.8], wheel: [1.22, 0.03, 2.7, 0.95, 0.42, 1.45], top: [0.5, 1.12, 8, 0, 0.4, 0], cabin: [0.9, 0.5, 3.4, 0, 0.95, 0.25], lamp: [0.5, 0.1, 2.6, 0.6, 0.62, 1.9], open: [0.95, 0.24, 7.6, 0, 0.7, 0.1] };

/** The painted sky: three bands of colour, the glow of the sun and two lines of hills. */
export const dome = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: C("#000") }, mid: { value: C("#000") }, low: { value: C("#000") }, sun: { value: C("#000") }, power: { value: 1 }, dir: { value: new THREE.Vector3(0, 0, -1) } },
    vertexShader: "varying vec3 v;void main(){v=normalize((modelMatrix*vec4(position,0.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 top,mid,low,sun,dir;uniform float power;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      float r1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*437.5),fract(sin((i+1.)*91.7)*437.5),f);}float r(float x){return r1(x)*.65+r1(x*2.3)*.35;}
      void main(){vec3 d=normalize(v);float y=max(d.y,0.),w1=fwidth(y)+.0008;vec3 c=mix(low,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.08,.75,y));float a=max(dot(d,dir),0.);float near=exp(-y*9.);c+=sun*power*(pow(a,180.)*1.6+pow(a,14.)*.45*near+pow(a,3.)*.16*near);if(d.y<.09){float az=atan(d.x,d.z);float far=.012+.03*r(az*4.+9.)+.016*r(az*13.)+.004*r(az*47.),close=.004+.02*r(az*7.+3.)+.008*r(az*29.);vec3 m1=mix(low,mid,.35)*.62+sun*power*.05*pow(a,6.),m2=mix(low,mid,.2)*.3;c=mix(c,mix(m1,low*.8,smoothstep(far,0.,y)*.5),smoothstep(far+w1,far-w1,d.y));c=mix(c,mix(m2,low*.62,smoothstep(close,0.,y)*.8),smoothstep(close+w1,close-w1,d.y));}if(d.y<0.)c=mix(low*.62,low*.04,smoothstep(0.,-.12,d.y));c+=(h(gl_FragCoord.xy)-.5)/400.;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });

/** The Corsa wing, on two swan necks. */
export function wing() {
  const carbon = new THREE.MeshPhysicalMaterial({ color: "#0a0b0c", metalness: 0.4, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }), aero = new THREE.Group();
  { const foil = new THREE.Shape(); foil.moveTo(0, 0); foil.bezierCurveTo(0.02, 0.05, 0.12, 0.055, 0.34, 0.012); foil.bezierCurveTo(0.2, 0.012, 0.1, -0.012, 0, 0); const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(foil, { depth: 1.86, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 20 }), carbon); wing.rotation.y = Math.PI / 2; wing.position.set(-0.93, 1.2, -1.5); wing.rotation.order = "YXZ"; wing.rotation.z = 0.12; aero.add(wing);
    for (const x of [-0.42, 0.42]) { const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 0.9, -1.5], [x, 1.1, -1.42], [x, 1.262, -1.52], [x, 1.248, -1.62]].map((p) => new THREE.Vector3(...p))), 24, 0.016, 8), carbon); aero.add(neck); }
    for (const x of [-0.94, 0.94]) { const end = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.4), carbon); end.position.set(x, 1.18, -1.67); aero.add(end); } aero.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  return aero;
}

export async function garage(box, { signal, t = 0.2, view = "hero", progress, shift = [0, 0], floor = true } = {}) {
  const S = stage(box, { signal, progress, fov: 30, exposure: 1.05 }); if (!S) return null;
  const { scene, camera, renderer, small } = S;

  const skyMat = dome();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 32), skyMat); sky.renderOrder = 20; scene.add(sky);

  // What the paint sees: the same sky, and the long lamps of a tunnel mouth that fade as the day comes up.
  const room = new THREE.Scene(), strips = []; room.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), skyMat));
  const bar = (w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.4, 0); room.add(m); strips.push(m); };
  bar(1.3, 15, 0, 8, 0); bar(13, 0.55, 9, 3.4, 1); bar(13, 0.55, -9, 3.4, 1); bar(9, 0.4, 0, 3.2, 10); bar(9, 0.4, 0, 4, -10);
  const maker = new THREE.PMREMGenerator(renderer);

  const beam = new THREE.DirectionalLight("#fff", 1); beam.castShadow = !small; beam.shadow.mapSize.set(2048, 2048); beam.shadow.bias = -0.0004; beam.shadow.normalBias = 0.03; Object.assign(beam.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 30 }); beam.shadow.radius = 6; renderer.shadowMap.autoUpdate = false; scene.add(beam, beam.target);
  const fill = new THREE.HemisphereLight("#fff", "#000", 0.3); scene.add(fill);

  const road = new THREE.Group(); scene.add(road); let mirror, base;
  const ground = `float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+1.,vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}`;
  const look = { uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tar: { value: C("#000") }, haze: { value: C("#000") }, wet: { value: 0.5 }, eye: { value: new THREE.Vector3() } },
    vertexShader: "uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 tar,haze,color,eye;uniform float wet;varying vec4 u;varying vec3 w;${ground}
      void main(){vec2 p=u.xy/u.w;float r=length(w.xz);float g=n(w.xz*42.)*.6+n(w.xz*110.)*.4;float puddle=smoothstep(.35,.72,n(w.xz*.55)+n(w.xz*1.7)*.3-.12)*smoothstep(.35,.9,wet);vec2 j=(vec2(g,n(w.zx*61.))-.5)*mix(.016,.004,puddle);
      vec3 c=vec3(0.);float s=mix(.0075,.0022,puddle);for(int i=0;i<9;i++){float a=float(i)*2.4+g*6.28,q=sqrt((float(i)+.5)/9.);c+=min(texture2D(tDiffuse,p+j+vec2(cos(a)*q*s*1.4,sin(a)*q*s*3.4)).rgb,vec3(6.));}c/=9.;
      vec3 e=normalize(eye-w);float f=.1+.9*pow(1.-max(e.y,0.),4.);vec3 o=tar*(.55+.75*g)+c*f*mix(.42,.95,puddle)*wet;
      o=mix(o,haze,smoothstep(6.,60.,r));gl_FragColor=vec4(o,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` };
  if (floor) {
    if (small) { base = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(look.uniforms), vertexShader: look.vertexShader, fragmentShader: look.fragmentShader.replace("uniform sampler2D tDiffuse;", "").replace(/vec3 c=vec3\(0\.\);[\s\S]*?c\/=9\.;/, "vec3 c=haze*.35;").replace("vec2 p=u.xy/u.w;", "") })); base.material.uniforms.textureMatrix.value = new THREE.Matrix4(); }
    else { mirror = new Reflector(new THREE.CircleGeometry(90, 64), { textureWidth: small ? 256 : 640, textureHeight: small ? 256 : 512, clipBias: 0.001, shader: look, multisample: 0 }); base = mirror; }
    base.rotation.x = -Math.PI / 2; base.renderOrder = 10; road.add(base);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.4 })); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.004; shade.receiveShadow = true; road.add(shade); S.shade = shade;
    const under = patch(3.1, 6.2, 0.95); under.position.y = 0.008; const tight = patch(2.5, 5.2, 0.9); tight.position.y = 0.01; road.add(under, tight);
  }

  const { scene: car } = await model("/sites/karvane/car.glb"); if (signal.aborted) return null;
  const part = (n) => car.getObjectByName(n), by = {}; scene.add(car);
  const skin = (m) => { const p = new THREE.MeshPhysicalMaterial({ name: m.name, color: m.color, metalness: m.metalness, roughness: m.roughness, normalMap: m.normalMap, normalScale: new THREE.Vector2(0.12, 0.12), aoMap: m.aoMap, aoMapIntensity: 0.9, clearcoat: 1, clearcoatRoughness: 0.025, envMapIntensity: 1.25 }); return p; };
  const glass = new THREE.MeshPhysicalMaterial({ color: "#05070a", metalness: 0, roughness: 0.02, transparent: true, opacity: 0.42, envMapIntensity: 1.5, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  car.traverse((o) => { if (!o.isMesh) return; const n = o.material.name || "trim"; if (!by[n]) by[n] = n === "Glass" ? glass : /^Paint/.test(n) ? skin(o.material) : o.material; o.material = by[n]; o.castShadow = n !== "Glass"; o.receiveShadow = false; if (n === "Glass") o.renderOrder = 3; });
  const P1 = by["Paint 1 Carmine"], P2 = by["Paint 2 Carmine"], rim = by.Rim1, rim2 = by.Rim2, seat = by["Interior 3 Carmine"], pad = by.Brake;
  P2.color.set("#0b0c0e"); P2.metalness = 0.6; P2.roughness = 0.34; by.trim && (by.trim.color.set("#060607"), (by.trim.roughness = 0.55)); rim.metalness = 0.85;
  for (const n of ["trim", "Hardware", "Mirror", "Brake", "Rim1", "Rim2", "License", "Interior 1", "Interior 2"]) by[n]?.emissive?.set("#000");
  by.Disc.roughness = 0.4; if (by.Tiretread) by.Tiretread.color.set("#0c0c0d");

  // The Corsa: a wing on two swan necks, a splitter, and a car that sits lower.
  const aero = wing();
  aero.visible = false; scene.add(aero);
  if (mirror) {
    // The reflection is blurred by the road, so the whole reflected car shares one small shader. Reflecting the real
    // materials would make the graphics card compile every one of them twice, and the page would freeze while it did.
    const U = skyMat.uniforms, cheap = new Map(), swap = [], gone = [], strip = { value: 1 };
    const plain = (m) => { if (!cheap.has(m)) cheap.set(m, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { top: U.top, mid: U.mid, low: U.low, sun: U.sun, dir: U.dir, power: U.power, strip, base: { value: m.color || C("#000") }, glow: { value: C("#000") }, shine: { value: m.clearcoat ? 1 : 0.25 } },
      vertexShader: "varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}",
      fragmentShader: "uniform vec3 top,mid,low,sun,dir,base,glow;uniform float power,strip,shine;varying vec3 n,w;void main(){vec3 N=normalize(n),V=normalize(w-cameraPosition);if(dot(N,V)>0.)N=-N;vec3 r=reflect(V,N);float y=max(r.y,0.);vec3 c=mix(mix(low,mid,smoothstep(0.,.16,y)),top,smoothstep(.08,.75,y))+sun*power*pow(max(dot(r,dir),0.),24.);c*=step(0.,r.y);c+=strip*.5*smoothstep(.12,.0,abs(r.x))*step(.2,r.y);float f=.05+.95*pow(1.-abs(dot(N,V)),5.);vec3 d=base*(mix(low,top,.5)*.6+.02);gl_FragColor=vec4(d+c*mix(base,vec3(1.),f)*shine+glow,1.);}" })); return cheap.get(m); };
    const reflect = mirror.onBeforeRender, at = new THREE.Vector3(9, 9, 9); let n = 0;
    mirror.onBeforeRender = (...a) => {
      const far = camera.position.distanceToSquared(at); if (!S.settled && n++ % 2 && far < 0.04) return; at.copy(camera.position);
      if (!swap.length) { for (const g of [car, aero]) g.traverse((o) => { if (o.isMesh) (/Interior|Disc|Hardware|License|Floormat|Dashboard/.test(o.material.name) ? gone : swap).push(o); }); scene.traverse((o) => { if (o.isSprite || o.material?.transparent && !swap.includes(o)) gone.push(o); }); swap.forEach((o) => (o.userData.real = o.material)); }
      strip.value = strips[0].material.color.r; const was = gone.map((o) => o.visible); gone.forEach((o) => (o.visible = false));
      for (const o of swap) { const m = o.material; o.userData.real = m; const c = plain(m); if (m.emissive) c.uniforms.glow.value.copy(m.emissive).multiplyScalar(Math.min(3, m.emissiveIntensity) * (m.emissiveMap ? 0 : 1)); o.material = c; }
      reflect.apply(mirror, a); for (const o of swap) o.material = o.userData.real; gone.forEach((o, i) => (o.visible = was[i]));
    };
  }

  const lamps = [by.Headlight, by.Brakelight, by.Signallight].filter(Boolean).map((m) => ({ m, full: m.emissiveIntensity })); 
  const glowMap = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.2, 0.4], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(255,255,255,${b})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const flare = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 24; i++) { const r = i / 24; g.addColorStop(r, `rgba(255,255,255,${Math.max(0, Math.exp(-r * 5.2) - Math.exp(-5.2)).toFixed(4)})`); } x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halos = [[0.6, 0.655, 2.2, "#cfdcff", 1.7, 1.1, 1], [-0.6, 0.655, 2.2, "#cfdcff", 1.7, 1.1, 1], [0.6, 0.655, 2.2, "#dfe8ff", 3.4, 0.16, 1], [-0.6, 0.655, 2.2, "#dfe8ff", 3.4, 0.16, 1], [0.45, 0.962, -1.72, "#ff2410", 1.5, 0.7, -1], [-0.45, 0.962, -1.72, "#ff2410", 1.5, 0.7, -1]].map(([x, y, z, c, w, h, way]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flare, color: c, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0, toneMapped: false })); m.position.set(x, y, z); m.scale.set(w, h, 1); m.renderOrder = 30; scene.add(m); return { m, way }; });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), new THREE.MeshBasicMaterial({ map: glowMap, color: "#cfe0ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.014, 5); scene.add(pool);

  // Every moving part, with the place it belongs.
  const doors = [["BodyDoorRColor1", 1], ["BodyDoorLColor1", -1]].map(([n, s]) => ({ o: part(n), s, q: part(n).quaternion.clone() })), hood = { o: part("BodyHood"), q: part("BodyHood").quaternion.clone() };
  const wheels = ["WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"].map((n) => ({ o: part(n), q: part(n).quaternion.clone(), p: part(n).position.clone(), side: /L$/.test(n) ? 1 : -1, front: /Front/.test(n) }));
  const spread = [["BodyRoofPanel", 0, 0, 1.15], ["BodyHood", 0, -0.75, 0.55], ["BodyRearPanelsColor1", 0, 0.95, 0.35], ["BodyDoorRColor1", -0.85, 0, 0.12], ["BodyDoorLColor1", 0.85, 0, 0.12], ["WheelFrontL", 0.75, 0, 0], ["WheelFrontR", -0.75, 0, 0], ["WheelRearL", 0.75, 0, 0], ["WheelRearR", -0.75, 0, 0], ["BodyWindshield", 0, -0.25, 1.35], ["BodyPillars", 0, 0, 0.8], ["InteriorSeatsColor1", 0, 0, 0.35], ["InteriorSeatsColor2", 0, 0, 0.35], ["InteriorSeatsFrame1", 0, 0, 0.35], ["InteriorSeatsFrame2", 0, 0, 0.35]].map(([n, x, y, z]) => ({ o: part(n), by: new THREE.Vector3(x, y, z), p: part(n)?.position.clone() })).filter((s) => s.o);
  const X = new THREE.Vector3(1, 0, 0), axle = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), v = new THREE.Vector3();

  const now = { doors: 0, hood: 0, apart: 0, roll: 0, speed: 0, glow: 0.5, t: -1, steer: 0 }, want = { doors: 0, hood: 0, apart: 0, speed: 0, glow: 0.5, t, steer: 0 };
  const cam = { yaw: 0, pitch: 0, dist: 1, at: new THREE.Vector3() }, aim = { yaw: 0, pitch: 0, dist: 1, at: new THREE.Vector3() }; const spin = { yaw: 0, pitch: 0 };
  // The light the paint reflects is made once for each few minutes of the morning, ahead of time, and kept.
  const STEPS = small ? 14 : 36, made = [], paintSky = (k) => { const h = hour(k), u = skyMat.uniforms; u.top.value.copy(h.top); u.mid.value.copy(h.mid); u.low.value.copy(h.low); u.sun.value.copy(h.sun); u.power.value = h.power; u.dir.value.set(-0.55, h.high, -1).normalize(); strips.forEach((s, i) => s.material.color.set("#fff").lerp(h.sun, 0.25).multiplyScalar(h.strips * (i ? 0.75 : 1))); return h; };
  const bake = (i) => { if (!made[i]) { paintSky(i / STEPS); made[i] = maker.fromScene(room, 0, 0.1, 100, { size: 128 }); } return made[i].texture; };
  const setSky = (k) => { const i = Math.round(k * STEPS); scene.environment = bake(i); const h = paintSky(k);
    beam.color.copy(h.sun); beam.intensity = 0.4 + h.power * 1.1 * Math.max(0, k - 0.15) * 2.2; beam.position.set(-4.4, 2.6 + Math.max(0, h.high) * 14, -8); fill.intensity = 0.1 + k * 0.5; if (base) { const b = base.material.uniforms; b.tar.value.copy(h.floor); b.haze.value.copy(h.low).multiplyScalar(0.62); b.wet.value = 1 - k * 0.55; } if (S.shade) S.shade.material.opacity = Math.min(0.5, 0.15 + k * 0.5); };
  const ahead = () => { if (signal.aborted) return; const c = Math.round(now.t * STEPS); let next = -1; for (let j = 0; j <= STEPS && next < 0; j++) for (const i of [c + j, c - j]) if (i >= 0 && i <= STEPS && !made[i]) { next = i; break; } if (next < 0) return; if (S.settled !== false) { bake(next); paintSky(now.t); } setTimeout(ahead, S.settled === false ? 160 : 45); };

  const api = { S, car, want, now, aim, cam, spin, small,
    paint(id, own) { const [, c, metal, rough] = PAINTS[id] || PAINTS.dawn; P1.color.set(own || c); P1.metalness = metal; P1.userData.rough = rough; api.id = id; api.finish(api.gloss || "gloss"); if (api.caliper === "paint") pad.color.copy(P1.color); S.dirty = true; },
    finish(f) { api.gloss = f; P1.roughness = f === "satin" ? 0.42 : P1.userData.rough; P1.clearcoat = f === "satin" ? 0.35 : 1; P1.clearcoatRoughness = f === "satin" ? 0.45 : 0.025; P1.iridescence = f === "pearl" ? 0.3 : 0; P1.iridescenceIOR = 1.35; P1.needsUpdate = true; S.dirty = true; },
    wheels(id) { const [, c, r] = WHEELS[id]; rim.color.set(c); rim.roughness = r; rim2.color.set(c).lerp(C("#fff"), 0.2); rim2.roughness = 0.14; S.dirty = true; },
    cabin(id) { seat.color.set(CABINS[id][1]); S.dirty = true; },
    calipers(id) { api.caliper = id; CALIPERS[id][1] ? pad.color.set(CALIPERS[id][1]) : pad.color.copy(P1.color); pad.metalness = 0.2; pad.roughness = 0.35; S.dirty = true; },
    build(kind) { const roof = part("BodyRoofPanel"), pillars = part("BodyPillars"); aero.visible = kind === "corsa"; roof.visible = kind !== "aperta"; car.position.y = kind === "corsa" ? -0.028 : 0; wheels.forEach((w) => (w.o.position.z = w.p.z + (kind === "corsa" ? 0.028 : 0))); api.kind = kind; pillars.visible = true; S.dirty = true; },
    view(id, jump) { const [y, p, d, a, b, c] = Array.isArray(id) ? id : VIEWS[id]; aim.yaw = y; aim.pitch = p; aim.dist = d; aim.at.set(a, b, c); if (jump) { Object.assign(cam, { yaw: y, pitch: p, dist: d }); cam.at.copy(aim.at); } S.dirty = true; },
    shift(x, y) { shift = [x, y]; S.dirty = true; } };
  api.paint("dawn"); api.wheels("graphite"); api.cabin("ink"); api.calipers("red"); api.view(view, true);

  const near = (k, d, e = 4.2) => { const s = want[k] - now[k]; if (Math.abs(s) < 1e-4) { if (s) { now[k] = want[k]; return true; } return false; } now[k] += s * (calm() ? 1 : 1 - Math.exp(-e * d)); return true; };
  let cast = "", castAt = 0, skyAt = t; now.t = t; try { await renderer.compileAsync(room, camera); } catch { /* it will compile as it draws */ } if (signal.aborted) return null; setSky(t);
  S.resize = () => {};
  S.frame = (time, d) => {
    let moved = api.each?.(time, d) || false; moved = near("t", d, 3) || moved;
    if (now.t !== skyAt) { skyAt = now.t; setSky(now.t); moved = true; }
    for (const k of ["doors", "hood", "apart", "glow", "steer"]) moved = near(k, d) || moved;
    near("speed", d, 2); if (now.speed > 0.01) { now.roll += now.speed * d; moved = true; }
    for (const { o, s, q: home } of doors) { o.quaternion.copy(home).premultiply(q.setFromAxisAngle(Z, s * now.doors * 0.95)); } hood.o.quaternion.copy(hood.q).premultiply(q.setFromAxisAngle(X, now.hood * 0.62));
    for (const w of wheels) { w.o.quaternion.copy(w.q).premultiply(q.setFromAxisAngle(axle.copy(X).applyQuaternion(w.q), now.roll)); if (w.front && now.steer) w.o.quaternion.premultiply(q.setFromAxisAngle(Z, now.steer)); }
    for (const s of spread) s.o.position.copy(s.p).addScaledVector(s.by, now.apart); if (!now.apart && api.kind === "corsa") wheels.forEach((w) => (w.o.position.z = w.p.z + 0.028));
    for (const { m, full } of lamps) m.emissiveIntensity = full * now.glow; for (const { m, way } of halos) { const face = v.copy(camera.position).sub(m.position).normalize().z * way; m.material.opacity = Math.min(1, now.glow * 1.5) * Math.max(0, face) ** 1.2 * (1 - now.t * 0.7) * (1 - now.apart); } pool.material.opacity = now.glow * 0.2 * Math.max(0, 1 - now.t * 1.6);
    const k = calm() ? 1 : 1 - Math.exp(-3.4 * d); for (const f of ["yaw", "pitch", "dist"]) { const s = aim[f] - cam[f]; if (Math.abs(s) > 1e-4) { cam[f] += s * k; moved = true; } } if (cam.at.distanceToSquared(aim.at) > 1e-7) { cam.at.lerp(aim.at, k); moved = true; }
    const yaw = cam.yaw + spin.yaw, pitch = Math.min(1.4, Math.max(0.015, cam.pitch + spin.pitch)), wide = Math.max(1, 1.45 / S.wide), dist = cam.dist * (cam.dist > 5 ? wide ** 0.72 : wide ** 0.35);
    v.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(cam.at); v.y = Math.max(0.12, v.y); camera.position.copy(v); camera.lookAt(cam.at);
    camera.setViewOffset(S.w, S.h, -shift[0] * S.w, -shift[1] * S.h, S.w, S.h); if (base) base.material.uniforms.eye.value.copy(camera.position);
    const is = `${now.doors.toFixed(3)} ${now.hood.toFixed(3)} ${now.apart.toFixed(3)} ${now.steer.toFixed(3)} ${skyAt.toFixed(2)} ${api.kind}`; if (is !== cast && (!moved || time - castAt > 0.05)) { cast = is; castAt = time; renderer.shadowMap.needsUpdate = true; }
    S.settled = !moved; return moved;
  };
  signal.addEventListener("abort", () => { made.forEach((m) => m.dispose()); maker.dispose(); mirror?.dispose(); });
  await S.go(); setTimeout(ahead, 400); return api;
}
