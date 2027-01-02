'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LazyStage from './LazyStage'; import Icon from '@/components/site/Icon'; import { CRAFTS, type CraftId } from '@/lib/crafts'; import { lenisRef } from '@/components/motion/Motion'; import type { StageApi } from '@/lib/stage';
type S = 'idle' | 'ask' | 'loading' | 'ready' | 'still';
/** The interactive inspector: drag, zoom, markers, component highlighting, auto-rotation, reset and full screen. */
export default function Viewer({ craft, list = true }: { craft: CraftId; list?: boolean }) {
  const c = CRAFTS[craft], [sel, setSel] = useState<string | null>(null), [over, setOver] = useState<string | null>(null), [spin, setSpin] = useState(true), [full, setFull] = useState(false), [st, setSt] = useState<S>('idle'), [p, setP] = useState(0), [start, setStart] = useState(false), [touched, setTouched] = useState(false), [coarse, setCoarse] = useState(false);
  const root = useRef<HTMLDivElement>(null), api = useRef<StageApi | null>(null), els = useRef<Record<string, HTMLElement | null>>({});
  const poses = useMemo(() => [c.home], [c]), spot = c.spots.find((s) => s.id === sel) ?? null, live = st === 'ready';
  useEffect(() => setCoarse(matchMedia('(pointer: coarse)').matches), []);
  const pick = useCallback((id: string | null) => { if (!id) { setSel(null); return; } if (!c.spots.some((s) => s.id === id)) return; setSel(id); setSpin(false); setTouched(true); }, [c]);
  const reset = () => { if (sel) setSel(null); else api.current?.reset(); };
  const toggle = async () => { const el = root.current!; if (document.fullscreenElement) { await document.exitFullscreen(); return; } if (full) { setFull(false); return; } try { await el.requestFullscreen(); } catch { setFull(true); } };
  const [native, setNative] = useState(false), big = full || native;
  useEffect(() => { const f = () => setNative(document.fullscreenElement === root.current); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  useEffect(() => { if (!big) return; lenisRef.current?.stop(); const o = document.documentElement.style.overflow; if (full) document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = o; lenisRef.current?.start(); }; }, [big, full]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; if (sel) setSel(null); else if (full) setFull(false); }; if (sel || full) addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [sel, full]);
  // Pinch on a trackpad, or Ctrl and wheel, zooms. A plain wheel keeps scrolling the page.
  useEffect(() => { const el = root.current!, f = (e: WheelEvent) => { if (!live || (!e.ctrlKey && !e.metaKey)) return; e.preventDefault(); setTouched(true); api.current?.zoom(Math.exp(e.deltaY * 0.004)); }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, [live]);
  const keys = (e: React.KeyboardEvent) => { const t = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.18], ArrowDown: [0, 0.18] }[e.key]; if (t) { e.preventDefault(); setSpin(false); api.current?.turn(t[0], t[1]); } else if (e.key === '+' || e.key === '=') api.current?.zoom(0.8); else if (e.key === '-') api.current?.zoom(1.25); };
  return (<>
    <div ref={root} className={`viewer${full ? ' full' : ''}`} data-open={!!spot} data-state={st} data-lenis-prevent={big || undefined} onPointerDown={(e) => { if ((e.target as HTMLElement).tagName === 'CANVAS') { setTouched(true); setSpin(false); } }}>
      <div role="group" tabIndex={live ? 0 : -1} aria-label={`${c.full}, interactive 3D model. Use the arrow keys to turn it, plus and minus to zoom.`} onKeyDown={keys} style={{ position: 'absolute', inset: 0 }}>
        <LazyStage craft={craft} poses={poses} parts={c.parts} spots={c.spots} spotEls={els} active={sel} focus={spot?.pose ?? null} spin={spin} wheel={big} touch={big ? 'free' : 'page'} onPick={pick} onHover={setOver} api={api} ask start={start} onState={setSt} onLoad={setP} />
      </div>
      {live && c.spots.map((s) => <div key={s.id} className="spot" data-on={s.id === sel || s.id === over} ref={(e) => { els.current[s.id] = e; }}><button aria-label={s.title} onClick={() => pick(s.id === sel ? null : s.id)}><i /></button><span>{s.title}</span></div>)}
      {st === 'loading' && <p className="wait" role="status"><i style={{ '--p': p } as React.CSSProperties} />Loading model, {Math.round(p)}%</p>}
      {st === 'ask' && <div className="go"><button className="btn" onClick={() => setStart(true)}>View in 3D, {c.size[1]} <Icon n="arrow" /></button></div>}
      {st === 'still' && <p className="wait">3D isn’t available in this browser. This is a still image.</p>}
      {live && !touched && !spot && <p className="hint">{coarse ? 'Swipe sideways to turn, pinch to zoom' : 'Drag to turn'}</p>}
      <AnimatePresence>{spot && live && <motion.div key={spot.id} className="panel" role="region" aria-live="polite" aria-label={spot.title} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }} transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}><h4>{spot.title}</h4><p>{spot.text}</p><button onClick={() => setSel(null)} aria-label="Close"><Icon n="close" /></button></motion.div>}</AnimatePresence>
      {live && <div className="bar" role="toolbar" aria-label="3D view controls">
        <button aria-label="Zoom in" title="Zoom in" onClick={() => api.current?.zoom(0.72)}><Icon n="plus" /></button><button aria-label="Zoom out" title="Zoom out" onClick={() => api.current?.zoom(1.39)}><Icon n="minus" /></button>
        <button aria-label="Automatic rotation" title="Automatic rotation" aria-pressed={spin} onClick={() => setSpin(!spin)}><Icon n="spin" /></button><button aria-label="Reset view" title="Reset view" onClick={reset}><Icon n="reset" /></button><button aria-label={big ? 'Leave full screen' : 'Full screen'} title={big ? 'Leave full screen' : 'Full screen'} onClick={toggle}><Icon n={big ? 'exit' : 'full'} /></button>
      </div>}
    </div>
    {list && <div className="partlist parts" role="group" aria-label={`Parts of ${c.name}`}>{c.spots.map((s) => <button key={s.id} disabled={!live} aria-pressed={s.id === sel} onClick={() => pick(s.id === sel ? null : s.id)} style={live ? undefined : { opacity: 0.45 }}>{s.title}</button>)}</div>}
  </>);
}
