import Link from 'next/link'; import { ORGS, ORG_LIST } from '@/lib/orgs';
export default function Footer() {
  return (
    <footer className="foot-site">
      <div className="top">
        <p className="lead measure" style={{ maxWidth: '22em' }}>Exploring the engineering, science and discoveries shaping humanity’s journey beyond our planet.</p>
        <nav aria-label="Organizations"><ul>{ORG_LIST.map((o) => <li key={o}><Link className="link" href={`/${o}`}>{ORGS[o].name}</Link></li>)}</ul></nav>
        <nav aria-label="Site"><ul>{[['/exploration', 'Exploration'], ['/spacecraft', 'Spacecraft'], ['/missions', 'Missions'], ['/chandrayaan-3', 'Chandrayaan-3'], ['/launch', 'Launch simulator'], ['/made', 'Where they are made'], ['/about', 'About']].map(([h, t]) => <li key={h}><Link className="link" href={h}>{t}</Link></li>)}</ul></nav>
        <nav aria-label="Credits"><ul><li><Link className="link" href="/about#models">3D model credits</Link></li><li><Link className="link" href="/about#images">Image credits</Link></li><li><Link className="link" href="/about#accuracy">Accuracy</Link></li></ul></nav>
      </div>
      <p className="word" aria-hidden>ORBITAL</p>
      <div className="end small soft"><p style={{ maxWidth: '46em' }}>ORBITAL is an independent showcase. It is not affiliated with, endorsed by or connected to ISRO, NASA, SpaceX or ESA. Their names and marks belong to them.</p><p>© {new Date().getFullYear()} ORBITAL</p></div>
    </footer>
  );
}
