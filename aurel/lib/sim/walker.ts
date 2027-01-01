import * as THREE from 'three';
import type { MeshBVH } from 'three-mesh-bvh';
import type { Door } from '../world/yacht';

const R = 0.27, STEP = 0.46, TALL = 1.78, EYE = 1.68;
const seg = new THREE.Line3(), box = new THREE.Box3(), tp = new THREE.Vector3(), cp = new THREE.Vector3(), dir = new THREE.Vector3(), ray = new THREE.Ray();

/** First-person body aboard the yacht. Lives in the yacht's own space, so the deck carries you through every turn and roll. */
export class Walker {
  pos = new THREE.Vector3(0, 3.46, 25); vel = new THREE.Vector3(); yaw = 0; pitch = 0; private vy = 0; grounded = true; private bob = 0; private sway = 0; private eyeY = 3.46; speed = 0; stepFoot = 0;
  constructor(private bvh: MeshBVH, private doors: Door[]) {}
  place(p: THREE.Vector3, yaw: number) { this.pos.copy(p); this.eyeY = p.y; this.yaw = yaw; this.pitch = 0; this.vel.set(0, 0, 0); this.vy = 0; }
  look(dx: number, dy: number) { this.yaw -= dx; this.pitch = THREE.MathUtils.clamp(this.pitch - dy, -1.45, 1.45); }

  private floor(x: number, y: number, z: number) { ray.origin.set(x, y + STEP + 0.02, z); ray.direction.set(0, -1, 0); const h = this.bvh.raycastFirst(ray, THREE.DoubleSide); return h ? h.point.y : -99; }
  update(dt: number, fwd: number, side: number, run: boolean) {
    const sp = run ? 3.9 : 1.75, len = Math.max(1, Math.hypot(fwd, side)), s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    const tx = ((side * c - fwd * s) / len) * sp, tz = ((-side * s - fwd * c) / len) * sp, k = 1 - Math.exp(-dt * 9);
    this.vel.x += (tx - this.vel.x) * k; this.vel.z += (tz - this.vel.z) * k;
    const n = Math.max(1, Math.ceil((Math.hypot(this.vel.x, this.vel.z) * dt) / 0.08));
    for (let i = 0; i < n; i++) { this.pos.x += (this.vel.x * dt) / n; this.pos.z += (this.vel.z * dt) / n; this.collide(); }
    // feet follow treads; a real drop becomes a fall
    let f = this.floor(this.pos.x, this.pos.y, this.pos.z); for (const [ox, oz] of [[0.13, 0], [-0.13, 0], [0, 0.13], [0, -0.13]]) { const g = this.floor(this.pos.x + ox, this.pos.y, this.pos.z + oz); if (g > f && g - this.pos.y < STEP) f = g; }
    if (this.pos.y - f < STEP && this.vy <= 0) { this.pos.y = f; this.vy = 0; this.grounded = true; } else { this.vy -= 9.81 * dt; this.pos.y += this.vy * dt; this.grounded = false; if (this.pos.y < f) { this.pos.y = f; this.vy = 0; this.grounded = true; } }
    this.eyeY += (this.pos.y - this.eyeY) * (1 - Math.exp(-dt * 13));
    this.speed = Math.hypot(this.vel.x, this.vel.z); const before = Math.floor(this.bob / Math.PI); if (this.grounded) this.bob += this.speed * dt * 2.55; if (Math.floor(this.bob / Math.PI) !== before && this.speed > 0.4) this.stepFoot++;
    this.sway += dt;
    return this.pos.y > 0.4; // false when overboard
  }
  private collide() {
    for (let it = 0; it < 3; it++) {
      seg.start.set(this.pos.x, this.pos.y + STEP + R, this.pos.z); seg.end.set(this.pos.x, this.pos.y + TALL - R, this.pos.z); let moved = false;
      box.makeEmpty().expandByPoint(seg.start).expandByPoint(seg.end).expandByScalar(R);
      this.bvh.shapecast({ intersectsBounds: (b) => b.intersectsBox(box), intersectsTriangle: (t) => { const d = t.closestPointToSegment(seg, tp, cp); if (d < R) { dir.copy(cp).sub(tp); dir.y = 0; const l = dir.length(); if (l < 1e-5) return false; const push = R - d; dir.multiplyScalar(push / l); seg.start.add(dir); seg.end.add(dir); this.pos.x += dir.x; this.pos.z += dir.z; moved = true; } return false; } });
      for (const d of this.doors) { if (d.t > 0.55) continue; const b = d.box; if (this.pos.y + TALL < b.min.y || this.pos.y + 0.3 > b.max.y) continue; const qx = THREE.MathUtils.clamp(this.pos.x, b.min.x, b.max.x), qz = THREE.MathUtils.clamp(this.pos.z, b.min.z, b.max.z), dx = this.pos.x - qx, dz = this.pos.z - qz, l = Math.hypot(dx, dz); if (l < R && l > 1e-4) { this.pos.x += (dx / l) * (R - l); this.pos.z += (dz / l) * (R - l); moved = true; } }
      if (!moved) break;
    }
  }
  /** Eye in yacht space. */
  eye(out: THREE.Vector3, calm: boolean) { const a = calm ? 0 : Math.min(1, this.speed / 1.75); return out.set(this.pos.x, this.eyeY + EYE + Math.sin(this.bob * 2) * 0.014 * a, this.pos.z).addScaledVector(dir.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), Math.sin(this.bob) * 0.010 * a); }
}
