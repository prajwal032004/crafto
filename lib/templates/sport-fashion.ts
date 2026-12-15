import {
  bento, build, cards, duo, end, faq, hero, index, menu, pan, plans, shop, steps, svg, table, ticker, times, words,
} from "./kit";

export const sportFashion: Record<string, string> = {
  "sunday-strides": build(
    "Sunday Strides",
    { f: ["anybody", "archivo"], c: ["#f4f1ff", "#1b0f3b", "#ff5a1f", "#b8a5ff"], hs: 11.5, hm: 16, weight: 800, lead: 0.84, track: -0.05, italic: true, radius: 0, look: "line", nav: "bar", fx: "skew" },
    "Meets at the old clock tower, 5:45 AM",
    hero("ledger", {
      k: "A free running club for all speeds",
      t: "Slow is *still* running",
      p: "Every Sunday, five distances, one breakfast. Nobody gets left behind, including the person who stops for dogs.",
      b: ["Join on Sunday", "See the routes"],
      art: svg(1600, 520, `
        <rect width="1600" height="520" fill="#ff5a1f"/>
        <g data-a="drift"><path d="M-100 250c200-120 360 20 560-70s380-90 560 10 420 20 700-60v400H-100z" fill="#ff8a52"/></g>
        <circle data-a="par" cx="1280" cy="170" r="96" fill="#ffd9c4"/>
        <g fill="none" stroke="#1b0f3b" stroke-width="3">${times(6, (i) => `<path data-a="draw" d="M0 ${340 + i * 34}c400-${60 - i * 8} 800 ${50 - i * 4} 1600-${20 + i * 3}"/>`)}</g>
        ${[[250, 300, 1], [520, 320, 0.88], [760, 296, 1.06], [1020, 318, 0.8], [1260, 302, 0.95]].map(([x, y, s], i) => `<g data-a="float"><g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${["#1b0f3b", "#f4f1ff", "#1b0f3b", "#b8a5ff", "#1b0f3b"][i]}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"><circle cx="34" cy="-116" r="13" fill="currentColor"/><path d="M22-78L4-4M4-4l48 34-16 60M4-4l-34 54-56 8M22-72l40 34 36-18M18-70l-44 14-18 40"/></g></g>`).join("")}`, "xMidYMax slice"),
      x: ["No fee", "No sign-up", "No split times read aloud"],
    }),
    [
      table("Routes", "Pick a *distance*", [
        ["Group", "Distance", "Pace", "Led by", "You'll like it if"],
        ["Walkers", "3 km", "Chatting", "Nadia", "You own comfy shoes"],
        ["First five", "5 km", "7:30 per km", "Om", "You said 'one day'"],
        ["Lake loop", "8 km", "6:15 per km", "Farah", "You like water and ducks"],
        ["Long ones", "14 km", "5:40 per km", "Jude", "You skipped Saturday"],
      ]),
      steps("Sunday", "How it *goes*", [
        ["5:45", "Meet at the clock. Bags go in Om's car."],
        ["6:00", "Short warm-up, shorter speech."],
        ["6:10", "Off in groups. Change group whenever."],
        ["7:30", "Breakfast. The actual point."],
      ], "alt"),
      ticker(["Walk", "Jog", "Run", "Breakfast"]),
      cards("First timers", "Three things to *bring*", [
        ["Shoes that fit", "Old is fine. Too small isn't.", "Ask us about lending", "shoe"],
        ["Water", "There are two taps on every route.", "Marked on the map", "wave"],
        ["An appetite", "The café opens early just for us.", "₹120 breakfast plate", "cup"],
      ]),
      end("Join in", "See you *Sunday?*", "Tell us your group and we'll look out for you.", "I'm coming", "ac", [
        ["My group", ["Walkers", "First five", "Lake loop", "Long ones"]],
        ["Bringing", ["Just me", "A friend", "A dog"]],
      ]),
    ],
  ),

  "cover-drive": build(
    "Cover Drive",
    { f: ["oswald", "libre"], c: ["#eef0e4", "#10291c", "#c5202f", "#86b85c"], hs: 10, hm: 14.5, weight: 600, lead: 0.96, track: -0.025, upper: true, radius: 4, look: "print", nav: "center", fx: "lines" },
    "Indoor nets and full-size ground",
    hero("full", {
      k: "Cricket academy, ages 8 to 18",
      t: "Head still.|Elbow *high.*",
      p: "Qualified coaches, twelve lanes and one proper pavilion clock. We teach the forward defence first and don't apologise.",
      b: ["Book a trial net", "Our programmes"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#bcd9e6"/><circle data-a="par" cx="1330" cy="180" r="80" fill="#fff6d8"/>
        <g data-a="drift" fill="#fff"><path d="M260 190a52 52 0 0 1 98-18 42 42 0 0 1 64 34 34 34 0 0 1-6 68H274a44 44 0 0 1-14-84z"/></g>
        <path d="M0 470c300-80 500-20 800-50s500-60 800 10v470H0z" fill="#5f9148"/><path d="M0 560c400-50 1200-50 1600 0v340H0z" fill="#86b85c"/>
        <g transform="translate(690 104) scale(0.8)"><path d="M140 430h330v90H140zM190 430l115-80 115 80z" fill="#fbf7ea"/><path d="M190 430l115-80 115 80z" fill="#c5202f"/><circle cx="305" cy="404" r="17" fill="#fff"/>${times(6, (i) => `<rect x="${162 + i * 52}" y="452" width="28" height="68" fill="#10291c"/>`)}</g>
        <path d="M760 560h220l260 340H600z" fill="#d9bf86"/>
        <g data-a="sway"><g transform="translate(1060 300)"><path d="M60 200L10 440h66l34-170 60 170h66L170 200z" fill="#fbf7ea"/><path d="M36 60h130l22 160H40z" fill="#fff"/><circle cx="104" cy="16" r="44" fill="#8c5a36"/><path d="M58 10a48 48 0 0 1 94-6l24 10v14H60z" fill="#10291c"/><path d="M60 84L-30 150l50 24M150 84l-60 80-70 10" fill="none" stroke="#8c5a36" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 160L-120 290" stroke="#d9a35a" stroke-width="40" stroke-linecap="round"/><path d="M22 260h50v180H4zM176 260h50l8 180h-66z" fill="#e8e4d2"/></g></g>
        <path data-a="draw" d="M860 620C760 520 560 420 300 250" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 16" stroke-linecap="round"/><circle data-a="pulse" cx="300" cy="250" r="22" fill="#c5202f"/>`),
      x: ["12 lanes", "Bowling machines", "Girls' and boys' squads"],
    }),
    [
      cards("Programmes", "Start where you *are*", [
        ["First bat", "Soft ball, big smiles, proper grip.", "Ages 8 to 10", "bat"],
        ["Development", "Three sessions a week and a match on Saturday.", "Ages 11 to 14", "ball"],
        ["Squad", "Video review, fitness and away fixtures.", "Ages 15 to 18, by trial", "seal"],
      ]),
      table("Nets", "Weekly *order of play*", [
        ["Day", "4:00 PM", "5:30 PM", "7:00 PM"],
        ["Monday", "First bat", "Development, batting", "Squad, spin"],
        ["Wednesday", "Fielding for all", "Development, pace", "Squad, batting"],
        ["Friday", "First bat", "Keepers only", "Squad, fitness"],
        ["Saturday", "*Match day*", "*Match day*", "Tea"],
      ], "alt"),
      words("What we teach", "Runs matter. So does *walking back* when you've nicked it."),
      plans("Fees", "Per term, all *in*", [
        ["First bat", "₹6,500", "12 weeks", ["Two sessions weekly", "Bat and pads lent", "Progress card"]],
        ["Development", "₹11,000", "12 weeks", ["Three sessions weekly", "Saturday match", "Training shirt"]],
        ["Squad", "₹16,000", "12 weeks", ["Five sessions weekly", "Video review", "Away travel"]],
      ]),
      end("Trial net", "One net. No *pressure.*", "Forty-five minutes with a coach. Borrow our kit.", "Book the trial", "ac", [
        ["Age", ["8 to 10", "11 to 14", "15 to 18"]],
        ["Mostly a", ["Batter", "Bowler", "Keeper", "Not sure"]],
      ]),
    ],
  ),

  "chalk-and-crux": build(
    "Chalk & Crux",
    { f: ["bowlby", "outfit"], c: ["#1f2a44", "#fdf0e0", "#ff7043", "#43d1c0"], hs: 8.6, hm: 12.2, lead: 0.96, track: -0.02, upper: true, radius: 24, look: "soft", nav: "pill", fx: "zoom" },
    "Old tram depot, gate 3",
    hero("side", {
      k: "Indoor climbing and bouldering",
      t: "Fall off something *good*",
      p: "Ninety routes, new ones each Thursday, very thick mats. Shoes for hire, courage included.",
      b: ["Book a first climb", "See the grades"],
      art: svg(700, 900, `
        <rect width="700" height="900" fill="#31406a"/><path d="M0 0h420L260 360l180 220-120 320H0z" fill="#3f5185"/><path d="M420 0h280v520L440 580 260 360z" fill="#293659"/>
        ${[[120, 780, "#ff7043", 1.2], [250, 640, "#43d1c0", 1], [150, 500, "#ffd23e", 1.1], [330, 420, "#ff7043", 0.9], [210, 290, "#43d1c0", 1.2], [380, 220, "#ffd23e", 1], [300, 90, "#ff7043", 1.1], [560, 300, "#43d1c0", 1.3], [590, 130, "#ffd23e", 1], [520, 690, "#ff7043", 1.4], [610, 820, "#43d1c0", 1]].map(([x, y, c, s]) => `<g data-a="pop"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 4c0-34 30-50 56-38s46 14 38 40-40 32-60 28-34-6-34-30z" fill="${c}"/><circle r="7" fill="#1f2a44"/></g></g>`).join("")}
        <g data-a="sway"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="30"><path d="M290 300l-70 0M290 300l80-70" stroke="#c98a5e"/><path d="M290 310l14 130" stroke="#fdf0e0" stroke-width="64"/><path d="M294 460l-80 60-50-12M316 460l50 90-90 90" stroke="#ff7043"/></g><circle cx="300" cy="246" r="32" fill="#c98a5e"/><path d="M268 240a32 32 0 0 1 64-8z" fill="#1f2a44"/></g>
        <path data-a="draw" d="M300 90C420 200 250 320 312 450" fill="none" stroke="#fdf0e0" stroke-width="5"/>`),
    }),
    [
      pan("Walls", "Choose your *wall*", [
        ["The Nursery", "Four metres, juggy holds, zero judgement.", "hold"],
        ["The Cave", "Upside down within ninety seconds.", "moon"],
        ["The Slab", "All balance. No arms needed. Very humbling.", "blocks"],
        ["The Long One", "Fourteen metres on a rope with a view of the trams.", "rope"],
        ["The Board", "Training wall with lights and no mercy.", "bolt"],
      ]),
      table("Grades", "What the *colours* mean", [
        ["Colour", "Feels like", "Grade", "Good for"],
        ["Green", "A ladder with opinions", "V0", "Day one"],
        ["Yellow", "A puzzle", "V1 to V2", "Month two"],
        ["Orange", "A puzzle that bites", "V3 to V4", "Regulars"],
        ["Black", "We can't do it either", "V7 and up", "Showing off"],
      ], "alt"),
      plans("Passes", "Come *swing* by", [
        ["Day pass", "₹600", "all day", ["Shoes and chalk", "Fifteen-minute intro", "Free tea after"]],
        ["Monthly", "₹3,400", "per month", ["Unlimited visits", "One class a week", "Two guest passes"]],
        ["Kids' club", "₹4,800", "8 weeks", ["Ages 6 to 13", "Saturday mornings", "End-of-term send party"]],
      ]),
      faq("First time", "Before you *let go*", [
        ["Do I need to be strong?", "No. Legs do most of the work, and balance does the rest."],
        ["What should I wear?", "Anything you can do a deep squat in. Short nails help."],
        ["Can I come alone?", "Yes. Bouldering needs no partner and everyone talks at the bottom."],
      ]),
      end("First climb", "Come and *fall*", "Pick a slot. We'll have your shoe size ready.", "Book a climb", "ac", [
        ["When", ["Tonight", "This week", "Weekend"]],
        ["Who", ["Just me", "Two of us", "With kids"]],
      ]),
    ],
  ),

  "spoke-and-sparrow": build(
    "Spoke & Sparrow",
    { f: ["bricolage", "bricolage"], c: ["#f6e3d3", "#26303d", "#1f7a74", "#f2778c"], hs: 8.8, hm: 13.5, weight: 700, lead: 0.92, track: -0.055, radius: 12, look: "line", nav: "bar", fx: "words" },
    "Workshop open Tuesday to Sunday",
    hero("center", {
      k: "Bicycles, built and mended",
      t: "Two wheels, *no* hurry",
      p: "City bikes assembled by hand, repairs while you wait, and a coffee pot that's always half full.",
      b: ["Find my bike", "Book a repair"],
      art: svg(1600, 640, `
        <path d="M0 560h1600v80H0z" fill="#f2c9ad"/><circle data-a="par" cx="1240" cy="190" r="130" fill="#f2778c" opacity=".55"/>
        <g data-a="drift"><path d="M60 220h190M120 256h170M1330 400h180M1380 436h90" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></g>
        ${[500, 1100].map((x) => `<g data-a="spin"><circle cx="${x}" cy="390" r="176" fill="none" stroke="var(--ink)" stroke-width="16"/><circle cx="${x}" cy="390" r="154" fill="none" stroke="#f6e3d3" stroke-width="9"/>${times(20, (i) => `<path d="M${x} 390l152 0" stroke="var(--ink)" stroke-width="2.5" transform="rotate(${i * 18} ${x} 390)"/>`)}<circle cx="${x}" cy="390" r="20" fill="var(--ac2)"/></g>`).join("")}
        <g fill="none" stroke="var(--ac)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path data-a="draw" d="M500 390L660 160h300L780 400H500"/><path data-a="draw" d="M780 400L640 110"/><path data-a="draw" d="M1100 390L930 90"/></g>
        <path d="M570 104h140" stroke="var(--ink)" stroke-width="26" stroke-linecap="round"/><path d="M930 90h-60c-40 0-40 44-10 44" fill="none" stroke="var(--ink)" stroke-width="16" stroke-linecap="round"/><g data-a="spin"><circle cx="780" cy="400" r="46" fill="none" stroke="var(--ink)" stroke-width="12"/><path d="M780 330v140" stroke="var(--ink)" stroke-width="13" stroke-linecap="round"/></g>
        <g><path d="M960 150h150l-14 92H978z" fill="#d9a35a"/><path d="M960 180h146M966 210h136" stroke="#8c5a2b" stroke-width="5"/><g data-a="float"><path d="M1000 150c-10-60 40-90 78-66l34-6-24 24c10 30-12 48-36 48z" fill="var(--ac2)"/><circle cx="1072" cy="100" r="5" class="c"/></g></g>`, "meet"),
    }),
    [
      cards("Bikes", "Three frames. *Many* colours.", [
        ["The Errand", "Step-through, basket, unbothered by potholes.", "₹24,900", "bike"],
        ["The Commuter", "Eight gears, mudguards, lights that run off the wheel.", "₹34,500", "wheel"],
        ["The Weekender", "Gravel tyres and room for a tent.", "₹46,000", "tent"],
      ]),
      menu("Repairs", "Mended while you *wait*", [
        ["Puncture", "Patch or new tube, your pick", "₹120"],
        ["Basic service", "Brakes, gears, chain, air", "₹650"],
        ["Full service", "Stripped, cleaned, rebuilt", "₹1,900"],
        ["Wheel truing", "Straight again, per wheel", "₹300"],
        ["New chain", "Fitted, with the old one returned", "₹780"],
        ["Squeak hunting", "If we can't find it, it's free", "₹200"],
      ], "alt"),
      duo("Fitting", "Built around your *legs*", "Twenty minutes on our measuring stand and a lap of the block. Then we choose the frame, never before.", ["Saddle, stem and bars set to you", "Free re-fit after a month", "Ride before you pay"], "wheel", "", 2),
      steps("Build", "From box of parts to *bell*", [
        ["Frame", "Painted twenty minutes away, in any colour."],
        ["Wheels", "Laced and trued by hand."],
        ["Fit", "Set to your measurements."],
        ["Ring", "You choose the bell. It matters."],
      ]),
      end("Visit", "Come for a *lap*", "Bring the old one too. We take trade-ins.", "Reserve a test ride", "ac", [
        ["Riding", ["To work", "With kids", "Out of town"]],
        ["I need", ["A new bike", "A repair", "Advice"]],
      ]),
    ],
  ),

  kickfold: build(
    "Kickfold",
    { f: ["dela", "archivo"], c: ["#d8ff3e", "#12141c", "#12141c", "#ff4b2b"], hs: 12.4, hm: 16, lead: 0.92, track: -0.05, radius: 0, look: "block", nav: "bar", fx: "chars" },
    "Limited pairs, numbered by hand",
    hero("mega", {
      k: "Drop 07, Friday at noon",
      t: "Kickfold",
      p: "Trainers cut from a single folded sheet. No glue, three stitches, one very stubborn idea.",
      b: ["Get the drop", "See all pairs"],
      art: svg(1300, 640, `
        <g data-a="spin"><path d="${times(16, (i) => { const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16; return `${i ? "L" : "M"}${(650 + Math.cos(a) * 320).toFixed(0)} ${(320 + Math.sin(a) * 320).toFixed(0)}L${(650 + Math.cos(b) * 250).toFixed(0)} ${(320 + Math.sin(b) * 250).toFixed(0)}`; })}z" fill="#ff4b2b"/></g>
        <g data-a="float"><g transform="rotate(-9 650 330)">
          <path d="M170 470h930c30 0 44 20 38 48-8 34-34 52-74 52H250c-54 0-86-40-80-100z" fill="#fff" stroke="#12141c" stroke-width="9"/><path d="M196 528h930" stroke="#12141c" stroke-width="7" stroke-dasharray="20 14"/>
          <path d="M180 470c-24-110-30-210 4-300 70 46 170 30 220-74l84 24c50 130 170 210 360 236 160 22 250 50 254 114z" fill="#12141c"/>
          <path d="M180 470c-18-84-26-160-12-236 60 100 190 160 350 236z" fill="#5b4bff"/><path d="M488 120c50 130 170 210 360 236l-70 114H520c20-120-10-230-116-374z" fill="#f2f2ee"/><path d="M848 356c160 22 250 50 254 114H780z" fill="#ff4b2b" stroke="#12141c" stroke-width="7"/>
          <g stroke="#12141c" stroke-width="13" stroke-linecap="round"><path d="M520 214l74-44M562 264l74-46M614 306l68-50M674 340l60-54"/></g><path d="M184 170c70 46 170 30 220-74" fill="none" stroke="#d8ff3e" stroke-width="14"/>
        </g></g>`, "meet"),
    }),
    [
      ticker(["Drop 07", "240 pairs", "Friday 12:00", "One per person"], "alt"),
      shop("Pairs", "Fold *lines*", [
        ["Crane Low", "₹7,900", "shoe", "Drop 07"],
        ["Crane High", "₹8,900", "shoe"],
        ["Paper Runner", "₹9,400", "track"],
        ["Flatpack Slide", "₹3,200", "crate", "Back"],
      ]),
      bento("Make", "One sheet. *Eleven* folds.", "crate", [
        ["No glue", "Heat, pressure and three lines of stitching. It comes apart when it's done."],
        ["92 g lighter", "Than our last low-top."],
        ["Two-year sole", "Or we re-sole it."],
        ["Send them back", "Old pairs become new soles."],
        ["Numbered", "Inside the tongue, in pen."],
      ], "alt"),
      faq("Drops", "How drops *work*", [
        ["How do I get a pair?", "Join the list. At noon on Friday you get a link and ten minutes."],
        ["What if I miss it?", "Unclaimed pairs go back up at six the same evening."],
        ["Do they fit true to size?", "Yes. Wide feet should go up half a size."],
      ]),
      end("Get the drop", "Noon. *Friday.*", "One message, one link, ten minutes.", "Put me on the list", "", [
        ["Size (UK)", ["6", "7", "8", "9", "10", "11"]],
        ["Colour", ["Volt", "Ink", "Bone"]],
      ]),
    ],
  ),

  "ila-and-ore": build(
    "Ila & Ore",
    { f: ["bodoni", "hanken"], c: ["#1e1230", "#f5e9f0", "#e8b4c8", "#8d6bd1"], hs: 9.6, hm: 14.5, lead: 0.92, track: -0.04, italic: true, look: "line", nav: "center", fx: "blur" },
    "Atelier visits by appointment",
    hero("arch", {
      k: "Fine jewellery in recycled gold",
      t: "Small things, *kept forever*",
      p: "Rings and pendants made one at a time. Every piece leaves with its drawing.",
      b: ["View the collection", "Make it yours"],
      art: svg(700, 900, `
        <defs><linearGradient id="io1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbe6b8"/><stop offset=".5" stop-color="#d79a4e"/><stop offset="1" stop-color="#fff1cf"/></linearGradient><radialGradient id="io2"><stop stop-color="#8d6bd1"/><stop offset="1" stop-color="#2b1a45"/></radialGradient></defs>
        <rect width="700" height="900" fill="url(#io2)"/>
        <g data-a="spin">${times(36, (i) => `<path d="M350 520V60" stroke="#f5e9f0" stroke-opacity="${i % 3 ? 0.08 : 0.24}" stroke-width="2" transform="rotate(${i * 10} 350 520)"/>`)}</g>
        <g data-a="float"><ellipse cx="350" cy="590" rx="180" ry="186" fill="none" stroke="url(#io1)" stroke-width="30"/><ellipse cx="350" cy="590" rx="160" ry="166" fill="none" stroke="#8a5722" stroke-opacity=".4" stroke-width="5"/>
          <path d="M290 420l-30-46h180l-30 46z" fill="url(#io1)"/><path d="M220 250h260l66 80-196 170-196-170z" fill="#e8b4c8"/><path d="M220 250l50 80h160l50-80zM270 330l80 170 80-170z" fill="#fff" opacity=".45"/><path d="M220 250h260l66 80-196 170-196-170zM154 330h392M270 330l80 170 80-170-40-80-40 0-40 0z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>
        ${[[180, 190, 1.2], [560, 220, 0.9], [510, 470, 1.4], [140, 470, 0.8]].map(([x, y, s]) => `<g data-a="pulse"><path transform="translate(${x} ${y}) scale(${s})" d="M0-34l7 27 27 7-27 7-7 27-7-27-27-7 27-7z" fill="#fff"/></g>`).join("")}`),
    }),
    [
      shop("Collection", "The *quiet* collection", [
        ["Seed ring", "₹38,000", "ring", "New"],
        ["Tide pendant", "₹26,500", "pendant"],
        ["Monsoon drops", "₹31,000", "earrings"],
        ["Pair of bands", "₹74,000", "rings"],
      ]),
      words("Our gold", "It was a bangle, a coin, a broken clasp. We melt it down and *begin again.*", "alt"),
      steps("Bespoke", "Yours, in *six weeks*", [
        ["Talk", "An hour, some tea, your grandmother's ring if you have it."],
        ["Draw", "Three sketches in pencil. You keep them all."],
        ["Wax", "Try it on before it becomes gold."],
        ["Make", "Cast, set and polished by one person."],
      ]),
      faq("Care", "Keeping it *bright*", [
        ["Can I wear it every day?", "Please do. Take rings off for the gym and gardening."],
        ["Do you resize?", "Once for free, any time. After that, at cost."],
        ["Is the gold certified?", "Each piece carries its purity mark and a signed card listing gold weight and stones."],
      ]),
      end("Visit", "Come and *try it on*", "The atelier seats four. Mornings have the best light.", "Request a visit", "ac", [
        ["Looking for", ["A ring", "A gift", "Something remade"]],
        ["Prefer", ["Morning", "Afternoon", "Video call"]],
      ]),
    ],
  ),

  "good-fade": build(
    "Good Fade",
    { f: ["alfaslab", "figtree"], c: ["#f3ecdc", "#12223f", "#d8301f", "#8fc1e3"], hs: 10.2, hm: 15.5, lead: 0.92, track: -0.02, look: "print", nav: "center", fx: "lines" },
    "Walk-ins from 10, last chair at 8",
    hero("poster", {
      k: "Barbers, chairs 1 to 6",
      t: "Sharp cuts, *soft* chairs",
      p: "Fades, beards, hot towels. No upselling and no comments about your last barber.",
      b: ["Book a chair", "See prices"],
      art: svg(1200, 560, `
        <rect width="1200" height="560" fill="#8fc1e3"/>
        <defs><clipPath id="gf"><rect x="110" y="70" width="150" height="420" rx="20"/></clipPath></defs><g clip-path="url(#gf)"><rect x="110" y="70" width="150" height="420" fill="#f3ecdc"/><g data-a="scroll">${times(14, (i) => `<path d="M90 ${-240 + i * 80}l200-110v40l-200 110z" fill="${i % 2 ? "#d8301f" : "#12223f"}"/>`)}</g></g><rect x="90" y="40" width="190" height="40" rx="12" fill="#12223f"/><rect x="90" y="480" width="190" height="40" rx="12" fill="#12223f"/><circle cx="185" cy="28" r="26" fill="#12223f"/>
        <g><path d="M500 110h220a30 30 0 0 1 30 30v200H470V140a30 30 0 0 1 30-30z" fill="#d8301f"/><rect x="540" y="50" width="140" height="70" rx="24" fill="#d8301f" stroke="#12223f" stroke-width="8"/><path d="M470 180h280M470 250h280" stroke="#12223f" stroke-width="5"/><rect x="430" y="330" width="360" height="64" rx="28" fill="#12223f"/><rect x="410" y="230" width="56" height="130" rx="24" fill="#12223f"/><rect x="754" y="230" width="56" height="130" rx="24" fill="#12223f"/><path d="M610 394v86M500 490h220" stroke="#12223f" stroke-width="26" stroke-linecap="round"/></g>
        <g data-a="sway"><g transform="translate(985 270) rotate(24)" ><circle cx="-46" cy="150" r="42" fill="none" stroke="#12223f" stroke-width="17"/><circle cx="46" cy="150" r="42" fill="none" stroke="#12223f" stroke-width="17"/><path d="M-30 112L34-190c24 30 22 60 14 90L2 110zM30 112L-34-190c-24 30-22 60-14 90L-2 110z" fill="#f3ecdc" stroke="#12223f" stroke-width="7"/><circle cy="60" r="10" fill="#d8301f"/></g></g>`),
    }),
    [
      menu("Prices", "The *board*", [
        ["Fade", "Skin, low, mid or high", "₹450"],
        ["Scissor cut", "Wash, cut, dry", "₹550"],
        ["Beard shape", "Line-up and oil", "₹250"],
        ["Hot towel shave", "Thirty minutes of nothing to do", "₹400"],
        ["Cut and beard", "The usual", "₹650"],
        ["Under twelves", "Comes with a lolly", "₹300"],
      ]),
      index("Chairs", "Who's on *today*", [
        ["Rafi", "Fades and patterns", "10 to 6"],
        ["Joel", "Scissors, long hair", "12 to 8"],
        ["Tenzin", "Beards and shaves", "10 to 6"],
        ["Manu", "Kids and nervous people", "2 to 8"],
      ], "alt"),
      cards("The shelf", "What we *use*", [
        ["Matte clay", "Holds through a helmet.", "₹480", "jar"],
        ["Beard oil", "Sandalwood. Three drops, no more.", "₹520", "dropper"],
        ["The comb", "Cut from one sheet. Won't snag.", "₹220", "comb"],
      ]),
      end("Book", "Your chair's *warm*", "Running late? Message and we'll swap you with the next person.", "Book the chair", "ac", [
        ["With", ["Anyone", "Rafi", "Joel", "Tenzin", "Manu"]],
        ["For", ["Fade", "Cut", "Beard", "Both"]],
      ]),
    ],
  ),

  "petrichor-house": build(
    "Petrichor House",
    { f: ["caslon", "tenor"], c: ["#e6e1d6", "#2a2c24", "#586b3c", "#b7a6c9"], hs: 10.4, hm: 14.6, lead: 0.92, track: -0.045, look: "line", nav: "center", fx: "blur" },
    "Blended and bottled in small numbers",
    hero("side", {
      k: "Perfume made from places",
      t: "The smell of *first rain*",
      p: "Four scents, each built from one hour in one landscape. Try them on paper before skin.",
      b: ["Order samples", "Meet the four"],
      art: svg(700, 900, `
        <defs><linearGradient id="ph1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aebd93"/><stop offset="1" stop-color="#586b3c"/></linearGradient></defs>
        <rect width="700" height="900" fill="#b7a6c9"/><g data-a="drift"><path d="M-100 620c200-90 350-30 500-80s260-40 500 10v400H-100z" fill="#8f7da6"/></g><rect y="770" width="700" height="130" fill="#2a2c24"/>
        <g stroke="#f4f0ff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round">${times(34, (i) => `<path data-a="rain" d="M${(i * 83) % 700} ${(i * 137) % 640}l-10 46"/>`)}</g>
        <g data-a="float"><rect x="190" y="330" width="320" height="440" rx="26" fill="#f4f1ea" opacity=".9"/><rect x="212" y="450" width="276" height="298" rx="14" fill="url(#ph1)"/><rect x="300" y="262" width="100" height="70" fill="#d9d2c0"/><rect x="266" y="130" width="168" height="140" rx="12" fill="#2a2c24"/><rect x="262" y="520" width="176" height="150" fill="#f4f1ea"/><path d="M350 546c24 30 34 46 34 62a34 34 0 0 1-68 0c0-16 10-32 34-62z" fill="#586b3c"/><path d="M228 352v380" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/></g>
        <g data-a="sway"><path d="M610 780C590 640 640 560 600 440M606 640c50-30 70-70 70-120-50 20-72 60-70 120M600 560c-50-20-70-60-72-110 46 16 74 56 72 110" fill="none" stroke="#2a2c24" stroke-width="7"/></g>`),
    }),
    [
      pan("Scents", "Four *hours*, four places", [
        ["4 PM, red soil", "Wet earth, vetiver and the minute before thunder.", "wave"],
        ["6 AM, tea slope", "Green leaf, cold mist, woodsmoke far away.", "leaf"],
        ["Noon, salt pan", "Mineral, bright, a little lonely.", "sun"],
        ["10 PM, jasmine lane", "White flowers and someone's dinner.", "flower"],
      ]),
      words("How it's made", "We sit in a place for an hour and write down *everything*. The perfume is what's left when the notes are crossed out.", "alt"),
      shop("Order", "Paper first, then *skin*", [
        ["Sample set, all four", "₹650", "dropper", "Start here"],
        ["Red Soil, 50 ml", "₹4,800", "flacon"],
        ["Tea Slope, 50 ml", "₹4,800", "flacon"],
        ["Jasmine Lane, 50 ml", "₹5,200", "flacon"],
      ]),
      faq("Wearing it", "Small *advice*", [
        ["How long does it last?", "Six to eight hours on skin, days on a scarf."],
        ["Is it safe for sensitive skin?", "Try the sample on your inner arm for a day. The full ingredient list is on every box."],
        ["Can I refill the bottle?", "Yes, for a third less. Post it or bring it in."],
      ]),
      end("Samples", "Wear one for a *week*", "The price of the sample set comes off your first bottle.", "Send me samples", "ac", [
        ["I like", ["Green", "Floral", "Smoky", "Surprise me"]],
      ]),
    ],
  ),
};
