'use client';
import { useEffect, useState } from 'react';
/** A thin scale at the edge of the page that shows which mission is on screen and jumps to any other. */
export default function YearRail({ items }: { items: { id: string; year: string; title: string }[] }) {
  const [on, setOn] = useState(-1);
  useEffect(() => { let id = 0; const f = () => { id = 0; let n = -1; items.forEach((m, i) => { const e = document.getElementById(m.id); if (e && e.getBoundingClientRect().top < innerHeight * 0.5) n = i; }); const end = document.getElementById('record'); if (end && end.getBoundingClientRect().top < innerHeight * 0.5) n = -1; setOn(n); }, q = () => { if (!id) id = requestAnimationFrame(f); }; f(); addEventListener('scroll', q, { passive: true }); return () => { removeEventListener('scroll', q); cancelAnimationFrame(id); }; }, [items]);
  return <nav className="rail-y" data-on={on >= 0} aria-label="Missions by year"><ol>{items.map((m, i) => <li key={m.id}><a href={`#${m.id}`} aria-current={i === on ? 'true' : undefined} tabIndex={on >= 0 ? 0 : -1}><span>{m.year}, {m.title}</span></a></li>)}</ol></nav>;
}
