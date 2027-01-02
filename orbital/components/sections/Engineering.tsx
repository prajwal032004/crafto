'use client';
import { useState } from 'react'; import Photo from '@/components/site/Photo'; import { Engine, Mirrors, Sunlight } from '@/components/site/Diagrams';
const T: [string, string, React.ReactNode][] = [
  ['Rocket propulsion', 'A rocket carries its own oxidiser, so it can burn fuel where there is no air. The hot gas is squeezed through a narrow throat, then speeds up as the nozzle widens. Pushing that gas one way pushes the rocket the other.', <Engine key="e" />],
  ['Satellite technology', 'Every satellite must make its own power, hold its own temperature and know which way it is pointing. The gold and silver wrapping seen on many spacecraft is insulation that keeps heat in, or out.', <Photo key="s" id="chandrayaan" sizes="(max-width: 860px) 100vw, 58vw" />],
  ['Space telescopes', 'A wider mirror gathers more light and shows finer detail. Above the atmosphere there is no air to blur the view or absorb the infrared. Webb’s mirror is so wide that it had to fold to fit its rocket.', <Mirrors key="m" />],
  ['Solar-powered spacecraft', 'Sunlight weakens with the square of distance. At Jupiter a panel receives about 4% of what it would near Earth, which is why Juice carries 85 square metres of them.', <Sunlight key="l" />],
  ['Deep-space communication', 'Signals from distant spacecraft arrive very faint, so they are collected by dishes as wide as 70 metres. Distance adds delay too. A message from Jupiter takes between about 35 and 52 minutes to reach us.', <Photo key="d" id="goldstone" sizes="(max-width: 860px) 100vw, 58vw" />],
];
/** Five topics, one open at a time: the list on one side and the chosen drawing or photograph on the other. */
export default function Engineering() { const [on, setOn] = useState(0); return <div className="wrap"><div className="engs">{T.map(([h, p, m], i) => <article className="eng" key={h} data-on={i === on}><h3><button aria-expanded={i === on} aria-controls={`eng-${i}`} onClick={() => setOn(i)}>{h}<i aria-hidden /></button></h3><div id={`eng-${i}`} className="eng-b" hidden={i !== on}><p className="soft">{p}</p><div className="media">{m}</div></div></article>)}</div></div>; }
