'use client';
import { useState } from 'react'; import Image from 'next/image'; import { ORGS } from '@/lib/orgs'; import { IMG, type Photo } from '@/lib/images'; import type { Mission } from '@/lib/missions';
/** The list of missions beside the picture of whichever one is pointed at. */
export default function MissionIndex({ items }: { items: Mission[] }) {
  const [on, setOn] = useState(() => items.findIndex((m) => m.id === 'chandrayaan-3'));
  return (<nav aria-label="Missions on this page" className="mindex in">
    <div className="stagep" aria-hidden>{items.map((m, i) => { const p: Photo = IMG[m.photo!]; return <Image key={m.id} src={p.src} width={p.width} height={p.height} sizes="(max-width: 960px) 1px, 50vw" alt="" loading={i === on ? 'eager' : 'lazy'} data-on={i === on} />; })}</div>
    <ol>{items.map((m, i) => <li key={m.id}><a href={`#${m.id}`} data-on={i === on} data-org={m.org} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}><span>{m.year}</span><b>{m.title}</b><small>{ORGS[m.org].name}</small></a></li>)}</ol></nav>);
}
