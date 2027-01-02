'use client';
import { useRef, useState } from 'react'; import Link from 'next/link'; import Viewer from '@/components/three/Viewer'; import Icon from '@/components/site/Icon'; import { CRAFTS, CRAFT_LIST, type CraftId } from '@/lib/crafts';
/** One large viewer at a time, so only the chosen spacecraft is ever downloaded. */
export default function Collection({ first = 'falcon9', head }: { first?: CraftId; head?: React.ReactNode }) {
  const [id, setId] = useState<CraftId>(first), c = CRAFTS[id], tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const key = (e: React.KeyboardEvent) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = CRAFT_LIST[(CRAFT_LIST.indexOf(id) + d + 4) % 4]; setId(n); tabs.current[n]?.focus(); };
  return (<div className="collect">
    {head && <div className="wrap collect-h">{head}</div>}
    <div className="wrap"><div className="picker" role="tablist" aria-label="Spacecraft" onKeyDown={key}>{CRAFT_LIST.map((k) => <button key={k} ref={(e) => { tabs.current[k] = e; }} role="tab" id={`tab-${k}`} aria-selected={k === id} aria-controls="craft-panel" tabIndex={k === id ? 0 : -1} onClick={() => setId(k)}><b>{CRAFTS[k].name}</b><small>{CRAFTS[k].orgName}, {CRAFTS[k].kind.toLowerCase()}</small></button>)}</div></div>
    <div className="coll" role="tabpanel" id="craft-panel" aria-labelledby={`tab-${id}`}>
      <div className="coll-v"><Viewer key={id} craft={id} list={false} /></div>
      <aside><div className="stack"><h3 className="t-m">{c.lead}</h3><p className="soft">{c.text}</p></div>
        <div className="stack"><dl className="specs">{c.specs.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl><p className="small soft">Figures from <a className="link" href={c.source[1]} target="_blank" rel="noreferrer">{c.source[0]}</a></p><div><Link className="btn" href={`/${c.org}`}>More on {c.name} <Icon n="arrow" /></Link></div></div>
      </aside>
    </div>
  </div>);
}
