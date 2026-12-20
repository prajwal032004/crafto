import type { Site, SitePage } from "./types";

const base="/templates/petrichor-house/";
const scents=[
  ["soil","Red Soil","4 pm","Wet earth","Vetiver","Cedar","The first drops hit a hot clay path. A root pulled free leaves a trace of smoke on your fingers.",4800],
  ["tea","Tea Slope","6 am","Bergamot","Green tea","Woodsmoke","The mist lifts one row at a time. On the far side of the slope, a stove catches.",4800],
  ["salt","Salt Pan","Noon","Sea spray","Mineral salt","Driftwood","The tide has gone. A thin crust of salt breaks underfoot and the sun washes the horizon white.",0],
  ["jasmine","Jasmine Lane","10 pm","Orange leaf","Jasmine","Sandalwood","A string of flowers hangs from a gate. Warm air carries their scent to the end of the lane.",5200],
] as const;
const url=(path="")=>base+(path?path+"/":"");
const img=(id:string)=>"/sites/petrichor-house/"+id+".webp";
const link=(page:string,text:string,fragment="")=>`<a class="ph-link" href="${url(page)}${fragment}">${text} <span>↗</span></a>`;
const label=(s:string)=>`<small>${s}</small>`;
const logo=`<a class="ph-logo" href="${base}">Petrichor <i>House</i></a>`;
const leaves=`<img class="ph-leaves" src="/sites/petrichor-house/branch.svg" alt="">`;
const intro=(k:string,h:string,p:string)=>`<div class="ph-intro">${leaves}${label(k)}<h1>${h}</h1><p>${p}</p></div>`;
const art=(i:number)=>`<div class="ph-art" data-tone="${i}">${leaves}<img loading="lazy" src="${img(scents[i][0])}" width="880" height="880" alt="${scents[i][1]} eau de parfum"></div>`;
const gallery=`<div class="ph-grid">${scents.map(([id,name,hour],i)=>`<a href="${url("collection")}#${id}">${art(i)}${label("Nº 0"+(i+1)+" · "+hour)}<h3>${name} ↗</h3></a>`).join("")}</div>`;
const products:[string,number,string][]=[["Discovery set",650,"Four scents · 2 ml each"]];
for(const [,name,,,,,,price] of scents)if(price)products.push([name,price,"Eau de parfum · 50 ml"]);
const pages:SitePage[]=[
  {path:"",title:"The house",html:`
    <section class="ph-hero" data-tone="0">
      ${leaves}
      <div class="ph-copy">${label("Small batch perfumery  /  India")}
        <h1>The smell of<br><i>first rain.</i></h1>
        <p>Four fragrances. Each holds one hour in a landscape, from the tea gardens at dawn to a lane of jasmine after dark.</p>
        ${link("collection","Explore the collection")}
      </div>
      <div class="ph-still">
        <div class="ph-stage" data-flask>
          ${scents.map(([id,name],i)=>`<img src="${img(id)}" alt="${name} perfume" ${i?"hidden":""}>`).join("")}
          <button class="ph-nozzle" data-spray aria-label="Press the atomizer to spray"></button>
          <button class="ph-press" data-spray>Press to spray</button>
        </div>
        <div class="ph-scent" aria-live="polite"><h2>Red Soil</h2><p>4 pm · Eau de parfum</p></div>
        <div class="ph-picker">${scents.map(([,name],i)=>`<button data-tone="${i}" aria-label="${name}" title="${name}" aria-pressed="${!i}"></button>`).join("")}</div>
      </div>
    </section>
    <section class="ph-wrap ph-range">${label("The collection")}<h2>Four hours, <i>four places.</i></h2>${gallery}</section>
    <section class="ph-quote">${leaves}${label("From the field journal")}<h2>“We sit in a place for an hour and write down <i>everything.</i>”</h2>${link("journal","Read the journal")}</section>`},
  {path:"collection",title:"Collection",html:intro("The collection","A day in <i>scent.</i>","Follow the opening, heart and base of each fragrance as it settles.")+
    scents.map(([id,name,hour,a,b,c,story,price],i)=>`<article class="ph-pair ph-wrap" id="${id}">${art(i)}
      <div>${label("Nº 0"+(i+1)+" / "+hour)}<h2>${name}</h2><p>${story}</p>
      <dl>${[a,b,c].map((n,j)=>`<div><dt>${["Opening","Heart","Base"][j]}</dt><dd>${n}</dd></div>`).join("")}</dl>
      ${link("shop",price?"50 ml · ₹"+price.toLocaleString("en-IN"):"Exclusive to the discovery set","#"+(price?id:"samples"))}</div></article>`).join("")},
  {path:"journal",title:"Field journal",html:intro("Field journal / 01","Before the <i>rain.</i>","A page from the making of Red Soil, our first eau de parfum.")+`
    <article class="ph-wrap ph-pair">${art(0)}<div>${label("3:48 pm / The path")}<h2>A dry beginning.</h2><p>All afternoon the path has smelled of straw. A few drops darken the clay. For a second the scent is cool and almost metallic, then the whole hillside smells of earth.</p>
    ${label("4:36 pm / The roots")}<p>We lift a tuft of vetiver beside the path. Beneath the green blades, the roots smell darker, with a dry edge that stays on the hands.</p>
    ${label("Back at the bench")}<p>The first blend is too green. We pare back the leaf and keep the root. A little cedar brings back the dry heat just before the rain.</p>${link("collection","Meet Red Soil","#soil")}</div></article>
    <section class="ph-quote">${leaves}${label("A ritual for all four")}<h2>Paper first, <i>then skin.</i></h2><p>Write the hour on a strip of paper. Spray once. Return after ten minutes, then again at dusk. Which note stayed with you?</p>${link("shop","Try the discovery set")}</section>`},
  {path:"shop",title:"Discovery & bottles",html:intro("The shop","Wear it for <i>a week.</i>","Try all four scents for ₹650. The set price comes off your first full bottle.")+`
    <section class="ph-wrap ph-shop"><div>${products.map(([name,price,size],i)=>`<article data-product="${price}" id="${["samples","soil","tea","jasmine"][i]}">
      <div class="ph-item">${i?art(i===3?3:i-1):`<div class="ph-set">${scents.map((_,j)=>art(j)).join("")}</div>`}</div>
      <div>${label(size)}<h3>${name}</h3><p>₹${price.toLocaleString("en-IN")}</p>
      <div class="ph-qty"><button aria-label="Remove one ${name}" disabled>−</button><output>0</output><button aria-label="Add one ${name}">+</button></div></div>
    </article>`).join("")}</div>
    <aside><h2>Your selection</h2><div data-summary aria-live="polite"></div><button class="ph-link" data-review disabled>Review order ↗</button><p>Concept shop. No payment or order is submitted.</p></aside></section>
    <section class="ph-wrap ph-faq"><h2>Wearing it.</h2>${[["How long does it last?","Allow six to eight hours on skin. The base notes can linger longer on fabric."],["Can I refill my bottle?","Return your empty 50 ml bottle to the house for a refill at a third off."],["Where can I find Salt Pan?","The mineral scent is available exclusively in the discovery set."]].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`}
];
export const petrichorHouse:Site={pages,shell:({html})=>`<div class="ph">
  <header class="ph-head">${logo}<button class="ph-menu" aria-controls="ph-nav" aria-expanded="false">Menu</button>
  <nav id="ph-nav" aria-label="Petrichor House"><a href="${base}">House</a><a href="${url("collection")}">Collection</a><a href="${url("journal")}">Field journal</a></nav>
  ${link("shop","Shop")}</header>${html}
  <footer>${logo}<p>Fictional fragrance house · A Tevanza concept</p>${link("shop","Discover the set")}</footer>
  <script type="application/json" data-scents>${JSON.stringify(scents)}</script></div>`};
