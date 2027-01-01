'use client';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { Conductor } from './story/Conductor';
import { Loader } from './story/Loader';
import { Hud } from './sim/Hud';

const Stage = dynamic(() => import('./Stage'), { ssr: false });

export default function Experience() {
  useEffect(() => {
    const set = useStore.getState().set, calm = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');
    const read = () => set({ reduced: calm.matches, touch: coarse.matches }); read();
    calm.addEventListener('change', read); coarse.addEventListener('change', read);
    return () => { calm.removeEventListener('change', read); coarse.removeEventListener('change', read); };
  }, []);
  return <><Stage /><Conductor /><Loader /><Hud /></>;
}
