import { Vector3, Vector4 } from 'three';

/**
 * One wave set shared by the GPU (surface) and the CPU (buoyancy), so the hull floats on the waves you see.
 * Headings are fixed and only the amplitudes change with the wind, which lets the sea swing round without phases jumping.
 */
const G = 9.81;
export const WAVE_COUNT = 14;
const LAMBDA = [134, 101, 78, 61, 47, 37, 29, 22.5, 17.3, 13.1, 9.9, 7.4, 5.5, 4.1];
const SPREAD = [6, -24, 31, -8, 47, -38, 15, -58, 62, -16, 36, -74, 78, 3]; // degrees about the prevailing wind

export const waveK = LAMBDA.map((l, i) => {
  const k = (2 * Math.PI) / l, a = (SPREAD[i] * Math.PI) / 180;
  return { k, dx: Math.sin(a), dz: Math.cos(a), w: Math.sqrt(G * k), a };
});
/** xy = direction * k, z = frequency, w = k */
export const waveUniform = waveK.map((w) => new Vector4(w.dx * w.k, w.dz * w.k, w.w, w.k));
/** amplitude per wave, refreshed each frame */
export const waveAmp = new Float32Array(WAVE_COUNT);
export const waveChop = { value: 0.9 };

export function updateWaves(wind: number, windDirDeg: number) {
  const U = Math.max(1.5, wind), dir = (windDirDeg * Math.PI) / 180;
  for (let i = 0; i < WAVE_COUNT; i++) {
    const { w, a } = waveK[i];
    const wn = waveK[Math.min(i + 1, WAVE_COUNT - 1)].w, wp = waveK[Math.max(i - 1, 0)].w;
    const dw = (wn - wp) / (i === 0 || i === WAVE_COUNT - 1 ? 1 : 2);
    // Pierson-Moskowitz energy at this frequency
    const S = ((0.0081 * G * G) / w ** 5) * Math.exp(-0.74 * (G / (U * 1.03 * w)) ** 4);
    const c = Math.max(0, Math.cos((a - dir) * 0.72));
    // an old, low swell is always present
    const swell = i < 4 ? 0.055 : 0;
    waveAmp[i] = Math.sqrt(2 * S * dw) * c * 0.95 + swell;
  }
}

const TMP = { x: 0, y: 0, z: 0 };
function displace(x: number, z: number, t: number) {
  let dx = 0, dy = 0, dz = 0;
  for (let i = 0; i < WAVE_COUNT; i++) {
    const w = waveK[i], p = w.k * (w.dx * x + w.dz * z) - w.w * t, c = Math.cos(p) * waveAmp[i];
    dy += Math.sin(p) * waveAmp[i];
    dx += w.dx * c * waveChop.value;
    dz += w.dz * c * waveChop.value;
  }
  TMP.x = dx; TMP.y = dy; TMP.z = dz;
  return TMP;
}
/** Surface height at a world position. Gerstner waves slide points sideways, so two correction steps undo that. */
export function waveHeight(x: number, z: number, t: number) {
  let px = x, pz = z;
  for (let n = 0; n < 2; n++) { const d = displace(px, pz, t); px = x - d.x; pz = z - d.z; }
  return displace(px, pz, t).y;
}
export function significantHeight() { let e = 0; for (const a of waveAmp) e += (a * a) / 2; return 4 * Math.sqrt(e); }
export const _v = new Vector3();

export const WAVES_GLSL = /* glsl */ `
#define WAVES ${WAVE_COUNT}
uniform vec4 uWave[WAVES];uniform float uWaveAmp[WAVES];uniform float uChop;uniform float uTime;
// cell: size of the mesh or pixel here; waves too short to be drawn at that size fade out
vec3 waveOffset(vec2 p,float cell){
  vec3 o=vec3(0.);
  for(int i=0;i<WAVES;i++){vec4 w=uWave[i];float lam=6.2831853/w.w;float a=uWaveAmp[i]*smoothstep(2.2,5.,lam/cell);
    float ph=dot(w.xy,p)-w.z*uTime;float c=cos(ph)*a*uChop;o+=vec3(w.x/w.w*c,sin(ph)*a,w.y/w.w*c);}
  return o;
}
// slope in xy, folding (1 = flat, below 0 = breaking) in z, lost slope energy in w
vec4 waveSlope(vec2 p,float cell){
  vec2 s=vec2(0.);float jx=1.,jz=1.,jxz=0.,lost=0.;
  for(int i=0;i<WAVES;i++){vec4 w=uWave[i];float lam=6.2831853/w.w;float f=smoothstep(1.5,4.,lam/cell);float a=uWaveAmp[i];
    float ph=dot(w.xy,p)-w.z*uTime;float S=sin(ph)*a*f*uChop/w.w,C=cos(ph)*a*f;
    s+=w.xy*C;jx-=w.x*w.x*S;jz-=w.y*w.y*S;jxz-=w.x*w.y*S;lost+=(1.-f)*a*a*w.w*w.w*.5;}
  return vec4(s/vec2(max(jx,.35),max(jz,.35)),jx*jz-jxz*jxz,lost);
}`;
