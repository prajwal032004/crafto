'use client';
import { useState } from 'react'; import { IMG } from '@/lib/images';
/** The source picture holds two views side by side; each half is laid over the other. */
export default function Compare() {
  const [x, setX] = useState(50), p = IMG['southern-ring'];
  return (
    <div className="compare" style={{ '--x': x } as React.CSSProperties}>
      {/* eslint-disable @next/next/no-img-element */}
      <img src={p.src} alt="Southern Ring Nebula in mid-infrared light, with two stars visible at its centre" style={{ width: '200%', left: '-100%' }} loading="lazy" /><div className="top"><img src={p.src} alt="The same nebula in near-infrared light, with a bright orange shell" style={{ width: '200%', left: 0 }} loading="lazy" /></div>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Compare near-infrared with mid-infrared" /><i className="bar2" /><span className="tag" style={{ left: 14 }}>Near-infrared, NIRCam</span><span className="tag" style={{ right: 14 }}>Mid-infrared, MIRI</span>
    </div>
  );
}
