import type { Metadata } from 'next'; import Link from 'next/link'; import Flow from '@/components/motion/Flow'; import Landmark from '@/components/sections/Landmark'; import MissionIndex from '@/components/sections/MissionIndex'; import YearRail from '@/components/sections/YearRail'; import MissionList from '@/components/sections/MissionList'; import Icon from '@/components/site/Icon'; import { MISSIONS } from '@/lib/missions'; 
export const metadata: Metadata = { title: 'Missions', description: 'Landmark missions from ISRO, NASA, SpaceX and ESA, each linked to its official source.' };
const SHOW = MISSIONS.filter((m) => m.facts);
export default function Page() { return (<>
  <Flow>
    <header className="mhead mtop"><div className="lede"><h1 className="t-xl"><span className="up"><span>Missions</span></span></h1><div className="stack in"><p className="lead soft">{SHOW.length} flights that did something for the first time, or went somewhere new.</p><div className="go"><Link className="btn main" href="/chandrayaan-3">Fly to the Moon<Icon n="arrow" /></Link><Link className="btn" href="/launch">Launch a rocket<Icon n="arrow" /></Link></div></div></div><MissionIndex items={SHOW} /></header>
    {SHOW.map((m, i) => <Landmark key={m.id} m={m} flip={i % 2 === 1} />)}
    <section className="sec" id="record"><div className="wrap"><h2 className="t-l" data-split>The full record</h2><MissionList /></div></section>
  </Flow>
  <YearRail items={SHOW.map(({ id, year, title }) => ({ id, year, title }))} />
</>); }
