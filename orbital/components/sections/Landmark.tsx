import Link from 'next/link'; import Photo from '@/components/site/Photo'; import Icon from '@/components/site/Icon'; import { ORGS } from '@/lib/orgs'; import { IMG } from '@/lib/images'; import type { Mission } from '@/lib/missions';
/** One mission on one screen: the whole photograph on one side, the facts on the other. */
export default function Landmark({ m, flip }: { m: Mission; flip: boolean }) {
  const p = IMG[m.photo!];
  return (
    <article className="lm" id={m.id} data-org={m.org} data-flip={flip || undefined} aria-labelledby={`h-${m.id}`} style={{ '--r': (p.width / p.height).toFixed(4) } as React.CSSProperties}>
      <Photo id={m.photo!} sizes="(max-width: 960px) 100vw, 58vw" caption={m.caption} clip />
      <div className="lm-t"><p className="yr" aria-hidden>{m.year}</p><h2 className="t-l" id={`h-${m.id}`} data-split>{m.title.replace(/-(?=\d)/g, '-\u2060')}</h2><p className="when"><time>{m.date}</time>, {ORGS[m.org].name}</p><p className="lead" data-rise>{m.text}</p>
        {m.facts && <dl data-rise>{m.facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
        <div className="lm-go">{m.go && <Link className="btn" href={m.go[0]}>{m.go[1]}<Icon n="arrow" /></Link>}<a className="link" href={m.source} target="_blank" rel="noreferrer" aria-label={`${ORGS[m.org].name} source for ${m.title}`}>Source</a></div></div>
    </article>
  );
}
