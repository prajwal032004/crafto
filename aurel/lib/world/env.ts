import * as THREE from 'three';

/** Everything that describes the day outside. Scroll, presets and the simulator all write to `goal`; `now` eases after it. */
export interface Conditions {
  sunElev: number; // degrees
  sunAz: number; // degrees, world
  cloud: number; // 0..1
  haze: number; // 0..1
  wind: number; // m/s
  windDir: number; // degrees the wind blows towards
  rain: number; // 0..1
  tropic: number; // 0 deep Atlantic blue .. 1 lagoon green
}

export const PRESETS = {
  dawn: { sunElev: 5.5, sunAz: 205, cloud: 0.42, haze: 0.42, wind: 4.2, windDir: 20, rain: 0, tropic: 0.25 },
  clear: { sunElev: 42, sunAz: 128, cloud: 0.3, haze: 0.18, wind: 5.5, windDir: 10, rain: 0, tropic: 0.45 },
  golden: { sunElev: 9, sunAz: 150, cloud: 0.38, haze: 0.35, wind: 5, windDir: 25, rain: 0, tropic: 0.35 },
  breezy: { sunElev: 34, sunAz: 110, cloud: 0.5, haze: 0.2, wind: 10, windDir: -15, rain: 0, tropic: 0.25 },
  overcast: { sunElev: 30, sunAz: 120, cloud: 0.86, haze: 0.55, wind: 8, windDir: 5, rain: 0, tropic: 0.05 },
  storm: { sunElev: 24, sunAz: 120, cloud: 1, haze: 0.9, wind: 15.5, windDir: 35, rain: 1, tropic: 0 },
  dusk: { sunElev: -1.2, sunAz: 160, cloud: 0.4, haze: 0.4, wind: 3.6, windDir: 15, rain: 0, tropic: 0.2 },
  lagoon: { sunElev: 52, sunAz: 140, cloud: 0.26, haze: 0.12, wind: 4, windDir: 0, rain: 0, tropic: 1 },
} satisfies Record<string, Conditions>;
export type PresetName = keyof typeof PRESETS;

const KEYS = Object.keys(PRESETS.dawn) as (keyof Conditions)[];
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

export class Env {
  now: Conditions = { ...PRESETS.dawn };
  goal: Conditions = { ...PRESETS.dawn };
  sunDir = new THREE.Vector3();
  sunColor = new THREE.Color();
  gust = 1;
  time = 0;

  set(c: Partial<Conditions>) { Object.assign(this.goal, c); }
  snap() { Object.assign(this.now, this.goal); }

  update(dt: number, rate = 1.6) {
    this.time += dt;
    const k = 1 - Math.exp(-dt * rate);
    for (const key of KEYS) {
      const d = key === 'sunAz' || key === 'windDir' ? wrap(this.goal[key] - this.now[key]) : this.goal[key] - this.now[key];
      this.now[key] += d * (key === 'wind' ? 1 - Math.exp(-dt * rate * 0.5) : k);
    }
    // the breeze never holds still
    this.gust = 1 + 0.13 * Math.sin(this.time * 0.11) + 0.08 * Math.sin(this.time * 0.27 + 2);
    const e = THREE.MathUtils.degToRad(this.now.sunElev), a = THREE.MathUtils.degToRad(this.now.sunAz);
    this.sunDir.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    this.sunColor.copy(sunTransmittance(this.sunDir.y, this.now.haze));
  }
  get windNow() { return this.now.wind * this.gust; }
  get windDirNow() { return this.now.windDir + 7 * Math.sin(this.time * 0.045) + 3 * Math.sin(this.time * 0.13); }
}

const BR = [5.8e-6, 13.5e-6, 33.1e-6];
/** Colour of direct sunlight after crossing the air, matching the sky shader's constants. */
export function sunTransmittance(sinElev: number, haze: number) {
  const s = Math.max(sinElev, -0.05);
  const deg = (Math.asin(s) * 180) / Math.PI;
  const mass = 1 / (Math.max(s, 0) + 0.15 * Math.pow(Math.max(deg, -2) + 3.885, -1.253));
  const mie = 21e-6 * (0.25 + haze * 1.5) * 1.1;
  const fade = THREE.MathUtils.smoothstep(sinElev, -0.03, 0.03);
  const f = (b: number) => Math.exp(-(b * 8000 + mie * 1200) * Math.min(mass, 20)) * fade;
  return new THREE.Color(f(BR[0]), f(BR[1]), f(BR[2]));
}
