'use client';
import dynamic from 'next/dynamic'; import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import Safe from './Safe'; import { CRAFTS } from '@/lib/crafts'; import { hasGpu, hasWebGL, isLite, saveData, whenEngaged } from '@/lib/device'; import type { StageProps } from '@/lib/stage';
const Stage = dynamic(() => import('./CraftStage'), { ssr: false });
type Props = Omit<StageProps, 'lite' | 'onReady' | 'onProgress' | 'light'> & { /** wait for a tap on phones and data-saver connections */ ask?: boolean; poster?: string; onState?: (s: 'idle' | 'ask' | 'loading' | 'ready' | 'still') => void; onLoad?: (n: number) => void; start?: boolean; light?: StageProps['light'] };
/** Shows a still of the spacecraft, and swaps in the live 3D scene only when it is near the screen. */
export default function LazyStage({ ask, poster, onState, onLoad, start, ...stage }: Props) {
  const host = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), [env, setEnv] = useState<{ gl: boolean; lite: boolean; ask: boolean } | null>(null), [ready, setReady] = useState(false), [bad, setBad] = useState(false), [go, setGo] = useState(false);
  // On phones a background scene starts once the visitor touches or scrolls the page; the still is there from the start.
  useEffect(() => (ask || !isLite() ? void setGo(true) : whenEngaged(() => setGo(true))), [ask]);
  useEffect(() => { setEnv({ gl: ask ? hasWebGL() : hasGpu(), lite: isLite() || !hasGpu(), ask: !!ask && (isLite() || saveData() || !hasGpu()) }); const io = new IntersectionObserver(([e]) => { setNear(e.isIntersecting); if (!e.isIntersecting) setReady(false); }, { rootMargin: '70% 0px' }); io.observe(host.current!); return () => io.disconnect(); }, [ask]);
  const still = !!env && (!env.gl || bad), hold = !!env?.ask && !start, live = !!env && go && near && !still && !hold;
  useEffect(() => { onState?.(still ? 'still' : hold ? 'ask' : ready ? 'ready' : live ? 'loading' : 'idle'); }, [still, hold, ready, live, onState]);
  const ok = useCallback(() => setReady(true), []), c = CRAFTS[stage.craft];
  return (
    <div ref={host} style={{ position: 'absolute', inset: 0 }}>
      <div className="stage-poster" data-on={!ready}>{poster && <div className="phone" style={{ backgroundImage: `url(${poster.replace('.webp', '-m.webp')})` }} />}<Image className={poster ? 'wide' : undefined} src={poster ?? `/img/craft-${stage.craft}.webp`} alt={`${c.full}, 3D model`} fill sizes="(max-width: 1020px) 100vw, 66vw" /></div>
      {live && <div className="stage-live" data-on={ready}><Safe onFail={() => setBad(true)}><Stage {...stage} light={stage.light ?? c.light} lite={env!.lite} onReady={ok} onProgress={onLoad} /></Safe></div>}
    </div>
  );
}
