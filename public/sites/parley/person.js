/*
 * Neel, the person who answers. His face, hands and clothes are photographs on a Microsoft Rocketbox figure (MIT), his body
 * moves with the motion capture that belongs to it, and his mouth follows the length of every sound in the recording.
 */
import { THREE as T, stage, model, texture, hdr, calm } from "/lib/three-kit.js";

const ease = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d));
const soft = (x) => x * x * (3 - 2 * x);
const SHAPES = ["PP", "FF", "TH", "DD", "KK", "CH", "SS", "nn", "RR", "aa", "E", "I", "O", "U"];

/** Letters to mouth shapes, for words that have no recording. Rough, but the lips close where they should. */
const spell = (word) => {
  const out = [], w = word.toLowerCase();
  for (let i = 0; i < w.length; i++) {
    const two = w.slice(i, i + 2), c = w[i];
    if (/th/.test(two)) { out.push("TH"); i++; } else if (/ch|sh/.test(two)) { out.push("CH"); i++; } else if (/oo|ou|ow/.test(two)) { out.push("U"); i++; } else if (/ee|ea|ie/.test(two)) { out.push("I"); i++; }
    else if (/[pbm]/.test(c)) out.push("PP"); else if (/[fv]/.test(c)) out.push("FF"); else if (/[td]/.test(c)) out.push("DD"); else if (/[kgcqx]/.test(c)) out.push("KK"); else if (/[sz]/.test(c)) out.push("SS"); else if (/[nl]/.test(c)) out.push("nn"); else if (c === "r") out.push("RR"); else if (c === "j") out.push("CH"); else if (c === "a") out.push("aa"); else if (c === "e") out.push("E"); else if (/[iy]/.test(c)) out.push("I"); else if (c === "o") out.push("O"); else if (/[uw]/.test(c)) out.push("U");
  }
  return out.length ? out : ["E"];
};

