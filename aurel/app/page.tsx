import Experience from '@/components/Experience';
import { EnquiryForm } from '@/components/story/EnquiryForm';
import { Finishes } from '@/components/story/Finishes';
import { Launch } from '@/components/story/Launch';
import { Nav } from '@/components/story/Nav';

const beat = (from: number, to: number) => ({ 'data-beat': `${from},${to}` });
const len = (n: number) => ({ '--len': n }) as React.CSSProperties;

const SPEC: [string, [string, string][]][] = [
  ['Dimensions', [['Length overall', '77.9 m'], ['Beam', '16.0 m'], ['Draught', '2.1 m'], ['Height above water', '22.8 m']]],
  ['Performance', [['Top speed', '18.5 knots'], ['Propulsion', 'Twin screw, five-blade'], ['Main engines', 'Two V16 diesels'], ['Manoeuvring', 'Twin rudders, bow thruster']]],
  ['On board', [['Decks open to guests', 'Four'], ['Dining', 'Table for ten'], ['Helicopter deck', '5.9 m circle'], ['Bridge', 'Radar, chart, engine and attitude displays']]],
];
const KEYS: [string, string][] = [['Look', 'Mouse'], ['Walk or steer', 'W A S D'], ['Doors and helm', 'E'], ['Brake', 'Space'], ['Cameras', '1 to 4'], ['Pause', 'Esc']];

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Experience />
      <div id="page">
        <Nav />
        <main id="main">
          <section id="top" className="hero" aria-labelledby="h-top">
            <div data-hero>
              <h1 id="h-top">AUREL<span>Beyond the Horizon</span></h1>
              <div><p>A 78 metre motor yacht. Walk her decks, then take her to sea yourself.</p><div className="row"><Launch>Take the helm</Launch><a className="btn btn-line" href="#yacht">See the yacht</a></div></div>
            </div>
          </section>

          <section id="yacht" className="scene" style={len(4)} data-beats="4" data-land="0.4" aria-labelledby="h-yacht">
            <div className="pin">
              <div className="copy" {...beat(0.05, 1)}><h2 id="h-yacht">A tall bow for open water</h2><p>The stem rises six metres from the waterline and flares outward, throwing spray away from the decks.</p></div>
              <div className="copy" {...beat(1.05, 1.95)}><h2>77.9 metres, end to end</h2><p>A long, low sheer line runs from the anchor deck to the swim platform. Glass wraps the upper deck from side to side.</p></div>
              <div className="copy" {...beat(2.05, 2.8)}><h2>The stern opens to the sea</h2><p>Two stairways climb from the swim platform to the aft deck, and the lounge doors slide fully back.</p></div>
              <div className="copy" {...beat(2.9, 3)}><h2>Land on the aft deck</h2><p>The helicopter circle sits over the stern. Sun decks, a terrace and the foredeck run ahead of it.</p></div>
            </div>
          </section>

          <section id="interior" className="scene" style={len(7.4)} data-beats="7.4" data-land="0.3" aria-labelledby="h-interior">
            <div className="pin">
              <div className="copy" {...beat(0.05, 0.95)}><h2 id="h-interior">Come aboard</h2><p>The lounge starts where the teak ends. Keep scrolling to walk through her.</p></div>
              <div className="copy" {...beat(1.05, 1.9)}><h2>The main lounge</h2><p>Bouclé sofas face each other under 25 metres of ceiling, with windows down both sides.</p></div>
              <div className="copy" {...beat(2, 2.75)}><h2>The bar</h2><p>Fluted walnut on a raised marble floor, four saddle leather stools, and the stairs to the upper deck.</p></div>
              <div className="copy" {...beat(3.65, 4.4)}><h2>Dinner for ten</h2><p>One stone table under blown glass pendants, beside a full run of windows.</p></div>
              <div className="copy" {...beat(4.95, 5.7)}><h2>The bridge</h2><p>Radar, chart and engine displays all read live from the yacht. This is where you will steer her.</p></div>
              <div className="copy" {...beat(5.98, 6.4)}><h2>The owner’s suite</h2><p>The top deck, with a private terrace through the glass doors at the foot of the bed.</p></div>
            </div>
          </section>

          <section id="engineering" className="scene" style={len(4)} data-beats="4" data-land="0.5" aria-labelledby="h-eng">
            <div className="pin">
              <div className="copy" {...beat(0.05, 1.15)}><h2 id="h-eng">Look through the hull</h2><p>Everything that moves her sits low in the hull, where the weight keeps her steady.</p></div>
              <div className="copy" {...beat(1.25, 2.05)}><h2>Two V16 diesels</h2><p>Each one turns its own shaft and five-blade bronze propeller. Run one ahead and one astern and she turns in her own length.</p></div>
              <div className="copy" {...beat(2.15, 2.85)}><h2>Tanks and fins amidships</h2><p>Six tanks sit along the keel. Fins on each side lean against the swell to take the roll out of her.</p></div>
              <div className="copy" {...beat(2.95, 3)}><h2>Batteries and bow thruster</h2><p>A battery bank carries the quiet hours at anchor. The thruster pushes the bow sideways for docking.</p></div>
            </div>
          </section>

          <section id="finishes" className="scene finishes" style={len(1.6)} data-land="0.15" aria-labelledby="h-fin">
            <div className="pin"><div className="copy still"><h2 id="h-fin">Choose her finish</h2><p>Hull paint, teak, joinery and leather change on the yacht as you pick them.</p></div><Finishes /></div>
          </section>

          <section id="destinations" className="scene" style={len(5.2)} data-beats="5.2" data-land="0.3" aria-labelledby="h-dest">
            <div className="pin">
              <div className="copy" {...beat(0.05, 0.98)}><h2 id="h-dest">Sable Cay</h2><p>A low sand island with clear, shallow water. Anchor off the beach and swim from the stern.</p></div>
              <div className="copy" {...beat(1.25, 2.12)}><h2>Marend</h2><p>The highest island on the chart. Arrive late, when the sun is on the cliffs.</p></div>
              <div className="copy" {...beat(2.4, 3.22)}><h2>The Needles</h2><p>Bare rock at the northern edge. Go when the wind is up, and leave plenty of room.</p></div>
              <div className="copy" {...beat(3.52, 4.2)}><h2>Lys</h2><p>A white village and a lighthouse. The light comes on at dusk.</p></div>
            </div>
          </section>

          <section id="helm" className="scene" style={len(1.6)} data-land="0.2" aria-labelledby="h-helm">
            <div className="pin"><div className="copy still wide"><h2 id="h-helm">Now take her out</h2><p>Walk the decks in first person, open the doors, climb to the bridge and drive. All six islands are out there, and so is the weather.</p>
              <dl className="keys">{KEYS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p className="touch-note">On a phone you get a thumb stick and buttons.</p><Launch>Take the helm</Launch></div></div>
          </section>

          <section id="specification" className="spec" data-solid aria-labelledby="h-spec">
            <h2 id="h-spec">Specification</h2>
            <div>{SPEC.map(([t, rows]) => <div key={t}><h3>{t}</h3><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>)}</div>
          </section>

          <section id="enquire" className="enquire" data-solid aria-labelledby="h-enq">
            <div><h2 id="h-enq">Ask about AUREL</h2><p>Tell us what you have in mind. The finish you chose goes with your message.</p><p><a className="text" href="mailto:hello@aurel.example">hello@aurel.example</a></p></div>
            <EnquiryForm />
          </section>
        </main>
        <footer className="foot">
          <p className="mark">AUREL</p>
          <p>AUREL is a fictional yacht. Her dimensions are measured from the 3D model; speed and handling come from the simulator.</p>
          <p>Based on “<a href="https://sketchfab.com/3d-models/frickies-yacht-a5b72f2a23cd4e1f9eaf49059606c7a3" rel="noreferrer">Frickie’s Yacht</a>” by <a href="https://sketchfab.com/rubenn" rel="noreferrer">KurumA</a>, <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noreferrer">CC BY-NC 4.0</a>. Modified: rescaled, resurfaced, furnished and given working doors.</p>
        </footer>
      </div>
    </>
  );
}
