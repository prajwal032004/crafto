'use client';
import { useState } from 'react';
import { choose, finish, showLight, showView } from '@/lib/finish';
import { DECKS, HIDES, HULLS, useStore, VENEERS, type Look } from '@/lib/store';

const DECK_SWATCH: Record<string, string> = { fresh: '#b98e5f', silver: '#a9a69f', dark: '#77502f' };
const GROUPS: { part: keyof Look; title: string; view: 'outside' | 'inside'; options: readonly { id: string; name: string; hex: string; swatch?: string }[] }[] = [
  { part: 'hull', title: 'Hull', view: 'outside', options: HULLS }, { part: 'deck', title: 'Deck', view: 'outside', options: DECKS.map((d) => ({ ...d, swatch: DECK_SWATCH[d.id] })) },
  { part: 'veneer', title: 'Joinery', view: 'inside', options: VENEERS }, { part: 'hide', title: 'Leather', view: 'inside', options: HIDES },
];

export function Finishes() {
  const look = useStore((s) => s.look), [view, setView] = useState(finish.view), [light, setLight] = useState(finish.light);
  const still = useStore((s) => s.phase === 'failed');
  const go = (v: typeof view) => { setView(v); showView(v); };
  return (
    <form className="panel" onSubmit={(e) => e.preventDefault()}>
      {still && <p className="fps">The picture can’t change on this device. Your picks still go with an enquiry.</p>}
      <fieldset className="seg"><legend className="sr">View</legend>{([['outside', 'Outside'], ['inside', 'Lounge']] as const).map(([id, n]) => <label key={id}><input type="radio" name="view" checked={view === id} onChange={() => go(id)} /><span>{n}</span></label>)}</fieldset>
      {GROUPS.map((g) => { const on = g.options.find((o) => o.id === look[g.part])!; return (
        <fieldset key={g.part} className="swatches"><legend>{g.title}<b>{on.name}</b></legend><div>
          {g.options.map((o) => <label key={o.id} title={o.name}><input type="radio" name={g.part} checked={look[g.part] === o.id} onChange={() => { choose(g.part, o.id); go(g.view); }} /><i style={{ background: o.swatch ?? o.hex }} /><span className="sr">{o.name}</span></label>)}
        </div></fieldset>); })}
      <fieldset className="seg"><legend className="sr">Time of day</legend>{([['midday', 'Midday'], ['evening', 'Evening'], ['dusk', 'Dusk']] as const).map(([id, n]) => <label key={id}><input type="radio" name="light" checked={light === id} onChange={() => { setLight(id); showLight(id); }} /><span>{n}</span></label>)}</fieldset>
      <a className="btn btn-line" href="#enquire">Enquire about this finish</a>
    </form>
  );
}
