import * as THREE from 'three';

/** Short wind waves as a repeating slope map, made by an inverse FFT of a random sea. RG slope, B height, A slope energy (so distance keeps its glitter). */
export function makeRippleMap(N = 256) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const re = [new Float32Array(N * N), new Float32Array(N * N)], im = [new Float32Array(N * N), new Float32Array(N * N)];
  const hr = new Float32Array(N * N), hi = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const kx = x < N / 2 ? x : x - N, ky = y < N / 2 ? y : y - N, k = Math.hypot(kx, ky), i = y * N + x;
    if (k < 1.5 || k > N * 0.42) continue;
    const ang = Math.atan2(kx, ky), spread = 0.28 + Math.pow(Math.abs(Math.cos(ang * 0.5)), 3);
    const amp = Math.pow(k, -2.05) * Math.exp(-((1.9 / k) ** 2)) * Math.exp(-((k / (N * 0.3)) ** 2)) * spread;
    hr[i] = gauss() * amp; hi[i] = gauss() * amp;
  }
  // slope x + i * slope y packed in one transform; height in another
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const kx = x < N / 2 ? x : x - N, ky = y < N / 2 ? y : y - N, i = y * N + x, j = ((N - y) % N) * N + ((N - x) % N);
    const Hr = hr[i] + hr[j], Hi = hi[i] - hi[j]; // hermitian
    re[0][i] = Hr; im[0][i] = Hi;
    const sxr = -Hi * kx, sxi = Hr * kx, syr = -Hi * ky, syi = Hr * ky;
    re[1][i] = sxr - syi; im[1][i] = sxi + syr;
  }
  for (let t = 0; t < 2; t++) fft2(re[t], im[t], N);
  let m = 0; for (let i = 0; i < N * N; i++) m += re[1][i] ** 2 + im[1][i] ** 2;
  let hm = 0; for (let i = 0; i < N * N; i++) hm += re[0][i] ** 2;
  const s = 1 / Math.sqrt(m / (N * N)), hs = 1 / Math.sqrt(hm / (N * N));
  const d = new Uint16Array(N * N * 4), H = THREE.DataUtils.toHalfFloat;
  for (let i = 0; i < N * N; i++) { const a = re[1][i] * s, b = im[1][i] * s; d[i * 4] = H(a); d[i * 4 + 1] = H(b); d[i * 4 + 2] = H(re[0][i] * hs); d[i * 4 + 3] = H(a * a + b * b); }
  const tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  return tex;
}
function fft2(re: Float32Array, im: Float32Array, N: number) {
  const r = new Float32Array(N), m = new Float32Array(N);
  for (let y = 0; y < N; y++) { const o = y * N; r.set(re.subarray(o, o + N)); m.set(im.subarray(o, o + N)); fft(r, m); re.set(r, o); im.set(m, o); }
  for (let x = 0; x < N; x++) { for (let y = 0; y < N; y++) { r[y] = re[y * N + x]; m[y] = im[y * N + x]; } fft(r, m); for (let y = 0; y < N; y++) { re[y * N + x] = r[y]; im[y * N + x] = m[y]; } }
}
function fft(re: Float32Array, im: Float32Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) {
      const u = i + j, v = u + len / 2, xr = re[v] * cr - im[v] * ci, xi = re[v] * ci + im[v] * cr;
      re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
