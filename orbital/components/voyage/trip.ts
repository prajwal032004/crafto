import * as THREE from 'three'; import type { Sound } from '../launch/effects'; import { CHAPTERS } from '@/lib/voyage';
/** The shared, mutable state of the journey: which chapter, how far through, and how the visitor is looking. */
export type Trip = { ch: number; p: number; play: boolean; rate: number; az: number; el: number; zoom: number; view: number; lite: boolean; calm: boolean; cut: number; ao: boolean; begun: boolean };
export const freshTrip = (): Trip => ({ ch: 0, p: 0, play: false, rate: 1, az: 0, el: 0, zoom: 1, view: 0, lite: false, calm: false, cut: 0, ao: true, begun: false });
export type Ref<T> = { current: T }; export type StageProps = { trip: Ref<Trip>; sound: Sound; lite: boolean; onReady: () => void };
export const here = (t: Trip) => CHAPTERS[t.ch];
export const color = (x: string) => new THREE.Color(x);
/** Sets lens and clipping and writes the picture's ray frame into a full-screen sky shader. */
export function lens(c: THREE.PerspectiveCamera, fov: number, near: number, far: number, u?: Record<string, THREE.IUniform>) { c.fov = fov; c.near = near; c.far = far; c.updateProjectionMatrix(); c.updateMatrixWorld(); if (u) { u.cam.value.setFromMatrix4(c.matrixWorld); const ty = Math.tan((fov * Math.PI) / 360); u.tan.value.set(ty * c.aspect, ty); } }
/** Turns a fixed site frame (up n, heading h) round the body by an angle, and gives the sun in the moved frame. */
export function frame(n: THREE.Vector3, h: THREE.Vector3, sun: THREE.Vector3, th: number, M: THREE.Matrix3, out: THREE.Vector3) { const up = n.clone().multiplyScalar(Math.cos(th)).addScaledVector(h, Math.sin(th)), dn = h.clone().multiplyScalar(Math.cos(th)).addScaledVector(n, -Math.sin(th)), sd = new THREE.Vector3().crossVectors(dn, up); M.set(dn.x, up.x, sd.x, dn.y, up.y, sd.y, dn.z, up.z, sd.z); out.set(sun.dot(dn), sun.dot(up), sun.dot(sd)); }
export const site = (la: number, lo: number, head: number) => { const r = Math.PI / 180, n = new THREE.Vector3(Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r), Math.cos(la * r) * Math.cos(lo * r)), e = new THREE.Vector3(Math.cos(lo * r), 0, -Math.sin(lo * r)), N = new THREE.Vector3().crossVectors(n, e), h = e.clone().multiplyScalar(Math.sin(head * r)).addScaledVector(N, Math.cos(head * r)).normalize(); return { n, h, side: new THREE.Vector3().crossVectors(h, n) }; };
export const inSite = (s: ReturnType<typeof site>, v: THREE.Vector3) => new THREE.Vector3().addScaledVector(s.h, v.x).addScaledVector(s.n, v.y).addScaledVector(s.side, v.z).normalize();
