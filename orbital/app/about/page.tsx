import Link from 'next/link';
import type { Metadata } from 'next'; import Flow from '@/components/motion/Flow'; import Photo from '@/components/site/Photo'; import Credits from '@/components/site/Credits'; import { CRAFTS, CRAFT_LIST } from '@/lib/crafts';
export const metadata: Metadata = { title: 'About', description: 'What ORBITAL is, how its facts were checked, and who made its models and photographs.' };
const BY: [string, string] = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], S = 'https://sketchfab.com/3d-models/';
type Row = { use: string; title: string; url: string; by: string; lic: string; licUrl?: string; note: string };
const MODELS: Row[] = [...CRAFT_LIST.map((k) => { const m = CRAFTS[k].model; return { use: CRAFTS[k].full, title: m.title, url: m.url, by: m.author, lic: m.licence, licUrl: m.licenceUrl, note: m.note }; }),
  { use: 'LVM3 rocket', title: 'GSLV Mk3', url: S + '0426922358b4444f9887bcd551d3a5cb', by: 'Jainesh Pathak', lic: BY[0], licUrl: BY[1], note: 'Split into stages and compressed.' },
  { use: 'Vikram and Pragyan', title: 'Vikram Lander', url: S + 'a841f322833d4db29e5ab74cdb1c0d24', by: 'sohamr.sr, who also made the rover', lic: BY[0], licUrl: BY[1], note: 'Both follow the Chandrayaan-2 design, which had five engines where Chandrayaan-3 has four.' }];
const OTHER: Row[] = [
  { use: 'Pragyan rover', title: 'Pragyan Rover', url: S + '2a84cfca3dc54359a3bd834fb279e9fd', by: 'sohamr.sr', lic: BY[0], licUrl: BY[1], note: 'Shown on the Chandrayaan-3 page.' },
  { use: 'Earth', title: 'Surface, cloud and city-light maps', url: 'https://www.solarsystemscope.com/textures/', by: 'Solar System Scope', lic: BY[0], licUrl: BY[1], note: 'Resized, combined and recoloured slightly.' },
  { use: 'The Moon', title: 'CGI Moon Kit', url: 'https://svs.gsfc.nasa.gov/4720', by: 'NASA’s Scientific Visualization Studio', lic: 'Public domain', note: 'Colour and height maps, resized.' },
  { use: 'Skies, ground, plants and rocks', title: 'Poly Haven', url: 'https://polyhaven.com', by: 'Poly Haven artists', lic: 'CC0', note: 'Used at the launch sites and on the Moon’s surface. The Moon soil was scanned on Earth.' },
  { use: 'Factory maps', title: 'Natural Earth', url: 'https://www.naturalearthdata.com', by: 'Natural Earth', lic: 'Public domain', note: 'Coastlines only. We draw no borders.' },
  { use: 'Lettering on the Tevanza boards', title: 'Anton', url: 'https://fonts.google.com/specimen/Anton', by: 'Vernon Adams', lic: 'SIL Open Font License', note: 'Used at both launch pads.' },
  { use: 'Launch sites', title: 'Our own work', url: '/launch', by: 'ORBITAL', lic: 'Made for this site', note: 'Towers, buildings and Chandrayaan-3’s propulsion module, modelled from photographs and maps.' }];
const List = ({ rows }: { rows: Row[] }) => <ul className="mlist">{rows.map((m) => <li key={m.use}><h3>{m.use}</h3><p>{m.url[0] === '/' ? <Link className="link" href={m.url}>{m.title}</Link> : <a className="link" href={m.url} target="_blank" rel="noreferrer">{m.title}</a>}, {m.by}. {m.licUrl ? <a className="link" href={m.licUrl} target="_blank" rel="noreferrer">{m.lic}</a> : m.lic}</p><p className="soft">{m.note}</p></li>)}</ul>;
export default function Page() {
  return (<Flow>
    <header className="sec split topsec"><div className="wrap"><div className="stack"><h1 className="t-xl"><span className="up"><span>About</span></span></h1><p className="lead soft in">ORBITAL is an independent showcase of the engineering, science and discoveries shaping humanity’s journey beyond our planet.</p></div><Photo id="earth-night" sizes="(max-width: 960px) 100vw, 56vw" eager /></div></header>
    <section className="sec" id="accuracy"><div className="wrap two" style={{ alignItems: 'start' }}><h2 className="t-l" data-split>Independent, and checked</h2><div className="stack"><p className="lead soft">ORBITAL has no connection to ISRO, NASA, SpaceX or ESA, and none of them has endorsed it. Their names appear only to describe their work.</p><p className="soft">Dates and figures come from the organizations’ own websites and documents, last checked on 2 January 2027. Where official pages disagree, we use the main fact sheet and round where it makes sense. Falcon 9’s height, diameter and mass, and the power Juice will have at Jupiter, were confirmed only from search summaries of official pages.</p><p className="soft">Diagrams are drawn for explanation, and flight paths are not to scale. The launch simulator and the Chandrayaan-3 journey each say on their own page what is measured and what is ours.</p></div></div></section>
    <section className="sec" id="models"><div className="wrap"><h2 className="t-l" data-split>3D models</h2><List rows={MODELS} /></div></section>
    <section className="sec"><div className="wrap"><h2 className="t-l" data-split>Maps and materials</h2><List rows={OTHER} /></div></section>
    <section className="sec" id="images"><div className="wrap"><div className="lede"><h2 className="t-l" data-split>Photographs</h2><p className="lead soft">Resized, and a few cropped. Nothing was added or removed. NASA material does not imply endorsement.</p></div><Credits /></div></section>
  </Flow>);
}
