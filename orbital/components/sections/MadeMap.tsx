'use client';
import { useState } from 'react'; import Link from 'next/link'; import Icon from '@/components/site/Icon'; import { LAND } from '@/lib/land'; import { MADE } from '@/lib/made'; import { CRAFTS } from '@/lib/crafts';
/** One machine on one screen: a map of where its parts come from, in the order they come together. */
export default function MadeMap({ n }: { n: number }) {
  const m = MADE[n], L = LAND[m.id], [on, setOn] = useState(0), p = m.places[on], W = 1000, H = L.h, z = Math.max(1, (H / W) * 1.5);
  const xy = m.places.map((q) => [Math.min(W - 34, Math.max(34, (q.lon - L.w) * L.c * L.u)), Math.min(H - 34, Math.max(34, (L.n - q.lat) * L.u))]), far = (i: number) => m.places[i].lon < L.w || m.places[i].lon > L.e || (m.id === 'jwst' && i === 7) || (m.id === 'juice' && i === m.places.length - 1);
  const k = (e: React.KeyboardEvent) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (on + d + m.places.length) % m.places.length; setOn(i); (e.currentTarget.querySelectorAll('button')[i] as HTMLElement | undefined)?.focus(); };
  return (
    <section className="made" data-long={m.places.length > 10 || undefined} id={m.id} data-org={CRAFTS[m.id].org} aria-labelledby={`made-${m.id}`}>
      <div className="made-h"><h2 className="t-l" id={`made-${m.id}`} data-split>{m.title}</h2><p className="lead soft">{m.lead}</p></div>
      <div className="made-m" style={{ '--r': (W / H).toFixed(4) } as React.CSSProperties}><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of where ${CRAFTS[m.id].name} is made. The list beside it has the same places.`}><path className="land" d={L.d} /><polyline className="way" points={xy.map((q, i) => (far(i) ? '' : q.map(Math.round).join(','))).filter(Boolean).join(' ')} />{xy.map(([x, y], i) => <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)})`} data-on={i === on} onClick={() => setOn(i)}><g transform={`scale(${z.toFixed(2)})`}><circle r="26" fill="transparent" /><circle className="pin" r={i === on ? 20 : 14} /><text textAnchor="middle" dy=".36em">{i + 1}</text>{far(i) && <path className="off" d={x < W / 2 ? 'M-22 0l-9 0m5-5l-5 5l5 5' : 'M22 0l9 0m-5-5l5 5l-5 5'} />}</g></g>)}</svg></div>
      <div className="made-d" aria-live="polite"><div key={on}><h3 className="t-s">{p.part}</h3><p className="who">{p.who}, {p.town}</p><p className="soft">{p.text} <a className="link" href={p.src[1]} target="_blank" rel="noreferrer">{p.src[0]}</a></p></div></div>
      <ol className="made-l" onKeyDown={k}>{m.places.map((q, i) => <li key={q.town + q.part}><button aria-pressed={i === on} onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}><i>{i + 1}</i><b>{q.part}</b><span>{q.town}</span></button><p className="soft phone-only">{q.who}. {q.text} <a className="link" href={q.src[1]} target="_blank" rel="noreferrer">{q.src[0]}</a></p></li>)}</ol>
      <div className="made-n small soft"><p>{m.note}</p><Link className="link" href={`/${CRAFTS[m.id].org}`}>More on {CRAFTS[m.id].name} <Icon n="arrow" /></Link></div>
    </section>
  );
}
