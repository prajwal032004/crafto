import { create } from 'zustand';
import type { PresetName } from './world/env';

export type Tier = 'low' | 'medium' | 'high';
export type View = 'eye' | 'chase' | 'aerial' | 'cinematic';
export const HULLS = [
  { id: 'midnight', name: 'Midnight', hex: '#081329' }, { id: 'pearl', name: 'Pearl', hex: '#e3dfd6' }, { id: 'graphite', name: 'Graphite', hex: '#24272b' }, { id: 'racing', name: 'Racing green', hex: '#0d2a20' }, { id: 'oxblood', name: 'Oxblood', hex: '#3b0f12' },
] as const;
export const DECKS = [
  { id: 'fresh', name: 'Fresh teak', hex: '#ffffff' }, { id: 'silver', name: 'Silvered teak', hex: '#c4cbd0' }, { id: 'dark', name: 'Oiled teak', hex: '#a5795a' },
] as const;
export const VENEERS = [
  { id: 'walnut', name: 'Walnut', hex: '#ffffff', swatch: '#6a452b' }, { id: 'smoked', name: 'Smoked oak', hex: '#8a8078', swatch: '#3d332b' }, { id: 'honey', name: 'Honey oak', hex: '#ffd9a4', swatch: '#a8753f' },
] as const;
export const HIDES = [
  { id: 'saddle', name: 'Saddle', hex: '#8a5430' }, { id: 'bone', name: 'Bone', hex: '#c9bda6' }, { id: 'ink', name: 'Ink', hex: '#1d2634' }, { id: 'olive', name: 'Olive', hex: '#4a4a30' },
] as const;
export interface Look { hull: string; deck: string; veneer: string; hide: string }

export interface Hud { knots: number; heading: number; rpm: number; throttle: number; rudder: number; depth: number; wind: number; engine: boolean; aground: boolean; x: number; z: number; fps: number }

interface State {
  phase: 'loading' | 'ready' | 'failed'; progress: number; step: string; failure: string;
  mode: 'story' | 'sim'; tier: Tier | null; view: View; helm: boolean; paused: boolean; touch: boolean; reduced: boolean;
  prompt: string; toast: string; sound: boolean; weather: PresetName; look: Look; hud: Hud;
  set: (p: Partial<State>) => void;
}
export const useStore = create<State>((set) => ({
  phase: 'loading', progress: 0, step: 'Loading the yacht', failure: '', mode: 'story', tier: null, view: 'eye', helm: false, paused: false, touch: false, reduced: false, prompt: '', toast: '', sound: false, weather: 'clear',
  look: { hull: 'midnight', deck: 'fresh', veneer: 'walnut', hide: 'saddle' },
  hud: { knots: 0, heading: 0, rpm: 0, throttle: 0, rudder: 0, depth: 60, wind: 0, engine: false, aground: false, x: 0, z: 0, fps: 60 },
  set: (p) => set(p),
}));

/** Written by the scroll timeline every frame, read by the engine. Camera numbers are metres in the yacht's own space: x to starboard, y up, z towards the stern. */
export const rig = {
  px: -46, py: 7, pz: -62, tx: 0, ty: 6, tz: -2, fov: 34, aboard: 0,
  sunElev: 7, sunAz: 205, cloud: 0.4, haze: 0.38, wind: 4.4, windDir: 20, rain: 0, tropic: 0.3,
  knots: 9, turn: 0, xray: 0, cabin: 1, doors: 0, ev: 0, anchor: 0, active: true, shot: 0,
};