/** Skin lets a little light through: red travels furthest, so shadows on a face have warm edges. */
const alive = (m) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n skinAmount = texelRoughness.r;")
      .replace("#include <common>", "#include <common>\n float skinAmount = 0.0; vec3 faceNormal = vec3(0.0);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n faceNormal = nonPerturbedNormal;")
      .replace("#include <lights_physical_pars_fragment>", T.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;", `
        vec3 wrap = vec3(0.34, 0.12, 0.07) * skinAmount; float smoothNL = dot(mix(geometryNormal, faceNormal, 0.7 * skinAmount), directLight.direction), sharpNL = dot(geometryNormal, directLight.direction);
        vec3 through = saturate((vec3(smoothNL, mix(smoothNL, sharpNL, 0.6), sharpNL) + wrap) / (1.0 + wrap));
        vec3 irradiance = mix(vec3(dotNL), through, skinAmount) * directLight.color;`)
        .replace("reflectedLight.directSpecular += irradiance *", "reflectedLight.directSpecular += dotNL * directLight.color *"));
  };
  return m;
};

/**
 * Puts Neel inside `box`. `view` says where he stands: how much of him shows (size), and how far right of centre (x, in widths).
 * Resolves to null where there is no WebGL, so the page keeps his picture.
 */
export async function person(box, { signal, view = () => ({ size: 0.5, x: 0, y: 0 }), progress, from = "/sites/parley/neel/" } = {}) {
  const s = stage(box, { signal, alpha: true, fov: 24, exposure: 0.92, tone: T.NeutralToneMapping, progress });
  if (!s) return null;
  const { scene, camera } = s, still = calm(), at = (f) => from + f;
  const [glb, light, face, faceN, suit, suitN, skin] = await Promise.all([model(at("man.glb")), hdr(at("loft.hdr")), texture(at("face.webp")), texture(at("face-n.webp"), false), texture(at("suit.webp")), texture(at("suit-n.webp"), false), texture(at("skin.webp"), false)]);
  if (signal.aborted) return null;
  scene.environment = light; scene.environmentIntensity = 0.6;
  const key = new T.DirectionalLight("#fff3e6", 3.1), rim = new T.DirectionalLight("#fff6ea", 3.2), fill = new T.DirectionalLight("#cfe3d8", 0.5);
  key.position.set(1.5, 2.35, 1.7); key.target.position.set(0, 1.45, 0); key.castShadow = true; key.shadow.mapSize.setScalar(s.small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -0.45, right: 0.45, top: 0.42, bottom: -0.6, near: 0.5, far: 5 }); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.006; key.shadow.radius = 4;
  rim.position.set(2.2, 2.1, -1.9); fill.position.set(-2, 1.5, 1.6); scene.add(key, key.target, rim, fill);

  const root = glb.scene; scene.add(root);
  const mat = {
    head: alive(new T.MeshPhysicalMaterial({ map: face, normalMap: faceN, normalScale: new T.Vector2(1.25, 1.25), color: new T.Color(0.9, 0.965, 1.02), roughnessMap: skin, roughness: 1, specularIntensity: 0.6 })),
    body: new T.MeshPhysicalMaterial({ map: suit, normalMap: suitN, normalScale: new T.Vector2(1.5, 1.5), roughness: 0.86, specularIntensity: 0.35, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new T.Color("#8a8f96") }),
  };
  const faces = [], bone = {};
  root.traverse((o) => {
    if (o.isBone) bone[o.name.replace("Bip01_", "")] = o;
    if (!o.isMesh) return;
    const kind = o.name.startsWith("head") ? "head" : "body";
    o.material = mat[kind]; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; if (o.morphTargetDictionary) faces.push(o);
  });
  // The camera and his own eyes both find the head through this point
  root.updateMatrixWorld(true);
  const eye = new T.Vector3(), rest = new T.Vector3(); bone.REye.getWorldPosition(rest); bone.LEye.getWorldPosition(eye); rest.add(eye).multiplyScalar(0.5);

  const now = {}, want = {};
  const shape = (name, v) => { for (const f of faces) { const i = f.morphTargetDictionary[name]; if (i !== undefined) f.morphTargetInfluences[i] = v; } };

  const mixer = new T.AnimationMixer(root), clip = (n) => mixer.clipAction(glb.animations.find((a) => a.name === n));
  const acts = { listen: clip("listen_neutral_01"), talk: clip("talk_neutral_01"), warm: clip("talk_relaxed_01") }, load = { listen: 1, talk: 0, warm: 0 };
  for (const [k, a] of Object.entries(acts)) { a.play(); a.setEffectiveWeight(load[k]); } acts.talk.time = 3; acts.warm.time = 6;
  const nod = clip("listen_accept_01"); nod.setLoop(T.LoopOnce); 

  const say = { on: false, t: () => 0, marks: [], beats: [], i: 0 }, mood = { smile: 0.6, brow: 0, tilt: 0 }; let goal = { smile: 0.72, brow: 0, tilt: 0 }, state = "idle";
  let gliding = false, blink = 1.6, lid = 0, glance = { x: 0, y: 0, until: 0 }, look = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, pulse = 0, mode = "talk";

  /** The mouth at one moment: the sound being made, already leaning into the next one. */
  const mouth = (t) => {
    for (const k of SHAPES) want[k] = 0;
    const m = say.marks; if (!say.on || !m.length) return;
    while (say.i < m.length - 2 && m[say.i + 1][0] <= t) say.i++;
    while (say.i > 0 && m[say.i][0] > t) say.i--;
    const [a, x, p] = m[say.i], next = m[say.i + 1]; if (!next) { if (t - a < 0.12 && x) want[x] = p; return; }
    const k = soft(Math.min(1, Math.max(0, (t - a) / (next[0] - a)))); if (x) want[x] += p * (1 - k); if (next[1]) want[next[1]] = (want[next[1]] ?? 0) + next[2] * k;
  };
  const q = new T.Quaternion(), pq = new T.Quaternion(), up = new T.Vector3(0, 1, 0), side = new T.Vector3(1, 0, 0), e = new T.Quaternion();
  /** Turns a bone by world angles on top of whatever the motion capture is doing. */
  const turnBone = (b, yaw, pitch, roll = 0) => { b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(up, yaw).multiply(e.setFromAxisAngle(side, pitch)); if (roll) q.multiply(e.setFromAxisAngle(new T.Vector3(0, 0, 1), roll)); e.copy(pq).invert().multiply(q).multiply(pq); b.quaternion.premultiply(e); };
  let v = null, go = null; const place = (d = 0) => {
    go = view(s.w, s.h); if (!v || !d) v = { ...go }; else for (const k in v) v[k] = ease(v[k], go[k], 3.2, d);
    const far = v.size / (2 * Math.tan((camera.fov * Math.PI) / 360)), wide = v.size * camera.aspect;
    camera.position.set(rest.x, rest.y - 0.02, rest.z + far); camera.lookAt(rest.x, rest.y - 0.02, rest.z); camera.position.x -= v.x * wide; camera.position.y -= v.y * v.size;
    camera.near = 0.2; camera.far = 12; camera.updateProjectionMatrix();
  };
  s.resize = () => place(); place();

  // His gaze follows the pointer a little, the way people do when you move
  addEventListener("pointermove", (ev) => { const b = box.getBoundingClientRect(); aim = { x: Math.max(-1, Math.min(1, (ev.clientX - b.left) / b.width * 2 - 1)), y: Math.max(-1, Math.min(1, (ev.clientY - b.top) / b.height * 2 - 1)) }; }, { signal, passive: true });

  const eyeQ = [bone.REye.quaternion.clone(), bone.LEye.quaternion.clone()], f = new T.Vector3(), g = new T.Vector3(), hq = new T.Quaternion(), restHead = new T.Quaternion(); bone.Head.getWorldQuaternion(restHead); const faceOut = new T.Vector3(0, 0, 1).applyQuaternion(restHead.clone().invert());
  s.frame = (time, d) => {
    if (gliding) { place(d); if (Math.abs(v.x - go.x) + Math.abs(v.y - go.y) + Math.abs(v.size - go.size) < 0.002) gliding = false; }
    if (still) d = 0;
    const t = say.on ? say.t() : 0, talking = say.on && t >= 0;
    for (const k in load) { const w = k === "listen" ? (talking ? 0 : 1) : talking && k === mode ? 1 : 0; load[k] = ease(load[k], w, 2.6, d); acts[k].setEffectiveWeight(load[k]); }
    mixer.update(d);
    for (const k in mood) mood[k] = ease(mood[k], goal[k], 3, d);

    // Keep him facing the visitor: undo most of the head turn that came with the recording of his body
    root.updateMatrixWorld(true); bone.Head.getWorldQuaternion(hq); f.copy(faceOut).applyQuaternion(hq); const yaw = Math.atan2(f.x, f.z), pitch = Math.asin(Math.max(-1, Math.min(1, f.y)));
    look.x = ease(look.x, aim.x * 0.1, 2.4, d); look.y = ease(look.y, aim.y * 0.05, 2.4, d);
    while (talking && say.beats.length && say.beats[0] <= t) { say.beats.shift(); pulse = 1; } pulse = ease(pulse, 0, 7, d);
    g.copy(camera.position).sub(rest); const to = Math.atan2(g.x, g.z);
    turnBone(bone.Neck, (to + look.x - yaw) * 0.35, (pitch * 0.35)); bone.Neck.updateMatrixWorld(true);
    turnBone(bone.Head, (to + look.x - yaw) * 0.45, pitch * 0.4 + look.y + pulse * 0.022 - mood.brow * 0.02, mood.tilt * 0.07); bone.Head.updateMatrixWorld(true);

    // Eyes hold contact, with the small jumps that real eyes make
    if (time > glance.until) { const away = Math.random() < (talking ? 0.3 : 0.14); glance = { x: (Math.random() - 0.5) * (away ? 0.34 : 0.05), y: (Math.random() - 0.5) * (away ? 0.14 : 0.03), until: time + (away ? 0.3 + Math.random() * 0.6 : 0.7 + Math.random() * 2) }; if (away && Math.random() < 0.5) blink = 0; }
    bone.Head.getWorldQuaternion(hq); f.copy(faceOut).applyQuaternion(hq); bone.Head.getWorldPosition(eye); eye.y += 0.06; g.copy(camera.position).sub(eye);
    const ey = Math.max(-0.42, Math.min(0.42, Math.atan2(g.x, g.z) - Math.atan2(f.x, f.z))) + (still ? 0 : glance.x) + look.x * 0.5, ep = Math.max(-0.2, Math.min(0.2, -(Math.atan2(g.y, Math.hypot(g.x, g.z)) - Math.asin(f.y)))) + (still ? 0 : glance.y);
    [bone.REye, bone.LEye].forEach((b, i) => { b.quaternion.copy(eyeQ[i]); turnBone(b, ey, ep); });

    blink -= d; if (blink <= 0) { lid += d * 9; if (lid >= 2) { lid = 0; blink = 1.8 + Math.random() * 3.8; if (Math.random() < 0.12) blink = 0.12; } } const shut = lid > 0 ? Math.sin(Math.min(1, lid / 2) * Math.PI) : 0;
    mouth(t + 0.045); for (const k of SHAPES) { now[k] = ease(now[k] ?? 0, want[k] ?? 0, k === "PP" || k === "FF" ? 42 : 27, still ? 1 : d); shape(k, now[k]); }
    const open = (now.aa + now.O + now.E) || 0;
    shape("EyeBlinkLeft", Math.max(shut, 0.05 + Math.max(0, ep) * 0.9)); shape("EyeBlinkRight", Math.max(shut, 0.05 + Math.max(0, ep) * 0.9));
    const sm = mood.smile * (1 - Math.min(0.6, open * 0.5)); shape("MouthSmileLeft", sm); shape("MouthSmileRight", sm * (say.on ? 1.35 : 2.7 - Math.min(1, open) * 1.3)); shape("MouthDimpleLeft", sm * 0.4); shape("MouthDimpleRight", sm * 0.5); shape("CheekSquintLeft", sm * 0.6); shape("CheekSquintRight", sm * 0.6); shape("EyeSquintLeft", sm * 0.35); shape("EyeSquintRight", sm * 0.35);
    const br = mood.brow + pulse * 0.28; shape("BrowInnerUp", 0.25 + Math.max(0, br) * 0.7); shape("BrowOuterUpLeft", 0.38 + Math.max(0, br) * 0.5); shape("BrowOuterUpRight", 0.38 + Math.max(0, br) * 0.42); shape("BrowDownLeft", Math.max(0, -mood.brow) * 0.5); shape("BrowDownRight", Math.max(0, -mood.brow) * 0.5);
    return !still || say.on || gliding || s.dirty;
  };
  await s.go(); s.fresh();

  const moods = { idle: { smile: 0.72, brow: 0, tilt: 0 }, listen: { smile: 0.55, brow: 0.3, tilt: 0.9 }, think: { smile: 0.04, brow: -0.35, tilt: -0.5 }, talk: { smile: 0.45, brow: 0.05, tilt: 0.1 }, warm: { smile: 0.8, brow: 0.15, tilt: 0.5 }, sorry: { smile: 0, brow: 0.75, tilt: 0.7 } };
  return {
    stage: s, spell,
    /** `marks` are [second, mouth shape, strength]; `clock` gives the second being heard. */
    speak(marks, beats, clock, how = "talk") { Object.assign(say, { on: true, marks, beats: [...beats], t: clock, i: 0 }); goal = moods[how] ?? moods.talk; mode = how === "warm" || how === "sorry" ? "warm" : "talk"; },
    hush() { say.on = false; say.marks = []; goal = moods[state] ?? moods.idle; },
    be(name) { state = name; if (!say.on) goal = moods[name] ?? moods.idle; },
    nod() { if (still) return; nod.reset().setEffectiveWeight(0.6).fadeIn(0.25).play(); setTimeout(() => nod.fadeOut(0.5), 1300); },
    /** The framing changed in the style sheet: move there smoothly. */
    move() { if (still) { place(); s.dirty = true; } else gliding = true; },
  };
}
