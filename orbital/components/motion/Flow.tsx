'use client';
import { useEffect, useRef } from 'react'; import { lenisRef } from './Motion';
/** Sections follow one another in plain scroll. Each fades up out of black as it arrives and back into it as it leaves, and the page settles softly when it stops close to the start of one. */
export default function Flow({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const kids = [...root.current!.children] as HTMLElement[], desk = matchMedia('(min-width: 961px) and (pointer: fine)'); let id = 0, rest = 0, held = false;
    const paint = () => { id = 0; const vh = innerHeight, first = scrollY < 4; for (const k of kids) { const r = k.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const seen = Math.min((vh - r.top) / vh, r.bottom / vh), t = Math.min(1, Math.max(0, (seen - 0.08) / 0.7)), o = first && r.top < vh ? 1 : t * t * (3 - 2 * t); k.style.opacity = o > 0.995 ? '' : o.toFixed(3); } };
    const settle = () => { const l = lenisRef.current; if (!l || !desk.matches || held || l.isStopped || document.fullscreenElement) return; const near = kids.map((k) => k.getBoundingClientRect().top).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; if (Math.abs(near) > 3 && Math.abs(near) < innerHeight * 0.24) l.scrollTo(scrollY + near, { duration: 1, easing: (t) => 1 - Math.pow(1 - t, 3) }); };
    const on = () => { if (!id) id = requestAnimationFrame(paint); clearTimeout(rest); rest = window.setTimeout(settle, 170); }, down = () => { held = true; }, up = () => { held = false; };
    paint(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(id); clearTimeout(rest); removeEventListener('scroll', on); removeEventListener('resize', on); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); kids.forEach((k) => { k.style.opacity = ''; }); };
  }, []);
  return <div className="flow" ref={root}>{children}</div>;
}
