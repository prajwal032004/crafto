'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger, SplitText);
export const lenisRef: { current: Lenis | null } = { current: null };
/** Smooth scrolling, and the page's scroll effects. Sections only carry data attributes: data-split, data-rise, data-clip, data-drift. */
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = new Lenis({ lerp: 0.11, anchors: true, allowNestedScroll: true }); lenisRef.current = l; l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenisRef.current = null; };
  }, []);
  useLayoutEffect(() => {
    lenisRef.current?.start(); lenisRef.current?.resize(); const mm = gsap.matchMedia(); let dead = false;
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const all = <T extends HTMLElement>(q: string) => gsap.utils.toArray<T>(q), splits: SplitText[] = [], below = (e: Element) => e.getBoundingClientRect().top > innerHeight * 0.9;
      for (const el of all('[data-rise]')) if (below(el)) gsap.from(el, { autoAlpha: 0, y: 26, duration: 1.2, ease: 'power3.out', delay: Number(el.dataset.rise || 0) * 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      for (const el of all('[data-clip]')) if (below(el)) gsap.fromTo(el, { clipPath: 'inset(16% 12% 16% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 38%', scrub: 0.6 } });
      for (const el of all('[data-drift]')) { const d = Number(el.dataset.drift); gsap.fromTo(el, { yPercent: d }, { yPercent: -d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); }
      document.fonts.ready.then(() => { if (dead) return; for (const el of all('[data-split]')) if (below(el)) splits.push(SplitText.create(el, { type: 'lines', aria: 'none', mask: 'lines', autoSplit: true, linesClass: 'ln-s', onSplit: (s) => gsap.from(s.lines, { yPercent: 112, duration: 1.3, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true } }) })); ScrollTrigger.refresh(); });
      return () => splits.forEach((s) => s.revert());
    });
    return () => { dead = true; mm.revert(); };
  }, [path]);
  return null;
}
