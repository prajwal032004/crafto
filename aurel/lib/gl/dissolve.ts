import * as THREE from 'three';

/** Holds the last picture of one shot and melts it into the next, like a film dissolve. Works on the finished image, so it costs one texture read per pixel and nothing at all between cuts. */
export class Dissolve {
  private tex: THREE.FramebufferTexture | null = null; private t = 1; private len = 1; private scene = new THREE.Scene(); private cam = new THREE.Camera(); private size = new THREE.Vector2();
  private mat = new THREE.ShaderMaterial({
    uniforms: { tOld: { value: null }, uA: { value: 0 }, uPush: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    // highlights of the outgoing shot linger a moment, as they do on film
    fragmentShader: 'uniform sampler2D tOld;uniform float uA,uPush;varying vec2 vU;void main(){vec3 c=texture2D(tOld,(vU-.5)*(1.-uPush)+.5).rgb;float l=dot(c,vec3(.2126,.7152,.0722));gl_FragColor=vec4(c,clamp(pow(uA,1.25-.5*l),0.,1.));}',
  });
  private quad: THREE.Mesh;
  constructor() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.quad = new THREE.Mesh(g, this.mat); this.quad.frustumCulled = false; this.scene.add(this.quad); }
  get active() { return this.t < 1; }
  /** How far the new shot has come, 0 to 1. */
  get progress() { return this.t; }
  /** Call right after the outgoing shot has been drawn to the screen. `push` lets it keep drifting forward while it fades. */
  start(gl: THREE.WebGLRenderer, seconds: number, push: number) {
    gl.getDrawingBufferSize(this.size); if (!this.tex || this.tex.image.width !== this.size.x || this.tex.image.height !== this.size.y) { this.tex?.dispose(); this.tex = new THREE.FramebufferTexture(this.size.x, this.size.y); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.mat.uniforms.tOld.value = this.tex; }
    gl.setRenderTarget(null); gl.copyFramebufferToTexture(this.tex); this.t = 0; this.len = seconds; this.push = push;
  }
  private push = 0;
  step(dt: number) { if (this.t < 1) this.t = Math.min(1, this.t + dt / this.len); }
  draw(gl: THREE.WebGLRenderer) {
    if (this.t >= 1) return; const t = this.t, e = t * t * (3 - 2 * t); this.mat.uniforms.uA.value = 1 - e; this.mat.uniforms.uPush.value = this.push * t;
    const was = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(null); gl.render(this.scene, this.cam); gl.autoClear = was;
  }
  dispose() { this.tex?.dispose(); this.mat.dispose(); this.quad.geometry.dispose(); }
}
