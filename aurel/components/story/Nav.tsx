'use client';
import { useEffect, useState } from 'react';
import { Launch } from './Launch';
const LINKS = [['yacht', 'Yacht'], ['interior', 'Interior'], ['engineering', 'Engineering'], ['finishes', 'Finishes'], ['destinations', 'Destinations'], ['specification', 'Specification']] as const;
export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open]);
  return (
    <header className="nav" data-open={open}>
      <a className="mark" href="#top" onClick={() => setOpen(false)}>AUREL</a>
      <button className="menu" type="button" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="links" aria-label="Main">{LINKS.map(([id, n]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{n}</a>)}<a href="#enquire" onClick={() => setOpen(false)}>Enquire</a></nav>
      <Launch className="btn btn-solid btn-small">Take the helm</Launch>
    </header>
  );
}
