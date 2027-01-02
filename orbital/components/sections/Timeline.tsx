'use client';
import { useEffect, useRef } from 'react'; import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import Photo from '@/components/site/Photo'; import { ORGS } from '@/lib/orgs'; import { IMG } from '@/lib/images'; import type { Mission } from '@/lib/missions';
gsap.registerPlugin(ScrollTrigger);
/** Scrolls sideways on large screens and runs down the page on small ones. */
export default function Timeline({ items, head }: { items: Mission[]; head?: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLOListElement>(null), line = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia(); mm.add({ wide: '(min-width: 961px)', calm: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const { wide, calm } = ctx.conditions as { wide: boolean; calm: boolean }, el = root.current!, tr = track.current!; el.dataset.flat = String(wide && calm); if (!wide || calm) return;
      const len = () => tr.scrollWidth - innerWidth, tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, pin: true, start: 'top top', end: () => '+=' + len(), scrub: 0.5, invalidateOnRefresh: true, refreshPriority: 1 } }); tl.to(tr, { x: () => -len() }, 0).to(line.current, { scaleX: 1 }, 0);
      // Keyboard users: bring the focused item into view by scrolling the page to its place.
      const focus = (e: FocusEvent) => { const li = (e.target as HTMLElement).closest('li'), st = tl.scrollTrigger!; if (li) { el.scrollLeft = 0; scrollTo({ top: st.start + Math.min(len(), Math.max(0, li.offsetLeft - innerWidth * 0.3)) }); } }; tr.addEventListener('focusin', focus); return () => tr.removeEventListener('focusin', focus);
    }); return () => mm.revert();
  }, [items]);
  return (
    <div className="tl" ref={root}><div className="pin">{head}<ol className="track" ref={track}>{items.map((m) => <li key={m.id} style={{ '--w': m.photo ? (IMG[m.photo].width / IMG[m.photo].height).toFixed(3) : 1 } as React.CSSProperties}><span className="yr" aria-hidden>{m.year}</span>{m.photo && <Photo id={m.photo} sizes="(max-width: 960px) 100vw, 36vw" caption={m.caption} />}<h3 className="t-s">{m.title}</h3><p className="soft">{m.text}</p><p className="small" style={{ marginTop: 12 }}><time>{m.date}</time>, <a className="link" href={m.source} target="_blank" rel="noreferrer" aria-label={`${ORGS[m.org].name} source for ${m.title}`}>{ORGS[m.org].name}</a></p></li>)}</ol><div className="rule"><i ref={line} /></div></div></div>
  );
}
