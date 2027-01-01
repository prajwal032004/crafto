'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { BASE } from '@/lib/base';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { buildTrack, FINISH_VIEWS, LIGHT, sample, SCENES, type Track } from '@/lib/story';
import { finish } from '@/lib/finish';
import { rig, useStore } from '@/lib/store';

/** The one place where scrolling becomes camera, light, weather and copy. */
export function Conductor() {
  const veil = useRef<HTMLDivElement>(null), poster = useRef<HTMLDivElement>(null);
  const reduced = useStore((s) => s.reduced), mode = useStore((s) => s.mode), failed = useStore((s) => s.phase === 'failed'), lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    const els = SCENES.map((s) => document.getElementById(s.id)!), solids = [...document.querySelectorAll<HTMLElement>('[data-solid]')];
    let track: Track = buildTrack(SCENES.map((_, i) => i)), tops: number[] = [], unit = 1, shown = '', hops = 0, speed = 0, sunk = -1;
    const play = { t: scrollY / (innerHeight || 1) }, lead = 0.5, stage = () => document.querySelector<HTMLElement>('.stage');
    const measure = () => { unit = innerHeight || 1; tops = els.map((e) => (e.getBoundingClientRect().top + scrollY) / unit); track = buildTrack(tops); };

    const draw = (_: number, ms: number) => {
      if (useStore.getState().mode === 'sim') return;
      // the camera follows the page on a damped spring, so it never starts, stops or turns abruptly
      const goal = scrollY / unit, dt = Math.min(ms / 1000, 0.05);
      if (reduced || document.documentElement.dataset.film) play.t = goal; else { const w = 2 / 0.26, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = play.t - goal, k = (speed + w * d) * dt; speed = (speed - w * k) * e; play.t = goal + (d + k) * e; if (Math.abs(play.t - goal) < 2e-5) { play.t = goal; speed = 0; } }
      let t = play.t;
      // with reduced motion the camera holds still at each view and dissolves to the next
      let step = 0;
      if (reduced) { let k = track.keys[0]; track.keys.forEach((q, i) => { if (q <= t + 0.35) { k = q; step = i; } }); t = k + 0.001; }
      let shot = sample(track, t, rig) + step * 100;
      const f = els.findIndex((e) => e.id === 'finishes'), inFinish = t >= tops[f] - lead && t < tops[f + 1] - lead;
      if (inFinish) { Object.assign(rig, LIGHT[finish.light]); const v = FINISH_VIEWS[finish.view]; if (v) { Object.assign(rig, v); shot += 50; } }
      rig.shot = shot + hops * 10000;
      // the first opaque section slides over the picture, which sinks away behind it
      const over = solids[0] ? Math.min(1, Math.max(0, 1 - solids[0].getBoundingClientRect().top / unit)) : 0, st = stage();
      if (over !== sunk) { sunk = over; if (st) st.style.transform = over && over < 1 && !reduced ? `translate3d(0,${(-over * 16).toFixed(2)}%,0)` : ''; if (veil.current) veil.current.style.opacity = (over * 0.62).toFixed(3); }
      rig.active = !solids.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
      const bar = solids.some((s) => { const r = s.getBoundingClientRect(); return r.top < 70 && r.bottom > 0; }); document.documentElement.toggleAttribute('data-bar', bar);
      let now = SCENES[0].id; els.forEach((e, i) => { if (tops[i] <= play.t + 0.5) now = e.id; });
      if (now !== shown) { shown = now; document.documentElement.dataset.scene = now; poster.current?.querySelectorAll<HTMLImageElement>('img').forEach((m) => { const on = m.dataset.for === now; m.dataset.on = String(on); if (on && m.dataset.src && !m.src) m.src = m.dataset.src; }); }
    };

    const ctx = gsap.context(() => {
      // each block of copy has a place in its section: it rises in, holds, and leaves before the next arrives
      document.querySelectorAll<HTMLElement>('[data-beats]').forEach((sec) => {
        const beats = [...sec.querySelectorAll<HTMLElement>('[data-beat]')], len = Number(sec.dataset.beats), tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.5 } });
        tl.set({}, {}, len - 1);
        beats.forEach((b) => {
          const [a, z] = b.dataset.beat!.split(',').map(Number), y = reduced ? 0 : 1, parts = [...b.children];
          if (a > 0) tl.fromTo(b, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001 }, a).fromTo(parts, { opacity: 0, y: (i: number) => y * (44 - i * 12) }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.05, ease: 'power2.out' }, a);
          if (z < len - 1) tl.to(parts, { opacity: 0, y: -22 * y, duration: 0.18, stagger: 0.02, ease: 'power1.in' }, z - 0.2).to(b, { visibility: 'hidden', duration: 0.001 }, z);
        });
      });
      // copy fades out before its section slides away, so it never crosses the picture
      document.querySelectorAll<HTMLElement>('.scene .pin').forEach((p) => gsap.fromTo(p, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: p.parentElement, start: 'bottom bottom', end: 'bottom 62%', scrub: true } }));
      document.querySelectorAll<HTMLElement>('.scene:not([data-beats]) .pin').forEach((p) => gsap.fromTo(p.children, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top 40%', end: 'top top', scrub: true } }));
      const hero = document.querySelector('[data-hero]'); if (hero) gsap.to(hero, { autoAlpha: 0, y: reduced ? 0 : -50, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: '55% top', scrub: true } });
    });
    measure(); ScrollTrigger.addEventListener('refresh', measure); gsap.ticker.add(draw);

    // Lenis owns the wheel, GSAP owns the clock
    let l: Lenis | null = null; const raf = (t: number) => l?.raf(t * 1000);
    if (!reduced) { l = new Lenis({ autoRaf: false, lerp: 0.11, anchors: false }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0); } lenis.current = l;
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null; if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return; const to = document.getElementById(a.hash.slice(1)); if (!to) return; e.preventDefault(); history.replaceState(null, '', a.hash);
      const y = to.getBoundingClientRect().top + scrollY + (Number(to.dataset.land ?? 0) * innerHeight);
      // far jumps would race the camera through every room, so they cut instead
      const far = Math.abs(y - scrollY) > innerHeight * 2; const arrive = () => { to.tabIndex = -1; to.focus({ preventScroll: true }); };
      if (far || reduced) {
        const main = document.getElementById('main')!; gsap.killTweensOf(main);
        gsap.timeline().to(main, { opacity: 0, duration: 0.26, ease: 'power1.in' }).call(() => { if (l) l.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); ScrollTrigger.update(); ScrollTrigger.getAll().forEach((t) => { const w = t.getTween(); if (typeof w?.progress === 'function') w.progress(1); }); play.t = y / unit; speed = 0; hops++; arrive(); }).to(main, { opacity: 1, duration: 0.6, ease: 'power1.out', clearProps: 'opacity' }, '+=0.12');
      }
      else if (l) l.scrollTo(y, { duration: 1.2, onComplete: arrive }); else { scrollTo(0, y); arrive(); }
    };
    document.addEventListener('click', click); void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { document.removeEventListener('click', click); ScrollTrigger.removeEventListener('refresh', measure); gsap.ticker.remove(draw); gsap.ticker.remove(raf); l?.destroy(); lenis.current = null; ctx.revert(); };
  }, [reduced]);

  // the simulator takes the whole window; the page waits underneath exactly where it was left
  useEffect(() => {
    const sim = mode === 'sim', root = document.documentElement, page = document.getElementById('page'); root.classList.toggle('sim-open', sim); if (page) page.inert = sim;
    if (sim) { lenis.current?.stop(); } else lenis.current?.start();
    return () => { root.classList.remove('sim-open'); if (page) page.inert = false; };
  }, [mode]);

  return (
    <>
      <div className="posters" ref={poster} aria-hidden="true" data-keep={failed}>
        {SCENES.map((s, i) => <img key={s.id} alt="" data-for={s.id} data-on={i === 0} src={i === 0 ? `${BASE}/posters/${s.id}.webp` : undefined} data-src={`${BASE}/posters/${s.id}.webp`} fetchPriority={i === 0 ? 'high' : 'low'} />)}
      </div>
      <div className="scrim" aria-hidden="true" />
      <div className="veil" ref={veil} aria-hidden="true" />
    </>
  );
}
