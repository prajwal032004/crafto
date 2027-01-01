'use client';
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { getWorld } from '@/lib/engine/current';
import { useStore, type Tier, type View } from '@/lib/store';
import type { PresetName } from '@/lib/world/env';

const VIEWS: [View, string][] = [['eye', 'On board'], ['chase', 'Chase'], ['aerial', 'Aerial'], ['cinematic', 'Cinematic']];
const WEATHER: [PresetName, string][] = [['dawn', 'Dawn'], ['clear', 'Clear'], ['golden', 'Golden hour'], ['breezy', 'Breezy'], ['overcast', 'Overcast'], ['storm', 'Storm'], ['dusk', 'Dusk'], ['lagoon', 'Lagoon']];
const TIERS: [Tier, string][] = [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']];
const HELP: [string, string][] = [['W A S D', 'Walk, or steer and throttle'], ['Shift', 'Run'], ['E', 'Doors, helm, step back on board'], ['Space', 'Brake'], ['N', 'Engines to neutral'], ['Z X', 'Bow thruster'], ['Q', 'Engines on or off'], ['1 2 3 4', 'Cameras'], ['H', 'Horn'], ['L B', 'Cabin lights, blinds'], ['M', 'Sound'], ['Esc', 'Pause']];
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function Hud() { const sim = useStore((s) => s.mode === 'sim'); return sim ? <Simulator /> : null; }

function Simulator() {
  const s = useStore(), [intro, setIntro] = useState(true), box = useRef<HTMLDivElement>(null), menu = useRef<HTMLDivElement>(null), since = useRef(0), had = useRef(false), returnTo = useRef<Element | null>(null);
  const pause = useCallback(() => { const st = useStore.getState(); if (!st.paused) { since.current = performance.now(); st.set({ paused: true }); } }, []);
  const resume = useCallback(() => { setIntro(false); useStore.getState().set({ paused: false }); (document.activeElement as HTMLElement | null)?.blur(); if (!useStore.getState().touch) void getWorld()?.input.lock(); }, []);
  const leave = () => getWorld()?.exitSim();

  useEffect(() => { returnTo.current = document.activeElement; useStore.getState().set({ paused: true }); return () => { const el = returnTo.current; requestAnimationFrame(() => { if (el instanceof HTMLElement) el.focus({ preventScroll: true }); }); }; }, []);
  useEffect(() => {
    const w = getWorld(); if (!w) return;
    // the browser releases the pointer on Esc; treat that as pause
    w.input.onLock = (on) => { if (!on && had.current) pause(); had.current = on; };
    const key = (e: KeyboardEvent) => { if (e.code !== 'Escape' || e.repeat) return; const st = useStore.getState(); if (!st.paused) pause(); else if (!intro && performance.now() - since.current > 250) resume(); };
    const hide = () => { if (document.hidden) pause(); }; addEventListener('keydown', key); document.addEventListener('visibilitychange', hide);
    return () => { w.input.onLock = () => {}; removeEventListener('keydown', key); document.removeEventListener('visibilitychange', hide); };
  }, [intro, pause, resume]);
  useEffect(() => { getWorld()?.sound.enable(s.sound && !s.paused); return () => getWorld()?.sound.enable(false); }, [s.sound, s.paused]);
  // keep the keyboard inside the panel while it is open
  useEffect(() => { if (!s.paused) return; const m = menu.current; m?.querySelector<HTMLElement>('[data-first]')?.focus(); const trap = (e: KeyboardEvent) => { if (e.key !== 'Tab' || !m) return; const f = [...m.querySelectorAll<HTMLElement>('button,input,a')].filter((x) => x.offsetParent), i = f.indexOf(document.activeElement as HTMLElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1)?.focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0]?.focus(); } }; m?.addEventListener('keydown', trap); return () => m?.removeEventListener('keydown', trap); }, [s.paused, intro]);

  const drive = s.helm || s.view !== 'eye', h = s.hud, w = getWorld();
  const weather = (p: PresetName) => { s.set({ weather: p }); w?.weather(p); };
  return (
    <div className="sim" ref={box} role="application" aria-label="Yacht simulator">
      {!s.paused && <>
        <div className="sim-top">
          <div className="views" role="group" aria-label="Camera">{VIEWS.map(([id, n], i) => <button key={id} type="button" aria-pressed={s.view === id} onClick={(e) => { w?.view(id); e.currentTarget.blur(); }}><kbd>{i + 1}</kbd>{n}</button>)}</div>
          <button type="button" className="menu-btn" onClick={() => { pause(); if (document.pointerLockElement) document.exitPointerLock(); }}>Menu</button>
        </div>
        {s.view === 'eye' && !s.helm && <i className="dot" />}
        {s.prompt && (s.touch ? null : <p className="prompt" data-low={drive}><kbd>E</kbd>{s.prompt}</p>)}
        <p className="toast" role="status" data-on={!!s.toast}>{s.toast}</p>
        {drive && <Instruments slim={s.helm && s.view === 'eye'} />}
        {s.touch && <TouchPad drive={drive} prompt={s.prompt} />}
      </>}
      {s.paused && <div className="sim-menu" role="dialog" aria-modal="true" aria-labelledby="sim-h"><div ref={menu}>
        {intro ? <>
          <h2 id="sim-h">Where would you like to start?</h2>
          <div className="row"><button type="button" data-first className="btn btn-solid" onClick={() => { w?.takeHelm(true); resume(); }}>At the helm</button><button type="button" className="btn btn-line" onClick={resume}>On the aft deck</button></div>
          {s.touch ? <p>Left thumb walks or steers. Drag anywhere else to look around.</p> : <Help />}
        </> : <>
          <h2 id="sim-h">Paused</h2>
          <div className="row"><button type="button" data-first className="btn btn-solid" onClick={resume}>Carry on</button><button type="button" className="btn btn-line" onClick={() => { w?.takeHelm(true); resume(); }}>Go to the helm</button><button type="button" className="btn btn-line" onClick={leave}>Leave the simulator</button></div>
          <Choice title="Weather" name="weather" value={s.weather} list={WEATHER} pick={weather} />
          <Choice title="Picture quality" name="tier" value={s.tier ?? 'medium'} list={TIERS} pick={(t) => { leave(); s.set({ tier: t, phase: 'loading', progress: 0.4 }); }} note="Changing this rebuilds the yacht and returns you to the page." />
          <Choice title="Sound" name="sound" value={s.sound ? 'on' : 'off'} list={[['on', 'On'], ['off', 'Off']]} pick={(v) => s.set({ sound: v === 'on' })} />
          {!s.touch && <Help />}<p className="fps">{Math.round(h.fps)} frames a second at {Math.round((w?.pixelRatio ?? 1) * 100)}% resolution</p>
        </>}
        {intro && <button type="button" className="text" onClick={leave}>Back to the page</button>}
      </div></div>}
    </div>
  );
}
const Help = () => <dl className="keys">{HELP.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
function Choice<T extends string>({ title, name, value, list, pick, note }: { title: string; name: string; value: T; list: [T, string][]; pick: (v: T) => void; note?: ReactNode }) { return <fieldset className="seg wrap"><legend>{title}</legend>{list.map(([id, n]) => <label key={id}><input type="radio" name={name} checked={value === id} onChange={() => pick(id)} /><span>{n}</span></label>)}{note && <p>{note}</p>}</fieldset>; }

function Instruments({ slim }: { slim: boolean }) {
  const h = useStore((s) => s.hud), lever = Math.round(h.throttle * 100), rud = Math.round(h.rudder * 35);
  return (
    <div className="gauges" data-slim={slim} aria-hidden="true">
      <div><b>{Math.abs(h.knots).toFixed(1)}</b><span>knots{h.knots < -0.1 ? ' astern' : ''}</span></div>
      <div><b>{String(Math.round(h.heading) % 360).padStart(3, '0')}°</b><span>{POINTS[Math.round(h.heading / 45) % 8]}</span></div>
      <div className="lever"><b>{h.engine ? (lever === 0 ? 'Neutral' : `${Math.abs(lever)}%`) : 'Off'}</b><i><u style={{ left: lever < 0 ? `${37.5 + (lever / 60) * 37.5}%` : '37.5%', width: lever < 0 ? `${(-lever / 60) * 37.5}%` : `${(lever / 100) * 62.5}%` }} /></i><span>{lever < 0 ? 'throttle astern' : 'throttle'}</span></div>
      <div className="lever rud"><b>{rud === 0 ? '0°' : `${Math.abs(rud)}° ${rud > 0 ? 'stbd' : 'port'}`}</b><i><u style={{ left: rud < 0 ? `${50 + (rud / 35) * 50}%` : '50%', width: `${(Math.abs(rud) / 35) * 50}%` }} /></i><span>rudder</span></div>
      <div data-warn={h.depth < 8}><b>{h.depth > 55 ? '55+' : Math.max(0, h.depth).toFixed(1)}</b><span>m deep</span></div>
      <div className="opt"><b>{Math.round(h.wind)}</b><span>knots wind</span></div>
    </div>
  );
}

function TouchPad({ drive, prompt }: { drive: boolean; prompt: string }) {
  const knob = useRef<HTMLElement>(null), id = useRef<number | null>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => { if (id.current !== e.pointerId) return; const r = e.currentTarget.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * 0.72), y = (e.clientY - r.top - R) / (R * 0.72); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } knob.current!.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; const k = getWorld()?.input.stick; if (k) { k.x = Math.abs(x) < 0.12 ? 0 : x; k.y = Math.abs(y) < 0.12 ? 0 : -y; } };
  const end = (e: PointerEvent) => { if (id.current !== e.pointerId) return; id.current = null; knob.current!.style.transform = ''; const k = getWorld()?.input.stick; if (k) k.x = k.y = 0; };
  useEffect(() => () => { const i = getWorld()?.input; if (i) { i.stick.x = i.stick.y = 0; i.keys.delete('Brake'); } }, []);
  const hold = (on: boolean) => () => { const k = getWorld()?.input.keys; if (on) k?.add('Brake'); else k?.delete('Brake'); };
  return <>
    <div className="stick" aria-label={drive ? 'Throttle and wheel' : 'Walk'} onPointerDown={(e) => { id.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* released already */ } move(e); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><i ref={knob} /></div>
    <div className="touch-btns">{prompt && <button type="button" className="main" onClick={() => getWorld()?.act()}>{prompt}</button>}{drive && <button type="button" onPointerDown={hold(true)} onPointerUp={hold(false)} onPointerCancel={hold(false)} onPointerLeave={hold(false)}>Brake</button>}{drive && <button type="button" onClick={() => { const w = getWorld(); if (w) w.vessel.throttle = 0; }}>Neutral</button>}</div>
  </>;
}
