import Link from 'next/link'; import Photo from '@/components/site/Photo'; import Icon from '@/components/site/Icon'; import { IMG } from '@/lib/images'; import { ORGS, ORG_LIST } from '@/lib/orgs';
export default function Partners() {
  return <>{ORG_LIST.map((id, i) => { const o = ORGS[id]; return (
    <article className="band" key={id} id={`org-${id}`} data-org={id} data-side={i % 2 ? 'right' : 'left'}>
      <div className="pic" style={{ '--r': (IMG[o.photo].width / IMG[o.photo].height).toFixed(4) } as React.CSSProperties}><Photo id={o.photo} sizes="100vw" over /></div><div className="shade" />
      <div className="body"><div><h3 data-split>{o.name}</h3></div><div className="stack"><p className="t-s measure" style={{ fontFamily: 'var(--head)' }} data-rise>{o.line}</p><p className="measure" data-rise style={{ color: '#c4ccd8' }}>{o.summary}</p></div>
        <dl className="facts" data-rise>{o.highlights.map(([a, b]) => <div key={b}><dt>{a}</dt><dd>{b}</dd></div>)}</dl><div data-rise><Link className="btn" href={`/${id}`} aria-label={`Explore ${o.name}`}>Explore <Icon n="arrow" /></Link></div></div>
    </article>); })}</>;
}
