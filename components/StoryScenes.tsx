import type { GsapTools } from "@/lib/useGsap";

export const beat = 3;
const orange = "#ff6436";
const paper = "#fff9ef";
const ink = "#171a21";
const mono = "var(--font-plex-mono), monospace";
const display = "var(--font-anton), sans-serif";

function Mark({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return <g transform={`translate(${x} ${y})`} fill={paper}>
    <path d="M0 20 12 0 17 8 10 20ZM15 20 24 5 33 20Z" fill={orange} />
    <text x="42" y="18" fontSize="19" fontWeight="750" letterSpacing="2">ASCENT</text>
  </g>;
}

// Fixed mountain profiles keep the same skyline as the frame changes size.
const ridges = [
  [198,163,180,138,188,142,160,92,131,113,146,114,95,130,118,86,122],
  [191,169,151,197,167,191,202,173,196,144,180,155,116,78,132,139,118],
  [152,176,203,196,218,195,182,222,197,213,201,175,185,139,112,134,89],
  [210,232,217,211,176,225,241,250,224,210,230,212,186,200,172,152,154],
  [202,210,225,255,237,226,258,279,252,264,253,241,220,197,168,165,160],
  [258,276,285,264,270,291,280,295,288,302,282,274,261,250,219,210,194],
];
function terrain(points: number[], layer: number) {
  const path = ["M0 360"];
  for (let i = 0; i < 400; i++) {
    const t = i / 25;
    const k = Math.floor(t);
    const y = points[k] + (points[k + 1] - points[k]) * (t - k);
    const detail = Math.sin(i * 4.61 + layer) * 2 + Math.sin(t * 19) * 3 + Math.sin(t * 6 + layer) * 4;
    path.push("L" + i * 2 + " " + Math.round(y + detail));
  }
  return path.join("") + "L800 360Z";
}
const peaks = ridges.map(terrain);

function Landscape() {
  return <svg width="800" height="360" viewBox="0 0 800 360" overflow="hidden">
    <defs>
      <linearGradient id="summit-sky" x2="0" y2="1">
        <stop stopColor="#f4875a"/><stop offset=".44" stopColor="#ffdab0"/><stop offset="1" stopColor="#fc8355"/>
      </linearGradient>
      <linearGradient id="summit-shade">
        <stop stopColor="#14151b" stopOpacity=".94"/><stop offset=".65" stopColor="#24121d" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <rect width="800" height="360" fill="url(#summit-sky)" />
    <circle data-sun cx="565" cy="115" r="76" fill="#fff3c6"/>
    <g fill="#fff4d5" opacity=".55">
      <path d="M317 77h233l-96-5h-70ZM507 93h285l-85-7-54 3ZM390 51h100l-46-3Z"/>
    </g>
    {peaks.map((d,i) => <path key={i} data-ridge d={d} fill={["#dd795b","#bf5848","#963e3d","#642e38","#38232f","#1b1922"][i]} />)}
    <g fill="#151621">
      {Array.from({length: 48}, (_,i) => {
        const x = 450 + i * 8, y = 346 - (x - 450) * .34 + 11 * Math.cos(i * .24);
        const h = 12 + (i * 13 % 37) * (.4 + i / 40);
        return <path key={i} transform={`translate(${x} ${y}) scale(${h / 50})`} d="M0 -50 -6 -33 -3 -33 -10 -21 -6 -21 -14 -6 -8 -6 -16 9H16L8 -6H14L6 -21H10L3 -33H6Z"/>;
      })}
      <path d="M405 360 800 220V360Z"/>
    </g>
    <rect width="800" height="360" fill="url(#summit-shade)"/>
    <path d="M620 64q5 -3 9 2 4 -7 11 -6m4 13q4 -2 8 2 4 -5 8 -4" stroke={ink} strokeWidth="2" fill="none"/>
  </svg>;
}

function Chrome({ width, label }: { width: number; label: string }) {
  return <g>
    <path d={`M0 32V14Q0 0 14 0H${width-14}Q${width} 0 ${width} 14V32Z`} fill="#29282a"/>
    {[0,1,2].map(i => <circle key={i} cx={18+i*13} cy="16" r="3.6" fill={i ? "#77757a" : orange}/>)}
    <text x={width/2} y="21" fontFamily={mono} fontSize="12" textAnchor="middle" fill="#c9c7cc">{label}</text>
  </g>;
}

function Site() {
  return <g>
    <Chrome width={800} label="Ascent   /   Expeditions" />
    <g transform="translate(0 32)">
      <Landscape/>
      <Mark x={36} y={28}/>
      <text x="754" y="43" textAnchor="end" fontFamily={mono} fill={ink} fontSize="14">TRIPS　　 ABOUT　　 MENU ＋</text>
      <g data-headline fill={paper} fontFamily={display} fontSize="71">
        <text x="35" y="151">BEYOND</text><text x="35" y="226">THE RIDGE.</text>
      </g>
      <g data-cta>
        <rect x="36" y="260" width="186" height="47" rx="24" fill={orange}/>
        <text x="55" y="290" fill={ink} fontWeight="650" fontSize="19">Find your trek</text>
        <path d="M184 290l13-13m-12 0h12v12" fill="none" stroke={ink} strokeWidth="2"/>
      </g>
      <text x="754" y="327" fontFamily={mono} fontSize="14" textAnchor="end" fill={paper}>01 / 03　 THE HIMALAYAS</text>
    </g>
  </g>;
}

function Wireframe() {
  return <g data-wire opacity="0">
    <rect width="800" height="392" rx="12" fill="#f8f6f0"/>
    <Chrome width={800} label="Layout   /   12 columns"/>
    {Array.from({length:12},(_,i)=><rect key={i} x={35+i*61} y="32" width="52" height="360" fill="#e9e5df"/>)}
    <g stroke="#86848a" strokeDasharray="5 5" fill="none">
      <path d="M34 125H771V348H34ZM365 125V348M365 125 771 348M365 348 771 125"/>
      <path d="M35 64H760V94H35Z"/>
    </g>
    {[180,246,128].map((w,i)=><rect key={i} x="50" y={155+i*44} width={w} height="31" rx="4" fill="#aaa7a4"/>)}
    <rect x="50" y="296" width="165" height="38" rx="20" fill="#545459"/>
    <path d="M366 348 533 197 612 281 687 222 770 348" fill="#c3bfba"/>
    <circle cx="644" cy="176" r="23" fill="#b3b1ad"/>
  </g>;
}

function Pointer() {
  return <path data-pointer d="M0 0 9 35 16 25 26 41 34 36 23 20 36 18Z" fill={orange} stroke="white" strokeWidth="2" strokeLinejoin="round"/>;
}

function Phone() {
  return <g data-phone>
    <rect width="178" height="338" rx="26" fill={ink} stroke="#777477" strokeWidth="3"/>
    <clipPath id="ascent-phone"><rect x="7" y="7" width="164" height="324" rx="20"/></clipPath>
    <g clipPath="url(#ascent-phone)">
      <rect width="178" height="338" fill={ink}/>
      <g transform="translate(-363 0) scale(.81)"><Landscape/></g>
      <rect y="116" width="178" height="220" fill="url(#phone-shadow)"/>
      <linearGradient id="phone-shadow" x2="0" y2="1"><stop stopColor={ink} stopOpacity="0"/><stop offset=".72" stopColor={ink}/></linearGradient>
      <rect x="15" y="29" width="130" height="34" rx="17" fill={ink} opacity=".84"/>
      <g transform="translate(25 38) scale(.78)"><Mark/></g>
      <g fontFamily={display} fontSize="32" fill={paper}><text x="22" y="211">BEYOND</text><text x="22" y="246">THE RIDGE.</text></g>
      <rect x="21" y="264" width="136" height="39" rx="20" fill={orange}/>
      <text x="89" y="289" textAnchor="middle" fontSize="15" fill={ink}>Find your trek ↗</text>
    </g>
    <rect x="62" y="11" width="54" height="10" rx="5" fill="#121212"/>
  </g>;
}

function Design() {
  return <g>
    <g transform="translate(80 44)">
      <g data-window>
        <Site/>
        <Wireframe/>
        <g data-guides opacity="0" stroke={orange} strokeWidth="2" fill="none">
          <rect x="28" y="111" width="360" height="168"/>
          {[[28,111],[388,111],[28,279],[388,279]].map(([x,y])=><rect key={x+y} x={x-5} y={y-5} width="10" height="10" fill="white"/>)}
        </g>
      </g>
    </g>
    <g transform="translate(736 102) scale(.95)"><Phone/></g>
    <g data-research opacity="0" transform="translate(477 213)">
      <rect width="338" height="164" rx="14" fill="#222127"/>
      <text x="22" y="37" fill="#ff875d" fontSize="16" fontFamily={mono}>TRAVELLER INTERVIEWS</text>
      <text x="22" y="82" fill={paper} fontSize="26">Which trek suits me?</text>
      {["Dates","Distance","Difficulty"].map((label,i) =>
        <g key={label} transform={`translate(${18+i*102} 104)`}>
          <rect width="96" height="38" rx="19" fill="#444146"/>
          <text x="48" y="25" fill={paper} textAnchor="middle" fontSize="17">{label}</text>
        </g>)}
    </g>
    <g transform="translate(390 278)" opacity="0" data-cursor><Pointer/></g>
  </g>;
}

function Check({x,y}: {x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="14" fill="#92e8bd"/>
    <path d="M-6 0 -1 5 7 -5" stroke="#133e2f" strokeWidth="3" fill="none"/>
  </g>;
}

function Development() {
  const lines = [
    "import { Trek } from './trek'", "", "export default function Trips() {",
    "  return (", "    <Trek", '      name="Ridge walk"', '      duration="6 days"',
    '      grade="Moderate"', "      onBook={openCalendar}", "    />", "  )", "}",
  ];
  return <g>
    <rect x="46" y="62" width="461" height="361" rx="15" fill="#17181d" stroke="#ffffff30"/>
    <g transform="translate(46 62)"><Chrome width={461} label="app / trips / page.tsx"/></g>
    {lines.map((line,i)=><g key={i} data-code fontFamily={mono} fontSize="17">
      <text x="79" y={127+i*24} textAnchor="end" fill="#9b98a2">{i+1}</text>
      <text xmlSpace="preserve" x="102" y={127+i*24} fill={i===4||i===9?"#ff915d":i===8?"#85e7b6":i<3?"#b9a5ef":"#f0ede7"}>{line}</text>
    </g>)}
    <path data-link d="M393 314H522Q547 314 547 286V222Q547 193 590 193H683" fill="none" pathLength="1" strokeDasharray="1" stroke={orange} strokeWidth="3"/>
    <g transform="translate(593 42)">
      <g data-trip>
        <rect width="308" height="396" rx="17" fill={paper}/>
        <clipPath id="trip-crop"><rect x="10" y="10" width="288" height="181" rx="12"/></clipPath>
        <g clipPath="url(#trip-crop)"><g transform="translate(-172 -32) scale(.68)"><Landscape/></g></g>
        <text data-field x="23" y="239" fontFamily={display} fontSize="39" fill={ink}>RIDGE WALK</text>
        <text data-field x="24" y="279" fontSize="20" fill={ink}>6 days　 /　 Moderate</text>
        <g data-field><rect x="20" y="313" width="268" height="56" rx="28" fill={orange}/>
          <text x="154" y="349" textAnchor="middle" fontWeight="650" fontSize="22" fill={ink}>Check dates　↗</text>
        </g>
      </g>
    </g>
    <g data-ready transform="translate(547 252)"><Check x={0} y={0}/></g>
  </g>;
}

function Landing() {
  return <g>
    <g transform="translate(46 53)">
      <g data-desktop>
        <rect x="317" y="313" width="68" height="62" fill="#aaa9ab"/>
        <path d="M244 384 262 370H440L457 384Z" fill="#dfdddd"/>
        <rect width="702" height="360" rx="16" fill="#0d0d0f" stroke="#a5a3a2" strokeWidth="2"/>
        <g transform="translate(10 9) scale(.853)"><Site/></g>
      </g>
    </g>
    <g transform="translate(716 96)"><Phone/></g>
    <g data-facts transform="translate(341 300)">
      <rect width="333" height="53" rx="9" fill={paper}/>
      <text x="20" y="34" fontSize="19" fill={ink}>6 days　 /　 36 km　 /　 Moderate</text>
    </g>
    <g data-confirm transform="translate(496 74)">
      <rect width="335" height="72" rx="15" fill="#192820" stroke="#77eab4"/>
      <Check x={36} y={36}/>
      <text x="67" y="44" fill={paper} fontSize="23">Enquiry received</text>
    </g>
    <g data-cursor transform="translate(812 376)" opacity="0"><Pointer/></g>
  </g>;
}

function Dashboard() {
  const values = [55,88,64,104,75,118,95];
  return <g transform="translate(62 32)">
    <g data-shell>
      <rect width="836" height="416" rx="20" fill="#f4f2ec"/>
      <path d="M20 0H172V416H20Q0 416 0 396V20Q0 0 20 0Z" fill="#18191c"/>
      <g transform="translate(23 25) scale(.8)"><Mark/></g>
      <rect x="13" y="80" width="146" height="40" rx="8" fill="#333236"/>
      {[" Overview","Bookings","Routes","Reports"].map((label,i)=>
        <text key={label} x="30" y={106+48*i} fill={i?"#cac6c5":"#ff906e"} fontSize="18">{label}</text>)}
      <text x="200" y="47" fontSize="29" fontWeight="650" fill={ink}>Booking overview</text>
      <text x="801" y="45" fontFamily={mono} textAnchor="end" fontSize="15" fill="#646267">THIS WEEK　↓</text>
    </g>
    {[["Bookings","124"],["Departures","08"],["To review","12"]].map(([label,value],i)=>
      <g key={label} transform={`translate(${200+207*i} 71)`}>
        <g data-stat>
          <rect width="193" height="99" rx="12" fill={i===2?orange:"white"}/>
          <text x="17" y="30" fill={ink} fontSize="17">{label}</text>
          <text x="17" y="78" fill={ink} fontSize="40" fontWeight="650">{value}</text>
          <path d="M103 74 122 60 138 64 153 47 174 41" fill="none" stroke={i===2?ink:orange} strokeWidth="3"/>
        </g>
      </g>)}
    <g data-empty opacity="0">
      <rect x="554" y="186" width="253" height="203" rx="12" fill="white"/>
      <text x="573" y="219" fill={ink} fontSize="18" fontWeight="650">Departures</text>
      <text x="680" y="294" fill="#645d60" fontSize="18" textAnchor="middle">No trips on this date</text>
      <text x="680" y="335" fill="#95331e" fontSize="17" textAnchor="middle">Show all dates ↗</text>
    </g>
    <g data-chart>
      <rect x="200" y="186" width="338" height="203" rx="12" fill="white"/>
      <text x="218" y="219" fill={ink} fontSize="18" fontWeight="650">Route views</text>
      {values.map((h,i)=><g key={i}>
        <rect data-column x={225+i*42} y={350-h} width="26" height={h} rx="5" fill={i===5?orange:"#282831"}/>
        <text x={238+i*42} y="374" fontSize="14" textAnchor="middle" fill="#575659">{"MTWTFSS"[i]}</text>
      </g>)}
    </g>
    <g data-data>
      <rect x="554" y="186" width="253" height="203" rx="12" fill="white"/>
      <text x="573" y="219" fill={ink} fontSize="18" fontWeight="650">Departures</text>
      {["Ridge walk","Valley trail","Glacier pass"].map((name,i)=><g data-row key={name}>
        <text x="574" y={265+i*48} fontSize="18" fill={ink}>{name}</text>
        <Check x={774} y={259+i*48}/>
      </g>)}
    </g>
  </g>;
}

function Process() {
  return <g>
    <g transform="translate(202 35) scale(.70)">
      <g data-board>
        <Site/>
        <Wireframe/>
        <g data-brief opacity="0">
          <rect width="800" height="392" rx="12" fill={paper}/>
          <text x="53" y="77" fontFamily={mono} fontSize="20" fill="#78391e">ASCENT　 /　 PROJECT BRIEF</text>
          <text x="52" y="157" fontSize="49" fontWeight="650" fill={ink}>Make trips easier to book.</text>
          {["Compare routes at a glance","Choose dates on a phone","Send an enquiry"].map((text,i)=>
            <g key={text}><Check x={66} y={214+55*i}/><text x="102" y={224+55*i} fontSize="30" fill={ink}>{text}</text></g>)}
        </g>
      </g>
    </g>
    <g data-note opacity="0">
      <path d="M314 238 496 289" stroke={orange} strokeWidth="2"/>
      <circle cx="314" cy="238" r="7" fill={orange}/>
      <rect x="480" y="254" width="364" height="60" rx="12" fill={paper}/>
      <text x="505" y="291" fontSize="22" fill={ink}>Can we show the trip length?</text>
    </g>
    <g data-package transform="translate(456 263)">
      <rect width="378" height="64" rx="12" fill={paper}/>
      <Check x={31} y={32}/><text x="59" y="40" fontSize="21" fill={ink}>Site and owner guide delivered</text>
    </g>
    <g data-passed transform="translate(79 83)">
      <rect width="245" height="65" rx="12" fill={paper}/>
      <Check x={34} y={32}/><text x="62" y="40" fontSize="21" fill={ink}>Checks passed</text>
    </g>
    <g data-approved transform="translate(574 230)">
      <rect width="256" height="62" rx="12" fill="#123d2f"/>
      <Check x={32} y={31}/><text x="59" y="39" fontSize="21" fill={paper}>6 days · 36 km</text>
    </g>
    <path d="M85 379H875" stroke="#ffffff45" strokeWidth="2"/>
    {["Discover","Plan","Build","Review","Test","Deliver"].map((title,i)=>
      <g key={title} transform={`translate(${85+i*158} 379)`}>
        {i>0 && <path data-segment d="M-135 0H-23" pathLength="1" strokeDasharray="1" stroke={orange} strokeWidth="3"/>}
        <circle r="23" fill="#26262a" stroke="#858386"/>
        <circle data-node r="23" fill={orange}/>
        <text textAnchor="middle" fontFamily={mono} y="6" fill={paper} fontSize="17">0{i+1}</text>
        <text textAnchor="middle" y="62" fill={paper} fontSize="20">{title}</text>
      </g>)}
  </g>;
}

function Delivery() {
  return <g>
    <g transform="translate(488 235)">
      <g data-globe fill="none" stroke="#ff926c" strokeWidth="1.2">
        <circle r="172" fill="#2f201f"/>
        {[26,60,101,139,162].map(r=><ellipse key={r} rx={r} ry="172" opacity=".5"/>)}
        {[-145,-115,-78,-40,0,40,78,115,145].map(y=>{
          const w = Math.sqrt(172*172-y*y);
          return <path key={y} d={`M${-w} ${y}Q0 ${y*1.26} ${w} ${y}`} opacity=".5"/>;
        })}
        <ellipse rx="259" ry="78" transform="rotate(-23)" stroke={paper} opacity=".32"/>
      </g>
    </g>
    <g data-host transform="translate(40 356)">
      <rect width="272" height="50" rx="25" fill="#211f22" stroke="#ffffff55"/>
      <text x="136" y="32" fontSize="18" fill={paper} textAnchor="middle">Your host　 /　 Vercel</text>
    </g>
    <g transform="translate(38 164) scale(.4)"><g data-release><Site/></g></g>
    <path data-route d="M255 245Q356 -36 526 161T797 231" stroke={paper} strokeWidth="2.5" strokeDasharray="1" pathLength="1" fill="none"/>
    <circle data-beacon cx="525" cy="161" r="8" fill="#fff"/>
    <g transform="translate(626 113)">
      <g data-monitor>
        <rect width="294" height="247" rx="16" fill="#161719" stroke="#656466"/>
        <text x="23" y="42" fill={paper} fontSize="24" fontWeight="600">Release checks</text>
        {["Build complete","Domain connected","HTTPS verified","Handover ready"].map((label,i)=>
          <g key={label} data-status>
            <Check x={34} y={82+i*43}/>
            <text x="63" y={89+i*43} fontSize="20" fill={paper}>{label}</text>
          </g>)}
      </g>
    </g>
    <g data-live><rect x="375" y="389" width="226" height="55" rx="27" fill="#82ebaf"/>
      <text x="488" y="424" textAnchor="middle" fill={ink} fontFamily={mono} fontSize="20">SITE LIVE　↗</text>
    </g>
  </g>;
}

const views = { design: Design, development: Development, landing: Landing, apps: Dashboard, process: Process, delivery: Delivery };

export function Scene({ id }: { id: string }) {
  const View = views[id as keyof typeof views];
  return <svg viewBox="0 0 960 480" aria-hidden="true" className="block size-full">
    <View/>
  </svg>;
}

// Each workflow step occupies one beat. All transforms are on the same
// timeline so the scrubber, keyboard controls and replay stay reversible.
export function animateScene(tl: ReturnType<GsapTools["gsap"]["timeline"]>, id: string, length: number) {
  const pop = { opacity: 0, y: 22, duration: .85, ease: "power3.out" };
  const draw = { strokeDashoffset: 1, ease: "power2.inOut" };
  tl.to({}, { duration: length }, 0);
  if (id === "design") {
    tl.from("[data-window]", { scale: .83, rotation: -5, transformOrigin: "50% 50%", duration: 1.3, ease: "power3.out" }, 0)
      .set("[data-wire]", { opacity: 1 }, 0)
      .from("[data-wire] rect:not(:first-child)", { opacity: 0, stagger: .055, duration: .5 }, .12)
      .to("[data-research]", {opacity:1, duration:.44}, .45)
      .from("[data-research] text", {...pop, duration:.55, stagger:.18}, .52)
      .to("[data-research]", {opacity:0, y:188, duration:.45}, 3)
      .to("[data-cursor]", {opacity:1, x:245, y:201, duration:.6}, 1)
      .to("[data-cursor]", {x:390, y:278, duration:1.35, ease:"power2.inOut"}, 2.9)
      .to("[data-guides]", {opacity:1, duration:.22}, 4)
      .to("[data-guides]", {opacity:0, duration:.35}, 5.45)
      .to("[data-wire]", {opacity:0, duration:.8}, 5.85)
      .from("[data-sun]", {y:90,duration:1.6}, 6)
      .from("[data-ridge]", {y:45,duration:1.1,stagger:.06}, 6)
      .from("[data-headline]", pop, 6.5)
      .from("[data-cta]", pop, 7)
      .to("[data-cursor]", {opacity:0,duration:.4}, 7.3)
      .to("[data-window]", {scale:.81, x:-29, y:38, transformOrigin:"0 0", duration:1.2,ease:"power3.inOut"}, 9)
      .from("[data-phone]", {...pop,x:100,duration:1.05}, 9.44);
  } else if (id === "development") {
    tl.from("[data-code]", {opacity:0,x:-12,duration:.35,stagger:.19}, .1)
      .from("[data-trip]", {...pop, x:80}, 3)
      .from("[data-field]", {...pop,stagger:.42}, 3.6)
      .from("[data-link]", {...draw,duration:1.75}, 6)
      .from("[data-ready]", {scale:0,transformOrigin:"center",duration:.58,ease:"back.out(2)"}, 9)
      .to("[data-field]:last-child",{scale:1.045,transformOrigin:"center",repeat:1,yoyo:true,duration:.45},9.4);
  } else if (id === "landing") {
    tl.from("[data-desktop]", {...pop,y:50,duration:1.2},0)
      .from("[data-headline]",pop,.5)
      .from("[data-cta]",pop,1.1)
      .from("[data-facts]",pop,3)
      .from("[data-phone]",{...pop,x:125,rotation:8,duration:1.2},6)
      .to("[data-cursor]",{opacity:1, x:835,y:386,duration:.55},8.3)
      .to("[data-cursor]",{x:807,y:376,duration:.45},9)
      .from("[data-confirm]",pop,9.6)
      .to("[data-cursor]",{opacity:0,duration:.32},10.1);
  } else if (id === "apps") {
    tl.from("[data-shell]",{...pop,duration:1},0)
      .from("[data-shell] text", {...pop,stagger:.14}, .5)
      .from("[data-stat]",{...pop,stagger:.32},3)
      .from("[data-chart]",pop,5.8)
      .from("[data-column]",{scaleY:0,transformOrigin:"50% 100%",stagger:.13,duration:1,ease:"power3.out"},6.2)
      .to("[data-empty]",{opacity:1,duration:.5},8.5)
      .to("[data-empty]",{opacity:0,duration:.3},10)
      .from("[data-data]",{...pop,duration:.5},10.1)
      .from("[data-row]",{...pop,duration:.5,stagger:.3},10.45);
  } else if (id === "process") {
    tl.set("[data-brief]",{opacity:1},0)
      .set("[data-wire]",{opacity:1},0)
      .from("[data-board]",pop,0)
      .to("[data-brief]",{opacity:0,duration:.6},3)
      .to("[data-wire]",{opacity:0,duration:.7},6)
      .from("[data-ridge]",{y:45,duration:1,stagger:.06},6)
      .to("[data-note]",{opacity:1,y:-10,duration:.55},9)
      .to("[data-note]",{opacity:0,duration:.4},11.5)
      .from("[data-approved]",pop,11.95)
      .from("[data-passed]",pop,13.18)
      .to("[data-passed]",{opacity:0,duration:.4},15)
      .to("[data-approved]",{opacity:0,duration:.4},15)
      .from("[data-package]",pop,15.55)
      .to("[data-board]",{scale:1.035,transformOrigin:"center",duration:1.25,ease:"power2.inOut"},15)
      .from("[data-node]",{scale:0,transformOrigin:"center",duration:.35,stagger:beat},.25)
      .from("[data-segment]",{...draw,duration:.65,stagger:beat},beat-.4);
  } else {
    tl.from("[data-release]",{...pop,scale:.85,transformOrigin:"center"},0)
      .from("[data-globe]",{opacity:0,rotation:-35,transformOrigin:"center",duration:1.9},.35)
      .from("[data-host]",pop,2.7)
      .from("[data-route]",{...draw,duration:3.7},2.7)
      .from("[data-beacon]",{opacity:0,duration:.3},4.5)
      .from("[data-monitor]",{...pop,x:35},3.2)
      .from("[data-status]",{...pop,stagger:1.85},4)
      .from("[data-live]",pop,9.9);
  }
}
