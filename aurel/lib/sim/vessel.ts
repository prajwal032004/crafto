import * as THREE from 'three';
import { waveHeight } from '../world/waves';
import { BOW_Z, halfBreadth } from '../world/hull';
import { landHeight } from '../world/terrain';

export const SPEC = { topKn: 18.5, maxRpm: 1800, idleRpm: 620, draft: 2.1, maxRudder: 0.61 };
const KN = 0.514444;
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/** Twin-screw motor yacht: surge, sway and yaw driven by thrust, rudder and drag; heave, pitch and roll by the water under the hull. */
export class Vessel {
  x = 0; z = 0; yaw = 0; // yaw about +y; bow points to -z at 0
  u = 0; v = 0; r = 0; // forward, sideways, turn rate
  heave = 0; pitch = 0; roll = 0; private vh = 0; private vp = 0; private vr = 0;
  throttle = 0; order: number | null = null; // lever position, -1..1
  helm = 0; rudder = 0; thruster = 0; braking = false;
  engine = false; private starting = 0; temp = 24;
  rpm: [number, number] = [0, 0]; // port, starboard
  aground = 0; depth = 60; surfaceVel = 0;
  calm = 1; // 1 = full motion

  get knots() { return this.u / KN; }
  get heading() { return -this.yaw; } // clockwise from north
  toggleEngine() { this.engine = !this.engine; this.starting = this.engine ? 1.6 : 0; if (!this.engine) this.throttle = 0; }

  /** Used by the scroll story: hold a steady speed without the full simulation. */
  cruise(dt: number, knots: number, turn: number, t: number) { this.u = damp(this.u, knots * KN, 0.7, dt); this.r = damp(this.r, turn, 0.5, dt); this.v = damp(this.v, 0, 0.5, dt); const f = Math.abs(this.u) / (SPEC.topKn * KN); this.engine = true; this.throttle = f; for (const i of [0, 1]) this.rpm[i] = damp(this.rpm[i], SPEC.idleRpm + f * (SPEC.maxRpm - SPEC.idleRpm), 1, dt); this.rudder = damp(this.rudder, -turn * 6, 1, dt); this.move(dt); this.float(dt, t); }

