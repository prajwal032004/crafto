import type { Site } from "./types";

const icon = (path:string, size=21) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow = icon("M3 12h18m-7-7 7 7-7 7");
const map = icon("M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16");
const sun = icon("M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2");
const photo=(file:string,alt:string)=>`<figure><img loading="lazy" src="/sites/loom-and-lintel/${file}.webp" alt="${alt}"></figure>`;
const jump=(id:string,label:string)=>`<button class="story-link" data-do="${id}">${label} ${arrow}</button>`;
const story=`<article class="book">
  <div class="directory">
    <button data-do="home" class="wordmark">Loom &amp; Lintel</button>
    <div><button data-do="residence">Residence</button><button data-do="interiors">Interiors</button><button data-do="landscape">Landscape</button></div>
    <button data-do="go0">Free walk ${arrow}</button>
  </div>
  <section id="residence" class="folio">
    <div class="copy"><small>01 &nbsp; / &nbsp; The residence</small>
      <h2>A house at the<br>edge of the <i>lake.</i></h2>
      <p>Our first decision at Villa Alta was where to put the chairs. From the low seat by the fire, you can see across the terrace, over the pool and out to the opposite shore of Lake Como.</p>
      <p>We kept the view open with slender bronze frames and a deep roof that shades the glass. Inside, a wall of split stone rises through both storeys of the living room.</p>
      ${jump("go1","Walk through the living room")}
    </div>
    <div>${photo("fire","Stone hearth, ceramic vessels and a walnut screen beside the fire")}<small>01 A &nbsp; / &nbsp; Split stone, walnut and linen</small></div>
  </section>
  <div class="panorama">${photo("room","Double-height living room overlooking the lake at sunset")}</div>
  <section id="interiors" class="folio reverse">
    <div>${photo("kitchen","Kitchen island with a brass tap and walnut cabinetry")}<small>02 A &nbsp; / &nbsp; The kitchen island</small></div>
    <div class="copy"><small>02 &nbsp; / &nbsp; Interiors</small>
      <h2>From morning<br>to <i>firelight.</i></h2>
      <p>The kitchen opens onto the dining table and the terrace beyond. A thick stone counter catches the morning light. At dusk, a narrow band of light picks out the grain of the cabinetry.</p>
      ${jump("go3","Visit the kitchen")}
      <p>Upstairs, the headboard sits against a stone wall. Two small pendants leave the bedside tables clear, and linen softens the light from the lake.</p>
      ${jump("go4","Enter the primary suite")}
    </div>
  </section>
  <section class="panorama suite">${photo("suite","Primary bedroom with a stone headboard wall and a lake-facing balcony")}</section>
  <section id="landscape" class="grounds-story">
    <small>03 &nbsp; / &nbsp; Landscape</small><h2>Follow the <i>water.</i></h2>
    <div class="pair">
      <div>${photo("pool","Still infinity pool at the edge of the terrace")}<h3>The infinity pool</h3><p>The pool runs out to the edge of the timber deck. Step in from the terrace, swim below the surface and follow the light back to the ladder.</p>${jump("go2","Swim in the pool")}</div>
      <div>${photo("falls","A woodland waterfall among mossy rocks and ferns")}<h3>The forest falls</h3><p>Below the terrace, a trail winds between pines and mossy boulders. Listen for the falls at the first bend, then follow the stream downhill to the private beach.</p>${jump("go10","Walk to the falls")}</div>
    </div>
    <div class="shore-link"><p>From the private beach, take the helm and see the house from across the lake.</p><div>${jump("go9","Visit the private beach")}${jump("go11","Ride the yacht")}</div></div>
  </section>
  <section class="rail-story"><figure><img loading="lazy" width="1916" height="1007" src="/sites/loom-and-lintel/viaduct.png" alt="A steam locomotive and red carriages crossing a curved stone viaduct in the hills"></figure>
    <div><small>04 &nbsp; / &nbsp; The railway</small><h2>Across the <i>valley.</i></h2>
    <p>From the wheel of the yacht, look for a trail of steam above the treetops. Follow the red carriages as they round the curve of the stone viaduct.</p>
    ${jump("go12","Watch the crossing")}</div>
  </section>
  <section class="finish"><small>Loom &amp; Lintel &nbsp; / &nbsp; Villa Alta</small><h2>See it <i>in motion.</i></h2>
  <div class="actions"><button data-do="firstView" class="primary">Guided views ${arrow}</button><button data-do="go0">Free walk ${arrow}</button><button data-do="tour">Cinematic tour ${arrow}</button></div>
  <div class="endline"><a href="/?template=loom-and-lintel#contact">Enquire about this design ↗</a><button data-do="home">Back to top ↑</button></div></section>
</article>`;
export const loom: Site = {
  pages: [{path:"",title:"Villa Alta",html:""}],
  shell:()=>`<div id="alta" data-lenis-prevent tabindex="0"><div class="opening">
    <div class="still">${["villa","room","pool","suite"].map((s,i)=>`<picture>${i?"":'<source media="(max-aspect-ratio: 4/5)" srcset="/sites/loom-and-lintel/portrait.webp">'}<img alt="" class="${i?"":"on"}" src="/sites/loom-and-lintel/${s}.webp" fetchpriority="${i?"low":"high"}"></picture>`).join("")}</div>
    <div class="world"></div><div class="depth"></div><div class="shade"></div>
    <header>
      <button data-do="home" class="brand"><svg width="46" height="38" viewBox="0 0 46 38" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 33 18 4l17 29H1Zm10 0L28 4l17 29H11Zm6 0 11-19 11 19M7 33 18 14l11 19"/></svg>Loom &amp; Lintel</button>
      <div class="sections"><button data-do="residence">Residence</button><button data-do="interiors">Interiors</button><button data-do="landscape">Landscape</button></div>
      <nav><button data-do="sound" aria-label="Toggle sound">${icon("M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-10v6")}<span>Sound off</span></button>
      <button data-do="full" aria-label="Fullscreen">${icon("M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6")}</button>
      <button data-do="menu" aria-label="Menu"><span>Menu</span>${icon("M1 9h22M1 15h22",27)}</button></nav>
    </header>
    <div class="pins">${["Living room","Infinity pool","Primary suite"].map((name,i)=>`<button class="pin" data-do="view${i+1}" aria-label="Preview ${name}"><span>${name}</span></button>`).join("")}</div>
    <section class="intro">
      <div class="eyebrow">Lake Como, Italy</div>
      <h1>Villa <i>Alta</i></h1>
      <div class="actions"><button data-do="walk" class="primary">Explore villa ${arrow}</button><button data-do="tour"><b>${icon("M8 5l11 7-11 7z",17)}</b>Cinematic tour</button></div>
    </section>
    <div class="gallery"><button aria-label="Previous view" data-do="prev">${arrow}</button><button aria-label="Next view" data-do="next">${arrow}</button><span>01</span><div><i></i></div>04</div>
    <button class="scroll" data-do="residence">${icon("M6 8a6 6 0 0 1 12 0v8a6 6 0 0 1-12 0zM12 7v3",23)}Discover the design</button>
    <footer><button data-do="sky">${sun}<span>Golden hour</span>${icon("M5 15l7-7 7 7",14)}</button><button data-do="map">${map}Villa map</button></footer>
    <div class="hud"><button data-do="exit">← Exit</button><strong></strong><button data-do="switch"></button><button data-do="help" aria-label="Controls">?</button></div>
    <button class="use" hidden></button><div class="touch"><div class="stick" aria-label="Move"><i>↑</i><i>←</i><i>→</i><i>↓</i></div><button aria-label="Jump or rise" data-key="Space">↑</button><button aria-label="Crouch or dive" data-key="KeyC">↓</button></div>
    <div class="journey"><button data-do="exit">← Exit</button><button data-do="backView" aria-label="Previous space">←</button><span></span><button data-do="nextView" aria-label="Next space">→</button><button data-do="free">Free walk ${arrow}</button></div>
    </div>${story}
    <div class="notice" role="status" hidden></div>
    <dialog><button data-do="close" aria-label="Close">×</button><div class="panel"></div></dialog>
  </div>`,
};
