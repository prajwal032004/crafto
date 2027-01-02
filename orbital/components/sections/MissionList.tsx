'use client';
import { useState } from 'react'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import Log from './Log'; import { MISSIONS, type Mission } from '@/lib/missions'; import { ORGS, ORG_LIST } from '@/lib/orgs';
const TABS: [string, (m: Mission) => boolean][] = [['1975 to 2014', (m) => +m.year < 2015], ['2015 to 2022', (m) => +m.year > 2014 && +m.year < 2023], ['2023 to today', (m) => +m.year > 2022], ...ORG_LIST.map((o): [string, (m: Mission) => boolean] => [ORGS[o].name, (m) => m.org === o])];
/** The record in parts, by period or by organization, so each one fits on a screen. */
export default function MissionList() {
  const [t, setT] = useState(2), list = MISSIONS.filter(TABS[t][1]), pick = (n: number) => { setT(n); requestAnimationFrame(() => ScrollTrigger.refresh()); };
  return (<div className="record"><div className="partlist" role="group" aria-label="Show missions by period or organization">{TABS.map(([n], i) => <button key={n} aria-pressed={i === t} data-gap={i === 3 || undefined} onClick={() => pick(i)}>{n}</button>)}<p className="small soft" role="status">{list.length} of {MISSIONS.length} missions</p></div><Log items={list} org /></div>);
}