  step(dt: number, t: number, wind: { speed: number; dir: number }) {
    this.starting = Math.max(0, this.starting - dt);
    const live = this.engine && this.starting <= 0, top = SPEC.topKn * KN;
    // crash stop: throttles are pulled through neutral to astern until the way is off
    let lever = this.throttle; if (this.braking) lever = Math.abs(this.u) > 0.15 ? -Math.sign(this.u) * 0.85 : 0;
    // split the screws to help a slow turn
    const split = Math.abs(this.u) < 3 ? this.helm * 0.35 * (1 - Math.abs(this.u) / 3) : 0;
    for (const i of [0, 1]) { const want = live ? THREE.MathUtils.clamp(lever + (i ? -split : split) * (live ? 1 : 0), -0.7, 1) : 0; const target = live ? (Math.abs(want) < 0.03 ? SPEC.idleRpm : Math.sign(want) * (SPEC.idleRpm + Math.abs(want) * (SPEC.maxRpm - SPEC.idleRpm))) : 0; this.rpm[i] = damp(this.rpm[i], target, 0.9, dt); }
    const eff = this.rpm.map((n) => { const f = Math.max(0, Math.abs(n) - SPEC.idleRpm) / (SPEC.maxRpm - SPEC.idleRpm); return Math.sign(n) * f * f * (n < 0 ? 0.55 : 1) + Math.sign(n) * f * 0.25; });
    const inGear = live ? 1 : 0, thrust = ((eff[0] + eff[1]) / 2 / 1.25) * inGear;
    // at full power drag balances thrust at top speed
    const acc = 0.34, rel = this.u / top; const drag = acc * (0.86 * rel * Math.abs(rel) + 0.14 * rel);
    this.u += (acc * thrust - drag - Math.abs(this.r * this.v) * 0.3 - Math.abs(this.rudder) * 0.055 * rel * Math.abs(rel)) * dt;
    // steering gear moves at a finite rate
    const rate = 0.24; this.rudder += THREE.MathUtils.clamp(-this.helm * SPEC.maxRudder - this.rudder, -rate * dt, rate * dt);
    const wash = Math.max(0, thrust) * 2.6, flow = this.u * Math.abs(this.u) * 0.028 + wash * 0.16 * Math.sign(this.u + 0.5);
    const yawIn = this.rudder * flow * 0.034 + ((eff[1] - eff[0]) / 1.25) * 0.02 * inGear - this.thruster * 0.007 * Math.max(0, 1 - Math.abs(this.u) / 4) * (live ? 1 : 0);
    const dir = wind.dir, rel2 = Math.sin(dir - (this.yaw + Math.PI)), gust = wind.speed * wind.speed;
    this.r += (yawIn - this.r * (0.14 + Math.abs(this.u) * 0.055) + rel2 * gust * 0.0000035) * dt;
    // the hull skids outward as it turns
    this.v += (this.u * this.r * 0.55 - this.v * (0.32 + Math.abs(this.u) * 0.03) - rel2 * gust * 0.00006) * dt;
    this.temp = damp(this.temp, live ? 72 + Math.abs(thrust) * 15 : 24, 0.03, dt);
    this.move(dt); this.ground(dt); this.float(dt, t);
  }
  private move(dt: number) { this.yaw += this.r * dt; const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.x += (-s * this.u + c * this.v) * dt; this.z += (-c * this.u - s * this.v) * dt; }
  world(lx: number, lz: number) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return [this.x + lx * c + lz * s, this.z - lx * s + lz * c] as const; }
  private ground(dt: number) {
    this.aground = Math.max(0, this.aground - dt); const [cx, cz] = this.world(0, 0); this.depth = -landHeight(cx, cz); let hits = 0, px = 0, pz = 0;
    for (const lz of [BOW_Z + 1, -20, -8, 6, 22, 37]) for (const s of [-1, 1]) { const [x, z] = this.world(s * halfBreadth(lz) * 0.9, lz), h = landHeight(x, z); this.depth = Math.min(this.depth, -h); if (h > -SPEC.draft) { hits++; const gx = landHeight(x + 3, z) - landHeight(x - 3, z), gz = landHeight(x, z + 3) - landHeight(x, z - 3), g = Math.hypot(gx, gz) || 1; px -= gx / g; pz -= gz / g; } }
    if (hits) { this.aground = 2.5; this.u *= Math.exp(-dt * 2.6); this.v *= Math.exp(-dt * 3); this.r *= Math.exp(-dt * 3); this.x += (px / hits) * dt * 1.6; this.z += (pz / hits) * dt * 1.6; if (this.throttle > 0) this.throttle *= Math.exp(-dt * 2); }
  }
  /** Fits a plane to the waves under fifteen points of the hull, then lets mass and damping follow it. */
  private float(dt: number, t: number) {
    let sum = 0, mz = 0, mx = 0, zz = 0, xx = 0; for (const lz of [-26, -13, 2, 18, 35]) for (const k of [-0.9, 0, 0.9]) { const lx = k * halfBreadth(lz), [x, z] = this.world(lx, lz), h = waveHeight(x, z, t); sum += h; mz += h * (lz - 3.2); mx += h * lx; zz += (lz - 3.2) ** 2; xx += lx * lx; }
    const f = Math.abs(this.u) / (SPEC.topKn * KN), c = this.calm; const targetH = (sum / 15) * c * 0.92 - f * f * 0.12; // squat
    const targetP = (-mz / zz) * 0.9 * c + f * f * 0.011 * Math.sign(this.u); const targetR = (mx / xx) * 0.62 * c + this.u * this.r * 0.085; // leans out of the turn
    const sp = (x: number, v: number, g: number, w: number, z: number) => (g - x) * w * w - 2 * z * w * v;
    for (let n = 0; n < 2; n++) { const h = dt / 2; this.vh += sp(this.heave, this.vh, targetH, 1.25, 0.62) * h; this.heave += this.vh * h; this.vp += sp(this.pitch, this.vp, targetP, 1.15, 0.5) * h; this.pitch += this.vp * h; this.vr += sp(this.roll, this.vr, targetR, 0.78, 0.26) * h; this.roll += this.vr * h; }
    this.surfaceVel = this.vh;
  }
  apply(o: THREE.Object3D) { o.position.set(this.x, this.heave, this.z); o.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ'); }
  reset() { Object.assign(this, { x: 0, z: 0, yaw: 0, u: 0, v: 0, r: 0, throttle: 0, helm: 0, rudder: 0, thruster: 0, aground: 0 }); }
}
