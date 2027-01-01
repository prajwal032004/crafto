import * as THREE from 'three';
import type { Sky } from './sky';
import { withHaze } from './terrain';

/** A loose flock of gulls. Each follows its own slow loop; wings beat in the vertex shader, then hold for a glide. */
export class Birds {
  mesh: THREE.InstancedMesh; private seeds: number[][] = []; private time = { value: 0 };
  centre = new THREE.Vector3();
  constructor(sky: Sky, count: number) {
    const v: number[] = [], w: number[] = [], c: number[] = [];
    const tri = (a: number[], b: number[], d: number[], col: number[]) => { for (const p of [a, b, d]) { v.push(p[0], p[1], p[2]); w.push(Math.min(1, Math.abs(p[0]) / 0.7)); c.push(...col); } };
    const W = [0.78, 0.79, 0.8], G = [0.36, 0.38, 0.41], K = [0.03, 0.03, 0.035], Y = [0.7, 0.42, 0.06];
    for (const s of [-1, 1]) {
      tri([0, 0, -0.14], [s * 0.34, 0.03, -0.2], [0, 0, 0.1], G); tri([s * 0.34, 0.03, -0.2], [s * 0.34, 0.03, 0.02], [0, 0, 0.1], G);
      tri([s * 0.34, 0.03, -0.2], [s * 0.6, 0.01, -0.06], [s * 0.34, 0.03, 0.02], G); tri([s * 0.6, 0.01, -0.06], [s * 0.74, -0.01, 0.1], [s * 0.34, 0.03, 0.02], K);
      tri([0, 0.05, -0.1], [s * 0.065, 0, 0], [0, 0.03, 0.24], W); tri([0, -0.06, 0], [0, 0.0, 0.24], [s * 0.065, 0, 0], W); tri([0, 0.05, -0.1], [0, 0, -0.27], [s * 0.065, 0, 0], W); tri([0, 0, -0.27], [0, -0.06, 0], [s * 0.065, 0, 0], W);
      tri([0, 0.01, 0.2], [s * 0.1, 0, 0.36], [0, 0, 0.34], W); tri([0, 0.005, -0.34], [s * 0.014, 0, -0.26], [0, 0.015, -0.26], Y);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.computeVertexNormals();
    const ph = new Float32Array(count); for (let i = 0; i < count; i++) { ph[i] = (i * 2.399) % 6.28; this.seeds.push([Math.sin(i * 12.9) * 0.5 + 0.5, Math.sin(i * 78.2) * 0.5 + 0.5, Math.sin(i * 37.7) * 0.5 + 0.5, i % 2 ? 1 : -1]); }
    g.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1));
    const m = withHaze(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), sky, (s) => {
      s.uniforms.uBT = this.time;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW;attribute float aPh;uniform float uBT;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat gls=smoothstep(-.1,.5,sin(uBT*.45+aPh*3.));float bt=sin(uBT*8.5+aPh*5.);float an=mix(.16,bt*.62,gls);transformed.y+=aW*aW*an*.55+abs(transformed.x)*an*.35;transformed.x*=1.-.12*abs(an);`);
    });
    this.mesh = new THREE.InstancedMesh(g, m, count); this.mesh.frustumCulled = false;
  }
  private d = new THREE.Object3D();
  update(time: number, ship: THREE.Vector3, rain: number) {
    this.time.value = time; this.centre.copy(ship);
    const at = (i: number, t: number, o: THREE.Vector3) => { const [a, b, c, s] = this.seeds[i], r = 20 + a * 70, sp = (0.16 + b * 0.12) * s, q = t * sp + i * 1.7; return o.set(ship.x + Math.cos(q) * r + Math.sin(t * 0.07 + i) * 26, 9 + c * 24 + Math.sin(t * 0.35 + i * 2) * 3.2, ship.z + 22 + Math.sin(q) * r * 0.85 + Math.cos(t * 0.05 + i * 3) * 30); };
    const p = this.d.position, n = new THREE.Vector3();
    for (let i = 0; i < this.mesh.count; i++) { at(i, time, p); at(i, time + 0.15, n); this.d.up.set(0, 1, 0); this.d.lookAt(p.x * 2 - n.x, p.y * 2 - n.y, p.z * 2 - n.z); this.d.rotateZ(this.seeds[i][3] * 0.42); this.d.scale.setScalar(1.15); this.d.updateMatrix(); this.mesh.setMatrixAt(i, this.d.matrix); }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = rain < 0.6;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
