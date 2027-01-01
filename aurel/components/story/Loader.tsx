'use client';
import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { useStore } from '@/lib/store';

/** A thin bar over the hero picture. The page can be read and scrolled while the 3D is prepared. */
export function Loader() {
  const phase = useStore((s) => s.phase), built = useStore((s) => s.progress), step = useStore((s) => s.step), { progress } = useProgress(), [gone, setGone] = useState(false);
  useEffect(() => { document.documentElement.dataset.phase = phase; if (phase === 'ready') { const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t); } setGone(false); }, [phase]);
  if (gone) return null; const p = phase === 'ready' ? 1 : Math.max(built, (progress / 100) * 0.38);
  if (phase === 'failed') return <div className="loader" role="status"><p>This device can’t run the 3D version, so you’re seeing still pictures instead.</p><button className="btn btn-line" onClick={() => setGone(true)}>Close</button></div>;
  return <div className="loader" role="status" data-done={phase === 'ready'}><p>{phase === 'ready' ? 'Ready' : step}</p><div className="bar" role="progressbar" aria-label="Loading the yacht" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}><i style={{ transform: `scaleX(${p})` }} /></div></div>;
}
