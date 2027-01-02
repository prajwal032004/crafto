import { start, ROCKETS, type Sim } from '@/lib/flight';
export type RocketId = 'pslv' | 'falcon9'; export type Cam = 'chase' | 'pad' | 'onboard' | 'part' | 'globe';
/** The state shared by the controls and the 3D scene. The scene advances it every frame. */
export type Game = { sim: Sim; mode: 'prep' | 'count' | 'hold' | 'fly'; clock: number; warp: number; paused: boolean; cam: Cam; az: number; el: number; zoom: number; steer: number; seen: number; orbitAt: number; laps: number; relAt: number; downAt: number; lite: boolean; calm: boolean; /** the spent part still on its way down, if there is one */ part: { name: string; alt: number; v: number; wet: boolean } | null; /** the camera is far enough out to see the whole Earth */ wide: boolean };
export const COUNT = 15;
export const fresh = (id: RocketId, lite = false, calm = false): Game => ({ sim: start(ROCKETS[id]), mode: 'prep', clock: -COUNT, warp: 1, paused: false, cam: 'chase', az: id === 'pslv' ? -0.72 : -0.78, el: 0.06, zoom: 1, steer: 0, seen: 0, orbitAt: 0, laps: 0, relAt: 0, downAt: 0, lite, calm, part: null, wide: false });
