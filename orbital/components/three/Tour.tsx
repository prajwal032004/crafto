'use client';
import { useEffect, useMemo, useRef } from 'react'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import LazyStage from './LazyStage'; import { ORGS } from '@/lib/orgs'; import type { OrgId } from '@/lib/crafts';
const HALF: [number, number, number] = [1.99, 0, -Math.PI / 2];
/** The opening of each organization page. One 3D scene stays in place while scrolling moves the camera from part to part. */
export default function Tour({ org }: { org: OrgId }) {
  const o = ORGS[org], root = useRef<HTMLElement>(null), progress = useRef(0), poses = useMemo(() => [o.hero.pose, ...o.tour.map((s) => s.pose)], [o]);
  useEffect(() => { const st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { progress.current = s.progress; }, onRefresh: (s) => { progress.current = s.progress; } }); return () => st.kill(); }, []);
  return (
    <section className="tour" ref={root}>
      <div className="sticky"><LazyStage craft={o.craft} poses={poses} progress={progress} orient={org === 'spacex' ? HALF : undefined} poster={`/img/hero-${org}.webp`} /></div>
      <div className="steps">
        <div className="step first"><div className="ohero"><h1><span className="up"><span>{o.name}</span></span></h1><p className="say in"><b>{o.hero.title}</b><span className="soft">{o.hero.text}</span></p></div></div>
        {o.tour.map((s) => <div className="step" key={s.title}><div><h2 className="t-m">{s.title}</h2><p style={{ color: '#c9d1dc' }}>{s.text}</p><dl className="specs">{s.facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div></div>)}
      </div>
    </section>
  );
}
