'use client';
import { useState } from 'react'; import { IMG, type Photo } from '@/lib/images';
const ALL = Object.values(IMG) as Photo[], of = (p: Photo) => (/SpaceX/i.test(p.credit) ? 'SpaceX' : /ISRO|Jatan/i.test(p.credit) ? 'ISRO' : /^ESA/i.test(p.credit) ? 'ESA' : /JPL|STScI|Arizona|Visualization/.test(p.credit) ? 'NASA, worlds and stars' : 'NASA, people and machines'), G = ['ISRO', 'NASA, people and machines', 'NASA, worlds and stars', 'SpaceX', 'ESA'];
/** Every photograph with its credit, one group at a time. */
export default function Credits() {
  const [g, setG] = useState('ISRO'), list = ALL.filter((p) => of(p) === g);
  return (<><div className="partlist" role="group" aria-label="Show photographs by source">{G.map((n) => <button key={n} aria-pressed={n === g} onClick={() => setG(n)}>{n}</button>)}</div><div className="credits">{list.map((p) => <div className="credit" key={p.src}><span>{p.title}</span><span className="soft">{p.credit}, {p.licence.replace('NASA media, ', '')}</span><a className="link" href={p.page} target="_blank" rel="noreferrer" aria-label={`Source of ${p.title}`}>Source</a></div>)}</div></>);
}
