import Link from 'next/link'; import Flow from '@/components/motion/Flow'; import Tour from '@/components/three/Tour'; import Viewer from '@/components/three/Viewer'; import Photo from '@/components/site/Photo'; import Icon from '@/components/site/Icon'; import Log from './Log'; import { EsaParts, IsroParts, NasaParts, SpacexParts } from './OrgParts'; import { ORGS, ORG_LIST } from '@/lib/orgs'; import { CRAFTS, type OrgId } from '@/lib/crafts'; import { MISSIONS } from '@/lib/missions';
const PARTS = { isro: IsroParts, nasa: NasaParts, spacex: SpacexParts, esa: EsaParts };
export default function OrgPage({ id }: { id: OrgId }) {
  const o = ORGS[id], c = CRAFTS[o.craft], Parts = PARTS[id], next = ORGS[ORG_LIST[(ORG_LIST.indexOf(id) + 1) % 4]], log = o.milestones.map((m) => MISSIONS.find((x) => x.id === m)!);
  return (
    <div data-org={id}><Flow>
      <Tour org={id} />
      <section className="sec split"><div className="wrap"><Photo id={o.intro.photo} sizes="(max-width: 860px) 100vw, 40vw" clip /><div className="stack"><p className="soft">{o.full}</p><h2 className="t-l" data-split>{o.intro.title}</h2>{o.intro.body.map((b) => <p className="lead soft" key={b} data-rise>{b}</p>)}</div></div></section>
      <section className="inspect" aria-labelledby="inspect"><div className="wrap head"><h2 className="t-l" id="inspect" data-split>{o.inspect.title}</h2><p className="soft" style={{ maxWidth: '26em' }}>{o.inspect.text}</p></div><Viewer craft={o.craft} /><div className="wrap below"><p className="small soft measure">{c.model.note}</p><p className="small soft">Model by <a className="link" href={c.model.url} target="_blank" rel="noreferrer">{c.model.author}</a>, {c.model.licence}. <Link className="link" href={`/made#${o.craft}`}>Where it is made</Link></p></div></section>
      <Parts />
      {log.length > 0 && <section className="sec logsec"><div className="wrap"><h2 className="t-l" data-split>{o.milestonesTitle}</h2><Log items={log} /></div></section>}
      <section className="endcap"><div className="wrap"><h2 className="t-s">Official sources</h2><div className="srcs">{o.sources.map(([t, u]) => <a key={u} href={u} target="_blank" rel="noreferrer">{t} <Icon n="out" /></a>)}</div></div>
      <Link className="next" href={`/${next.id}`}><Photo id={next.photo} sizes="50vw" caption={false} /><div><p className="lead">Next</p><p className="t-xl" style={{ fontFamily: 'var(--head)', fontWeight: 500 }}>{next.name}</p></div></Link></section>
    </Flow></div>
  );
}
