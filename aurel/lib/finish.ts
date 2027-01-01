import { rig, useStore, type Look } from './store';
import { getWorld } from './engine/current';
import type { FINISH_VIEWS, LIGHT } from './story';

/** What the finishes section is showing. Plain values, read every frame by the scroll conductor. */
export const finish: { view: keyof typeof FINISH_VIEWS; light: keyof typeof LIGHT } = { view: 'outside', light: 'midday' };
export function showView(v: typeof finish.view) { finish.view = v; }
export function showLight(l: typeof finish.light) { finish.light = l; }
export function choose(part: keyof Look, id: string) { const s = useStore.getState(), look = { ...s.look, [part]: id }; s.set({ look }); getWorld()?.look(look); }
export { rig };
