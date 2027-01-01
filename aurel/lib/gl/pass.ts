import * as THREE from 'three';
import { FULLSCREEN_VERT } from './glsl';

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quad.frustumCulled = false;
const scene = new THREE.Scene();
scene.add(quad);

/** Draws one full-screen shader into a target without disturbing renderer state. */
export function drawPass(gl: THREE.WebGLRenderer, mat: THREE.Material, target: THREE.WebGLRenderTarget | null) {
  const prev = gl.getRenderTarget(), tone = gl.toneMapping, auto = gl.autoClear, shadow = gl.shadowMap.autoUpdate;
  gl.toneMapping = THREE.NoToneMapping;
  gl.autoClear = false;
  gl.shadowMap.autoUpdate = false;
  quad.material = mat;
  gl.setRenderTarget(target);
  gl.render(scene, cam);
  gl.setRenderTarget(prev);
  gl.toneMapping = tone;
  gl.autoClear = auto;
  gl.shadowMap.autoUpdate = shadow;
}

export function passMaterial(fragmentShader: string, uniforms: Record<string, THREE.IUniform> = {}, defines: Record<string, unknown> = {}) {
  return new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
}

/** Compiles many passes at once so the driver can spread them over its threads. Dispose the materials when the real ones exist. */
export async function warmPasses(gl: THREE.WebGLRenderer, mats: THREE.Material[]) {
  const s = new THREE.Scene(), rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), tone = gl.toneMapping, prev = gl.getRenderTarget();
  for (const m of mats) { const q = new THREE.Mesh(quad.geometry, m); q.frustumCulled = false; s.add(q); }
  gl.toneMapping = THREE.NoToneMapping; gl.setRenderTarget(rt); const done = gl.compileAsync(s, cam); gl.setRenderTarget(prev); gl.toneMapping = tone; await done; rt.dispose();
}
