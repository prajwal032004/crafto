import type { Site, SitePage } from "./types";

const at=(page="")=>"/templates/slow-water/"+(page?page+"/":"");
const image=(id:string)=>"/sites/slow-water/"+id+".webp";
const photo=(id:string,alt:string)=>`<img src="${image(id)}" alt="${alt}" loading="lazy" width="1400" height="850">`;
const cta=(page:string,title:string)=>`<a class="sw-btn" href="${at(page)}">${title} <span>↗</span></a>`;
const mark=`<a class="sw-logo" href="${at()}"><svg viewBox="0 0 64 44" width="55" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M1 30q8-5 16 0t16 0 16 0 14 0M1 38q8-5 16 0t16 0 16 0 14 0M15 24a17 17 0 1 1 34 0"/><path d="M3 24h58M18 18h28M21 12h22"/></svg>Slow Water</a>`;
const tag=(s:string)=>`<small>${s}</small>`;
const fleet=[
  ["Kingfisher",1,14000,"A single cabin for two. Read on the shaded deck and wake to the sound of water against the hull."],
  ["Heron",2,21000,"Two private cabins and a shared hammock. A good fit for two couples travelling together."],
  ["Otter",3,28000,"Three cabins for a family or friends. Take your evening tea upstairs on the open top deck."],
] as const;
const days=[
  ["Day one / Noon","Cast off.","Step aboard in Alappuzha. Lunch arrives on the deck as the last buildings give way to coconut palms.","Red rice and sambar · Vegetables from the canal shop"],
  ["Day one / Dusk","Tie up for the night.","We moor before dark and switch off the engine. Listen for the frogs as the light slips behind the trees.","Karimeen in banana leaf · Pearl spot, shallots and green pepper"],
  ["Day two / Morning","Into the shallows.","Take a canoe through the narrow canals beyond the reach of the houseboat. The crew knows where we’re welcome to stop.","Puttu and kadala · Steamed rice flour with black chickpeas"],
  ["Day two / Evening","Dinner on deck.","Spend the afternoon in the shade. At dusk our cook brings the last dish from the galley to the table.","Toddy-shop prawns · A spicy local favourite"],
  ["Day three / 11 am","Back to shore.","Tea on the bow, one last slow bend, then back to the landing in Alappuzha.","Breakfast on board before departure"],
];
const scenes=[
  ["river","The backwaters","Eight knots is <i>too fast.</i>","Two nights in Kerala · A private houseboat"],
  ["front","The bow","Come aboard.","Follow the curve of the timber hull."],
  ["deck","The lounge","Tea on the deck.","Open on both sides to catch the breeze."],
  ["room","The cabin","Sleep on water.","A shaded cabin. The engine rests until sunrise."],
];
const pages:SitePage[]=[
  {path:"",title:"Aboard",html:`
    <section class="sw-tour" aria-label="Houseboat tour">
      <div class="sw-view">
        <div class="sw-world" role="img" aria-label="A Kerala houseboat, from the backwaters through the open deck to the sleeping cabin">
          <picture><source media="(max-aspect-ratio: 9/10)" srcset="${image("phone")}"><img alt="" src="${image("river")}" fetchpriority="high"></picture>
        </div>
        <div class="sw-captions">${scenes.map(([,,title,p],i)=>`<div data-caption="${i}" ${i?"hidden":""}>${tag(p)}${i?`<h2>${title}</h2>`:`<h1>${title}</h1>`}</div>`).join("")}</div>
        <div class="sw-guide">
          <a class="sw-scroll" href="#aboard">Scroll to board ↓</a>
          <div class="sw-stops" aria-label="Tour stops">${scenes.map(([,name],i)=>`<button type="button" data-stop="${i}" aria-pressed="${i===0}"><span>0${i+1}</span> ${name}</button>`).join("")}</div>
          <a class="sw-skip" href="#aboard">Skip tour ↘</a>
        </div>
      </div>
    </section>
    <section id="aboard" class="sw-wrap sw-pair">
      <div>${tag("Life on board / Kingfisher")}<h2>Just the two<br>of <i>you.</i></h2>
      <p>A private cabin, a shaded lounge and a cook who knows the local catch. Choose Kingfisher for two, or bring friends aboard Heron or Otter.</p>${cta("boats","Compare boats")}</div>
      <figure>${photo("room","Kingfisher’s cabin with a double bed and woven ceiling")}<figcaption>01 / The cabin</figcaption></figure>
    </section>
    <section class="sw-dark"><div class="sw-wrap sw-pair"><figure>${photo("deck","Tea set for two under the open canopy")}<figcaption>02 / The lounge</figcaption></figure>
      <div>${tag("Two nights / Three days")}<h2>Let the river <i>decide.</i></h2><p>Lunch before the first bend. A canoe at first light. No engine between sunset and sunrise.</p>${cta("route","Follow the route")}</div>
    </div></section>`},
  {path:"boats",title:"The boats",html:`
    <section class="sw-wrap sw-intro">${tag("Private charters / Kerala")}<h1>Choose your <i>boat.</i></h1><p>One boat for your group, with a crew and cook on board. Compare cabins and estimate your stay.</p></section>
    <section class="sw-wrap sw-plan">
      <div class="sw-fleet">${fleet.map(([name,n,rate,copy],i)=>`<button type="button" data-rate="${rate}" aria-pressed="${!i}">
        ${tag(n+" cabin"+(n>1?"s":"")+" · Up to "+n*2+" guests")}<strong>${name}</strong><p>${copy}</p><b>₹${rate.toLocaleString("en-IN")} / night</b>
      </button>`).join("")}</div>
      <aside>${photo("front","A view of Kingfisher from the bow")}<div>${tag("Your estimate")}<h2 data-name>Kingfisher</h2>
      <label>Length of stay<select data-nights><option value="1">1 night</option><option value="2" selected>2 nights</option><option value="3">3 nights</option></select></label>
      <output aria-live="polite">₹28,000 for 2 nights</output><p>Illustrative rates. No booking is made.</p>${cta("route","See the two-night route")}</div></aside>
    </section>
    <div class="sw-wrap sw-note">${tag("When to travel")}<h2>September to March <i>for sunshine.</i></h2><p>Choose June if you love the sound of rain on a woven roof.</p></div>`},
  {path:"route",title:"The route",html:`
    <section class="sw-wrap sw-intro">${tag("Alappuzha / Kerala")}<h1>Two nights, <i>drifting.</i></h1><p>From the landing to the little canals and back again. Meals are prepared on board along the way.</p></section>
    <section class="sw-wrap sw-days"><figure>${photo("deck","The dining deck of Kingfisher")}<figcaption>Kingfisher / On board</figcaption></figure>
      <div>${days.map(([time,h,p,food])=>`<article>${tag(time)}<h2>${h}</h2><p>${p}</p><b>${food}</b></article>`).join("")}</div>
    </section>
    <section class="sw-dark"><div class="sw-wrap sw-note">${tag("Our promise")}<h2>Leave the water <i>as it was.</i></h2><p>Solar lights, sealed tanks and no single-use plastics on board. We bring waste back to shore and stop at villages by invitation.</p>${cta("boats","Choose a boat")}</div></section>`}
];
export const slowWater:Site={pages,shell:({html})=>`<div class="sw">
  <header class="sw-head">${mark}<nav aria-label="Slow Water"><a href="${at()}">Tour</a><a href="${at("boats")}">Boats</a><a href="${at("route")}">Route</a></nav>${cta("boats","Plan a stay")}</header>
  ${html}
  <footer>${mark}<span>Fictional houseboat stays · A Tevanza concept</span><a href="#top">Back to top ↑</a></footer>
</div>`};
