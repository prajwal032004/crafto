'use client';
import { BASE } from '@/lib/base';
import dynamic from 'next/dynamic'; import Link from 'next/link'; import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '@/components/site/Icon'; import Safe from '@/components/three/Safe'; import { disc } from '@/lib/disc'; import { hasGpu, isLite, saveData, whenEngaged } from '@/lib/device';
const Earth = dynamic(() => import('@/components/three/EarthScene'), { ssr: false });
const L = ['Beyond', 'the limits', 'of Earth.'];
export default function Hero() {
  const [mode, setMode] = useState<'wait' | 'full' | 'lite' | 'still'>('wait'), [ready, setReady] = useState(false), [p, setP] = useState(0), [box, setBox] = useState<[number, number] | null>(null), root = useRef<HTMLElement>(null);
  const done = useCallback(() => { setP(100); setReady(true); }, []);
  useEffect(() => {
    const el = root.current!, size = () => setBox([el.clientWidth, el.clientHeight]); size(); const ro = new ResizeObserver(size); ro.observe(el);
    if (!hasGpu() || saveData()) { setMode('still'); setReady(true); return () => ro.disconnect(); }
    const lite = isLite(), s = lite ? '-sm' : '', ctl = new AbortController(); let got = 0; const size0 = lite ? 565e3 : 2196e3;
    // Read the textures as a stream for honest progress; the scene then takes them from the browser cache.
    const load = () => Promise.all([`${BASE}/tex/earth-day${s}.webp`, `${BASE}/tex/earth-maps${s}.webp`].map(async (u) => { const r = await fetch(u, { signal: ctl.signal }), rd = r.body!.getReader(); for (;;) { const { done: end, value } = await rd.read(); if (end) break; got += value.length; setP(Math.min(96, Math.round((got / size0) * 96))); } })).catch(() => {}).finally(() => { if (!ctl.signal.aborted) setMode(lite ? 'lite' : 'full'); });
    const cancel = lite ? whenEngaged(load) : void load();
    return () => { cancel?.(); ctl.abort(); ro.disconnect(); };
  }, []);
  const d = box && disc(...box), calm = mode === 'still';
  return (
    <section className="hero" ref={root} aria-label="Introduction">
      <div className="still" data-on={!ready || calm} aria-hidden />
      {calm && <Image src="/img/poster-earth.webp" alt="" fill sizes="100vw" style={{ objectFit: 'cover', objectPosition: '75% 50%' }} />}
      {(mode === 'full' || mode === 'lite') && <div className="scene" data-on={ready}><Safe onFail={() => { setMode('still'); setReady(true); }}><Earth lite={mode === 'lite'} onReady={done} /></Safe></div>}
      {d && <svg className="arc" style={{ opacity: ready ? 0 : 1 }} aria-hidden><circle cx={d.x} cy={d.y} r={d.r} fill="none" stroke="#8fbaff" strokeWidth="1.5" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - p} transform={`rotate(-205 ${d.x} ${d.y})`} style={{ transition: 'stroke-dashoffset .5s linear' }} /></svg>}
      <p className="load" style={{ opacity: ready ? 0 : 1 }} aria-hidden={ready}>Loading Earth, {p}%</p>
      <div className="copy">
        <h1 className="t-xl">{L.map((t, i) => <span className="up" key={t} style={{ '--i': i } as React.CSSProperties}><span>{t}</span></span>)}</h1>
        <div className="foot">
          <p className="lead in">Discover the spacecraft, technology and missions transforming our understanding of the universe.</p>
          <div className="cta in" style={{ '--i': 1 } as React.CSSProperties}><Link className="btn main" href="/exploration">Explore the universe <Icon n="arrow" /></Link><Link className="btn" href="/missions">Discover our missions <Icon n="arrow" /></Link></div>
          <a className="down in" href="#frontier" style={{ '--i': 2 } as React.CSSProperties}>Scroll <i /></a>
        </div>
      </div>
    </section>
  );
}
