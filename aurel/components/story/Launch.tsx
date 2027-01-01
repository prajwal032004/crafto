'use client';
import type { ReactNode } from 'react';
import { getWorld } from '@/lib/engine/current';
import { useStore } from '@/lib/store';

export function Launch({ children, className = 'btn btn-solid' }: { children: ReactNode; className?: string }) {
  const phase = useStore((s) => s.phase);
  return <button type="button" className={className} disabled={phase !== 'ready'} onClick={() => getWorld()?.enterSim()}>{phase === 'failed' ? 'Needs a 3D-capable device' : phase === 'loading' ? 'Preparing the yacht' : children}</button>;
}
