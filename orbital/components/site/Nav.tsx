'use client';
import Image from 'next/image'; import Link from 'next/link'; import { usePathname } from 'next/navigation'; import { useEffect, useRef, useState } from 'react'; import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { lenisRef } from '@/components/motion/Motion'; import Icon from './Icon'; import { ORGS, ORG_LIST } from '@/lib/orgs'; import { CRAFTS, CRAFT_LIST } from '@/lib/crafts'; import { IMG, type PhotoId } from '@/lib/images';
type Sub = { href: string; name: string; text: string; img: string; w: number; h: number };
const pic = (id: PhotoId) => ({ img: IMG[id].src, w: IMG[id].width, h: IMG[id].height }), still = (id: string) => ({ img: `/img/craft-${id}.webp`, w: 1400, h: 1120 });
const ITEMS: { href: string; name: string; sub?: Sub[] }[] = [
  { href: '/', name: 'Home' },
  { href: '/exploration', name: 'Exploration', sub: ORG_LIST.map((o) => ({ href: `/${o}`, name: ORGS[o].name, text: ORGS[o].line, ...pic(ORGS[o].photo) })) },
  { href: '/spacecraft', name: 'Spacecraft', sub: [...CRAFT_LIST.map((c) => ({ href: `/${CRAFTS[c].org}#inspect`, name: CRAFTS[c].name, text: CRAFTS[c].kind, ...still(c) })), { href: '/made', name: 'Where they are made', text: 'The factories, test stands and pads', ...pic('webb-layers') }] },
  { href: '/missions', name: 'Missions', sub: [{ href: '/missions', name: 'Landmarks', text: 'The flights that changed things', ...pic('f9-droneship') }, { href: '/missions#record', name: 'The full record', text: 'Every date, with its source', ...pic('isro-dusk') }, { href: '/chandrayaan-3', name: 'Chandrayaan-3', text: 'India’s flight to the Moon, day by day', ...pic('vikram') }, { href: '/launch', name: 'Launch simulator', text: 'Fly PSLV or Falcon 9 yourself', ...pic('f9-liftoff') }] },
  { href: '/about', name: 'About' },
];
const EASE = [0.19, 1, 0.22, 1] as const;
export default function Nav() {
  const path = usePathname().replace(/(.)\/$/, '$1'), [open, setOpen] = useState(false), [solid, setSolid] = useState(false), [tab, setTab] = useState<number | null>(null), [hot, setHot] = useState<number | null>(null);
  const calm = useReducedMotion(), box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), dot = useRef<SVGGElement>(null), timer = useRef(0), head = useRef<HTMLElement>(null);
  const at = ITEMS.findIndex((i) => i.href === path || (i.href !== '/' && i.sub?.some((s) => s.href.split('#')[0] === path))), line = hot ?? at, sub = tab === null ? null : ITEMS[tab].sub!;
  const [was, setWas] = useState(path); if (was !== path) { setWas(path); setOpen(false); setTab(null); setHot(null); }
  // The small planet in the logo travels round its orbit as the page is read.
  useEffect(() => { let y = scrollY; const f = () => { const n = scrollY, max = document.documentElement.scrollHeight - innerHeight, q = max > 0 ? n / max : 0; setSolid(n > 40); if (Math.abs(n - y) > 6) { setTab(null); y = n; } dot.current?.setAttribute('transform', `rotate(${q * 360} 14 14)`); head.current?.style.setProperty('--read', q.toFixed(4)); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [path]);
  const enter = (i: number) => { setHot(i); clearTimeout(timer.current); timer.current = window.setTimeout(() => { setTab(ITEMS[i].sub ? i : null); }, tab === null ? 130 : 40); }, leave = () => { setHot(null); clearTimeout(timer.current); timer.current = window.setTimeout(() => setTab(null), 220); };
  const keys = (e: React.KeyboardEvent, i: number) => { if (e.key === 'ArrowDown' && ITEMS[i].sub) { e.preventDefault(); setTab(i); setTimeout(() => head.current?.querySelector<HTMLElement>('.drop a')?.focus(), 60); } };
  useEffect(() => { if (tab === null) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setTab(null); head.current?.querySelectorAll<HTMLElement>('.bar-list > li > a')[tab]?.focus(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [tab]);
  useEffect(() => {
    if (!open) return; lenisRef.current?.stop(); const o = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; box.current?.querySelector('a')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } if (e.key === 'Tab' && box.current) { const f = [btn.current!, ...box.current.querySelectorAll<HTMLElement>('a')], i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
    const wide = matchMedia('(min-width: 961px)'), shut = () => wide.matches && setOpen(false); wide.addEventListener('change', shut); addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); wide.removeEventListener('change', shut); document.documentElement.style.overflow = o; lenisRef.current?.start(); };
  }, [open]);
  return (<>
    <header ref={head} className="nav" data-solid={solid && !open} data-drop={tab !== null} onPointerLeave={leave} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTab(null); }}>
      <div className="bar-in">
        <Link href="/" className="logo" aria-label="ORBITAL, home"><svg viewBox="0 0 28 28" width="28" height="28" aria-hidden><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" opacity=".38" /><circle cx="14" cy="14" r="4" fill="currentColor" /><g ref={dot}><circle cx="14" cy="3" r="2.6" fill="var(--blue)" /></g></svg>ORBITAL</Link>
        <nav aria-label="Main"><ul className="bar-list">{ITEMS.map((t, i) => <li key={t.href} onPointerEnter={(e) => e.pointerType !== 'touch' && enter(i)}><Link href={t.href} data-on={i === line} aria-current={t.href === path ? 'page' : undefined} aria-haspopup={t.sub ? 'true' : undefined} aria-expanded={t.sub ? tab === i : undefined} onKeyDown={(e) => keys(e, i)}><span className="roll" data-t={t.name}><span>{t.name}</span></span>{i === line && <motion.i layoutId="navline" transition={{ duration: calm ? 0 : 0.5, ease: EASE }} />}</Link></li>)}</ul></nav>
        <Link href="/launch" className="go-launch" onPointerEnter={() => { setHot(null); setTab(null); }}><span>Launch</span><Icon n="arrow" /></Link>
        <button ref={btn} className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <AnimatePresence>{sub && <motion.div className="drop" onPointerEnter={() => clearTimeout(timer.current)} initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: calm ? 0 : 0.3, ease: [0.4, 0, 1, 1] } }} transition={{ duration: calm ? 0 : 0.6, ease: EASE }}>
        <motion.ul key={tab} style={{ '--n': sub.length } as React.CSSProperties} initial={calm ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>{sub.map((s) => <li key={s.name}><Link href={s.href} onClick={() => setTab(null)}><span className="tile"><Image src={s.img} width={s.w} height={s.h} sizes="24vw" loading="eager" alt="" /></span><b>{s.name}</b><small>{s.text}</small></Link></li>)}</motion.ul>
      </motion.div>}</AnimatePresence>
    </header>
    <div className="veil" data-on={tab !== null} aria-hidden />
    <AnimatePresence>{open && (
      <motion.div ref={box} id="menu" className="menu" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: calm ? 0 : 0.8, ease: EASE }}>
        <nav aria-label="Menu">{[...ITEMS, { href: '/launch', name: 'Launch' }].map((t, i) => <div className="mask" key={t.href}><motion.div initial={{ y: calm ? 0 : '105%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.12 + i * 0.05 }}><Link className="big" href={t.href} data-on={i === at} onClick={() => t.href === path && setOpen(false)}>{t.name}</Link></motion.div></div>)}</nav>
        <div className="orgs">{ORG_LIST.map((o) => <Link key={o} href={`/${o}`}>{ORGS[o].name}</Link>)}<Link href="/chandrayaan-3">Chandrayaan-3</Link><Link href="/made">Where they are made</Link></div>
      </motion.div>)}</AnimatePresence>
  </>);
}
