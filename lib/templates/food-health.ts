import {
  bento, build, cards, duo, end, faq, hero, index, menu, pan, plans, shop, steps, svg, table, ticker, times, words,
} from "./kit";

export const foodHealth: Record<string, string> = {
  "ninefold-roasters": build(
    "Ninefold Roasters",
    { f: ["bigshoulders", "archivo"], c: ["#dfe7d8", "#15261d", "#d9432a", "#f2b53a"], hs: 25, hm: 25, weight: 800, track: -0.03, lead: 0.8, upper: true, look: "line", nav: "center", fx: "chars" },
    "Roastery and tasting room, Chikkamagaluru",
    hero("mega", {
      k: "Single-estate coffee, roasted on Tuesdays",
      t: "Ninefold",
      p: "Nine small farms in the Western Ghats. One roaster. Beans posted the morning after they cool.",
      b: ["Order beans", "Meet the farms"],
      art: svg(1200, 620, `
        <g data-a="spin"><circle class="b" cx="600" cy="320" r="270"/>${times(24, (i) => `<rect class="g" x="596" y="64" width="8" height="34" rx="4" transform="rotate(${i * 15} 600 320)"/>`)}</g>
        <g data-a="float"><ellipse class="c" cx="600" cy="520" rx="290" ry="34"/><ellipse class="g" cx="600" cy="508" rx="262" ry="28"/>
        <path class="a" d="M410 250h380v90c0 92-72 160-164 160h-52c-92 0-164-68-164-160z"/><path d="M786 290h30a62 62 0 0 1 0 124h-50" fill="none" stroke="var(--ac)" stroke-width="30"/>
        <ellipse class="c" cx="600" cy="250" rx="190" ry="40"/><ellipse cx="600" cy="254" rx="166" ry="30" fill="#6b3418"/><path d="M600 234c34 0 58 10 58 22s-30 18-58 26c-28-8-58-14-58-26s24-22 58-22z" fill="#efd2a4"/><path d="M600 238v42" stroke="#6b3418" stroke-width="4"/></g>
        <g fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"><path data-a="draw" d="M540 190c-34-44 34-62 0-112"/><path data-a="draw" d="M604 180c-34-44 34-62 0-112"/><path data-a="draw" d="M668 190c-34-44 34-62 0-112"/></g>
        ${[[190, 470, -24], [300, 540, 30], [930, 545, -40], [1040, 455, 18], [130, 380, 60]].map(([x, y, r]) => `<g data-a="sway"><ellipse cx="${x}" cy="${y}" rx="30" ry="44" fill="#6b3418" transform="rotate(${r} ${x} ${y})"/><path d="M${x} ${y - 38}c-14 26 14 50 0 76" fill="none" stroke="var(--base)" stroke-width="4" transform="rotate(${r} ${x} ${y})"/></g>`).join("")}`, "meet"),
    }),
    [
      words("Why nine", "Nine farms is the most we can visit *every harvest*. So we buy from nine, pay on the day, and print the farmer's name larger than ours."),
      shop("Beans", "This month's roasts", [
        ["Bababudan Washed", "₹620, 250 g", "pack", "New crop"],
        ["Red Honey Lot 4", "₹740, 250 g", "beans"],
        ["House Espresso", "₹560, 250 g", "cup"],
        ["Filter Blend, 20% chicory", "₹420, 250 g", "pack"],
      ], "alt", "Ground for your brewer or left whole. Free delivery over ₹999."),
      pan("Farms", "From hillside to hopper", [
        ["Kelagur slope", "1,250 m, shade-grown under silver oak and jackfruit.", "peaks"],
        ["Hand-picked, twice", "Ripe cherries only. Pickers return ten days later for the rest.", "leaf"],
        ["Dried on raised beds", "Sixteen slow days, turned every hour before noon.", "sun"],
        ["Roasted in 12 kg drums", "Light enough to taste the fruit. Dark enough for milk.", "gear"],
        ["Posted on Wednesday", "In your kitchen by the weekend, resting nicely.", "truck"],
      ]),
      table("Brew", "Four ways to make it", [
        ["Method", "Coffee", "Water", "Grind", "Time"],
        ["South Indian filter", "20 g", "120 ml", "Fine", "12 min"],
        ["Pour over", "16 g", "250 ml", "Medium", "3 min"],
        ["French press", "30 g", "500 ml", "Coarse", "4 min"],
        ["Moka pot", "18 g", "150 ml", "Fine-medium", "5 min"],
      ], "", "Start here, then adjust the grind before anything else."),
      end("Subscribe", "Fresh beans, on your *schedule*", "Skip or stop whenever you like. No minimum.", "Start my subscription", "ac", [
        ["How often?", ["Weekly", "Fortnightly", "Monthly"]],
        ["How much?", ["250 g", "500 g", "1 kg"]],
      ]),
    ],
  ),

  "morning-batch": build(
    "Morning Batch",
    { f: ["caprasimo", "figtree"], c: ["#ffd45e", "#48190f", "#e2502a", "#fff1c9"], hs: 8.6, hm: 14, lead: 0.94, radius: 26, look: "soft", nav: "pill", fx: "zoom" },
    "14 Carter Lane, open from 7 AM until we sell out",
    hero("center", {
      k: "Neighbourhood bakery, baking since 4 this morning",
      t: "Still warm. Barely *here.*",
      p: "Sourdough, laminated things and one very good cinnamon bun. When the shelf is empty, we go home.",
      b: ["Reserve a box", "See today's bake"],
      art: svg(1600, 560, `
        <rect class="c" x="60" y="440" width="1480" height="34" rx="17"/><path class="c" d="M180 474h26v86h-26zM1394 474h26v86h-26z"/>
        <g data-a="pop"><path class="a" d="M110 440c-20-120 60-190 190-190s210 70 190 190z"/><path d="M190 300l46 80M270 278l46 92M352 284l42 84" stroke="var(--ac2)" stroke-width="18" stroke-linecap="round"/></g>
        <g data-a="pop"><path d="M520 440c-6-150 60-230 150-230s156 80 150 230c-34 18-68 2-80-32-14-36-38-54-70-54s-56 18-70 54c-12 34-46 50-80 32z" fill="#b9501c"/><path d="M590 246l30 106M750 246l-30 106M540 326l62 62M800 326l-62 62" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/></g>
        <g data-a="pop"><circle cx="970" cy="316" r="124" fill="#f7b98a"/><path d="M970 316c0-26 38-26 38 6s-62 48-86 6 18-104 76-92 88 82 60 128" fill="none" stroke="var(--ink)" stroke-width="16" stroke-linecap="round"/><path d="M880 246c30 24 60-10 90 8s60-8 84 14" fill="none" stroke="var(--ac2)" stroke-width="20" stroke-linecap="round"/></g>
        <g data-a="pop"><rect class="g" x="1130" y="220" width="150" height="220" rx="14"/><rect class="a" x="1130" y="290" width="150" height="96"/><circle class="b" cx="1205" cy="338" r="30"/></g>
        <g data-a="pop"><path class="b" d="M1320 330h180l-16 110h-148z"/><path d="M1310 330c-10-70 50-84 60-50 4-60 90-60 94 0 14-30 70-14 50 50z" fill="#8a2f14"/></g>
        <g fill="none" stroke="var(--ac)" stroke-width="9" stroke-linecap="round">${[250, 300, 350, 660, 710, 960].map((x) => `<path data-a="draw" d="M${x} 200c-26-34 26-50 0-90"/>`).join("")}</g>`),
    }),
    [
      menu("Today", "On the shelf *right now*", [
        ["Country sourdough", "Thirty-hour ferment, sesame crust", "₹280"],
        ["Cardamom knot", "Laminated brioche, pearl sugar", "₹160"],
        ["Plain croissant", "Three days, eighty-one layers", "₹190"],
        ["Cinnamon bun", "Brown butter, sea salt, no icing mountain", "₹170"],
        ["Focaccia slab", "Tomato, curry leaf, good olive oil", "₹220"],
        ["Banana miso loaf", "The quiet favourite", "₹150"],
      ], "alt", "Updated at 7, 10 and 1. Prices include tax."),
      steps("The bake", "Our day starts *yesterday*", [
        ["3 PM, feed", "The starter gets fresh flour and a warm corner."],
        ["9 PM, fold", "Dough is folded four times, then sleeps cold."],
        ["4 AM, fire", "Stone deck at 260 degrees. First loaves out by five."],
        ["7 AM, doors", "Bring a bag. Come hungry."],
      ]),
      cards("Boxes", "For tables with *more people*", [
        ["Breakfast box", "Four pastries, one loaf, whipped butter and jam.", "Serves 4, ₹890", "croissant"],
        ["Office box", "Sixteen halves of everything, cut and labelled.", "Serves 12, ₹2,400", "loaf"],
        ["Birthday cake", "Brown butter sponge, seasonal fruit, your words on top.", "Two days' notice, from ₹1,600", "cake"],
      ], "ac"),
      faq("Good to know", "Asked at the counter", [
        ["Do you have eggless options?", "Yes. The sourdough, focaccia and banana miso loaf never contain egg. Cakes can be made eggless if you ask when ordering."],
        ["When should I come?", "Before ten for croissants. Loaves usually last until early afternoon."],
        ["How do I keep bread fresh?", "Cut side down on a board for two days. After that, slice and freeze."],
      ]),
      end("Reserve", "We'll put your name on *it*", "Order by 6 PM and it will be on the side shelf from 8 tomorrow.", "Hold my box", "alt", [
        ["Which box?", ["Breakfast", "Office", "Just a loaf"]],
        ["Pick up", ["8 to 9", "9 to 10", "10 to 11"]],
      ]),
    ],
  ),

  "velvet-hour": build(
    "Velvet Hour",
    { f: ["limelight", "outfit"], c: ["#06231f", "#f5ead7", "#ff7d5c", "#5fc2ad"], hs: 9.5, hm: 13.5, lead: 0.98, track: 0, look: "print", nav: "center", fx: "blur" },
    "Basement, 9 Mill Street. Knock twice.",
    hero("arch", {
      k: "Cocktail bar, 6 PM to late",
      t: "Meet me at the *velvet hour*",
      p: "Twenty-two seats, one long bar and a list that changes with the moon. Walk in, or reserve a booth.",
      b: ["Reserve a booth", "Read the list"],
      art: svg(700, 900, `
        <rect width="700" height="900" fill="#0d3b34"/>
        <g data-a="spin">${times(28, (i) => `<path d="M350 380L${340} -420h20z" fill="var(--ac2)" opacity="${i % 2 ? 0.16 : 0.34}" transform="rotate(${(360 / 28) * i} 350 380)"/>`)}</g>
        <circle data-a="pulse" cx="350" cy="380" r="170" fill="var(--ac)"/>
        <g data-a="float"><path d="M130 330h440L350 590z" fill="#f5ead7" opacity=".18"/><path d="M188 380h324L350 572z" fill="#ffd27a"/><path d="M130 330h440L350 590zM350 590v200M240 800h220" fill="none" stroke="var(--ink)" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M430 400L540 240" stroke="var(--ink)" stroke-width="7"/><circle cx="452" cy="368" r="28" fill="#7d1f2d"/><circle cx="486" cy="318" r="28" fill="#7d1f2d"/></g>
        ${[[110, 170], [590, 140], [90, 620], [620, 660], [560, 520]].map(([x, y]) => `<path data-a="pulse" class="c" d="M${x} ${y - 22}l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/>`).join("")}`),
      x: ["Last pour 12:45", "Over 21 only"],
    }),
    [
      menu("The list", "Tonight's *pours*", [
        ["Paper Lantern", "Gin, kaffir lime, jasmine, soda", "₹750"],
        ["Slow Burn", "Mezcal, smoked pineapple, chilli honey", "₹890"],
        ["Monsoon Sour", "Whisky, raw mango, egg white, curry leaf", "₹820"],
        ["Second Cousin", "Rum, jaggery, black cardamom, bitters", "₹780"],
        ["Off Duty", "No alcohol. Kokum, tonic, pink salt", "₹420"],
        ["The Night Porter", "Cold brew, amaro, orange, cream", "₹840"],
      ], "", "Signatures only. Ask for any classic and we'll make it properly."),
      pan("Evenings", "Every night has a *mood*", [
        ["Tuesday, vinyl", "Bring one record. We'll play a side.", "sound"],
        ["Thursday, live trio", "Two sets, 9 and 11. No cover.", "mic"],
        ["Friday, long bar", "Standing room, short list, quick hands.", "glass"],
        ["Sunday, slow service", "Candles, snacks and nobody in a hurry.", "moon"],
      ], "alt"),
      words("The room", "No screens. No shouting over the music. Just *low light*, good ice and someone who remembers how you take it."),
      duo("Private hire", "Take the whole *basement*", "Birthdays, launches, farewells. We close the door and build a short menu around you.", ["Up to 45 guests", "Two bartenders and a host", "Your playlist or our selector"], "key", "ac"),
      end("Reserve", "Save me a *seat*", "Booths hold four to six. We keep them for fifteen minutes.", "Reserve tonight", "", [
        ["Guests", ["2", "3 to 4", "5 to 6"]],
        ["Arrive", ["7:00", "8:30", "10:00"]],
      ]),
    ],
  ),

  popsmith: build(
    "Popsmith",
    { f: ["shrikhand", "dmsans"], c: ["#ff9dbd", "#2a0b3f", "#4a2bff", "#ffe44d"], hs: 9.4, hm: 16, lead: 0.92, track: -0.01, radius: 22, look: "block", nav: "bar", fx: "zoom" },
    "Made in small batches, frozen at minus 30",
    hero("orbit", {
      k: "Real fruit ice pops, delivered frozen",
      t: "Lick *life* faster",
      p: "Five ingredients or fewer. Nothing you can't pronounce, unless you've never said kokum.",
      b: ["Build a box", "See flavours"],
      art: svg(1600, 900, `
        <g data-a="spin">${times(18, (i) => `<path d="M800 450L760 -700h80z" fill="var(--ac2)" opacity=".5" transform="rotate(${i * 20} 800 450)"/>`)}</g>
        ${[[60, 70, -18, "#ff5a36", "#ffb52e"], [1400, 50, 16, "#17b890", "#e9ff70"], [90, 520, 14, "#4a2bff", "#ff7ad9"], [1370, 500, -14, "#ff3d7f", "#fff3c4"]].map(([x, y, r, a, b]) => `<g data-a="float"><g transform="rotate(${r} ${Number(x) + 70} ${Number(y) + 140})"><rect x="${Number(x) + 56}" y="${Number(y) + 230}" width="28" height="96" rx="14" fill="#e8b878" stroke="var(--ink)" stroke-width="7"/><rect x="${x}" y="${y}" width="140" height="250" rx="66" fill="${a}" stroke="var(--ink)" stroke-width="7"/><path d="M${Number(x) + 4} ${Number(y) + 150}h132v60a36 36 0 0 1-36 36H${Number(x) + 40}a36 36 0 0 1-36-36z" fill="${b}"/><path d="M${Number(x) + 44} ${Number(y) + 48}v70M${Number(x) + 96} ${Number(y) + 48}v70" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" opacity=".5"/></g></g>`).join("")}`),
    }),
    [
      ticker(["Alphonso", "Kokum", "Tender coconut", "Jamun", "Guava chilli"], "alt"),
      shop("Flavours", "Pick your *six*", [
        ["Alphonso and lime", "₹90", "pop", "Season ends soon"],
        ["Jamun crush", "₹90", "pop"],
        ["Tender coconut", "₹80", "cone"],
        ["Guava chilli", "₹90", "citrus", "Hot"],
      ]),
      bento("Inside", "What's in it? *Fruit.*", "citrus", [
        ["70% real fruit", "Pulped the day it ripens, frozen the same night."],
        ["No colours", "Jamun is purple enough."],
        ["Under 90 calories", "Each pop. We checked twice."],
        ["Vegan", "All but the kulfi, obviously."],
        ["Sticks we compost", "Bring them back for a free one."],
      ], "ac"),
      steps("Delivery", "Cold all the way *home*", [
        ["Choose", "Six, twelve or twenty-four. Mix freely."],
        ["We pack", "Dry ice, recycled liner, one silly sticker."],
        ["You freeze", "Straight into the freezer. Or don't wait."],
      ], "alt"),
      end("Build a box", "How many can you *handle?*", "Delivery across the city in under three hours.", "Pack my box", "", [
        ["Box size", ["6 pops", "12 pops", "24 pops"]],
        ["Mood", ["Fruity", "Creamy", "Surprise me"]],
      ]),
    ],
  ),

  "stillwater-yoga": build(
    "Stillwater Yoga",
    { f: ["italiana", "figtree"], c: ["#d5e2ec", "#1b2d44", "#c9683c", "#9dbdd2"], hs: 9.4, hm: 14.5, lead: 0.98, track: -0.02, radius: 200, look: "line", nav: "center", fx: "blur" },
    "Lakeside studio, two floors up",
    hero("orbit", {
      k: "Yoga and breathwork by the lake",
      t: "Breathe in.|*Stay a while.*",
      p: "Small classes for stiff backs, busy heads and complete beginners. Mats, tea and quiet included.",
      b: ["Book a first class", "See the week"],
      art: svg(1600, 900, `
        <circle data-a="pulse" cx="800" cy="440" r="430" fill="#e4edf4"/><circle data-a="pulse" cx="800" cy="440" r="330" fill="#eef4f8"/>
        <g data-a="par"><circle cx="1290" cy="190" r="70" class="a"/></g>
        <g data-a="drift"><path class="b" opacity=".7" d="M-100 700c180-60 320-60 500 0s320 60 500 0 320-60 500 0 320 60 500 0v300H-100z"/></g>
        <g data-a="drift"><path opacity=".75" fill="#7fa5bf" d="M-200 770c180-46 320-46 500 0s320 46 500 0 320-46 500 0 320 46 700 0v300H-200z"/></g>
        <g data-a="sway"><path fill="none" stroke="var(--ink)" stroke-width="4" d="M190 780C200 600 170 480 220 330M190 700c-60-30-70-80-66-120 44 20 66 60 66 120M196 590c50-30 62-76 58-120-44 24-60 66-58 120M202 480c-48-24-58-66-54-104 38 18 56 54 54 104"/></g>`),
    }),
    [
      words("The practice", "You don't have to touch your toes. You only have to *turn up*, lie down at the end, and notice you feel different.", "alt"),
      table("Timetable", "A gentle *week*", [
        ["Time", "Monday", "Wednesday", "Friday", "Sunday"],
        ["6:30 AM", "*Slow flow*|Ira", "Breathwork|Dev", "*Slow flow*|Ira", "Lake sit|All"],
        ["9:00 AM", "Back care|Meher", "Back care|Meher", "Prenatal|Ira", "*Long class*|Dev"],
        ["6:30 PM", "Beginners|Dev", "*Yin*|Meher", "Beginners|Ira", "Rest"],
        ["8:00 PM", "Yoga nidra|Meher", "Slow flow|Dev", "Yoga nidra|Meher", "Rest"],
      ], "", "Ten people at most. Arrive ten minutes early for tea."),
      cards("Classes", "Find your *pace*", [
        ["Slow flow", "Easy sequences linked to breath. Good first class.", "60 minutes", "wave"],
        ["Yin", "Few poses, held long, with every prop we own.", "75 minutes", "stones"],
        ["Breathwork", "Seated. Simple patterns you can use on a bad Tuesday.", "45 minutes", "breath"],
      ]),
      plans("Passes", "Come as *you are*", [
        ["First visit", "₹300", "one class", ["Any class", "Mat and tea included", "No sign-up"]],
        ["Monthly", "₹3,200", "per month", ["Unlimited classes", "Bring a friend once", "Pause any time"]],
        ["Ten classes", "₹4,500", "valid 4 months", ["Share with family", "Any class", "Never expires early"]],
      ], "alt"),
      end("Book", "There's a *mat* for you", "Wear something soft. Eat lightly. That's all.", "Save my place", "ac", [
        ["I'd like", ["Slow flow", "Yin", "Breathwork"]],
        ["I'm", ["New to yoga", "Returning", "Regular"]],
      ]),
    ],
  ),

  "halden-skin": build(
    "Halden Skin",
    { f: ["instrument", "hanken"], c: ["#f6e9ea", "#2b141d", "#a82c52", "#f4ab93"], hs: 8.4, hm: 14.5, lead: 0.95, track: -0.025, italic: true, radius: 18, look: "soft", nav: "bar", fx: "lines" },
    "Consulting rooms, 2nd floor, Linden Court",
    hero("split", {
      k: "Dermatology and skin clinic",
      t: "Skin, read *properly*",
      p: "A dermatologist looks first and recommends second. Most people leave with fewer products than they came with.",
      b: ["Book a consultation", "View treatments"],
      art: svg(800, 860, `
        <defs><linearGradient id="hs1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8c9b6"/><stop offset="1" stop-color="#c9486a"/></linearGradient><radialGradient id="hs2"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
        <rect width="800" height="860" fill="url(#hs1)"/>
        <g data-a="par"><path d="M-60 620c140-120 240-60 360-140s120-220 320-260 260 60 260 60v700H-60z" fill="#f9dccf" opacity=".55"/></g>
        <g data-a="float"><ellipse cx="400" cy="400" rx="210" ry="240" fill="#fff" opacity=".28"/><path d="M400 150c120 160 170 250 170 340a170 170 0 0 1-340 0c0-90 50-180 170-340z" fill="#fff" opacity=".5"/><path d="M400 210c90 124 128 196 128 268a128 128 0 0 1-256 0c0-72 38-144 128-268z" fill="#a82c52" opacity=".75"/><ellipse cx="350" cy="450" rx="30" ry="66" fill="url(#hs2)" transform="rotate(18 350 450)"/></g>
        ${[[170, 200, 34], [640, 250, 22], [660, 640, 46], [150, 660, 26], [560, 130, 14]].map(([x, y, r]) => `<g data-a="float"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/></g>`).join("")}`),
      x: ["Consultation ₹900", "Reports in 24 hours"],
    }),
    [
      cards("Treatments", "Six things we do *very well*", [
        ["Acne and marks", "Cause first, then a plan you can keep up.", "From ₹1,400", "dropper"],
        ["Pigmentation", "Patch-tested peels and lasers matched to Indian skin.", "From ₹2,800", "sun"],
        ["Hair and scalp", "Blood work before bottles.", "From ₹1,800", "comb"],
        ["Mole checks", "Mapped, photographed and compared each year.", "₹1,200", "lens"],
      ], "", "Every treatment starts with a consultation. Sometimes it ends there too."),
      duo("First visit", "Forty minutes, *no rush*", "We photograph your skin under three kinds of light, ask about sleep, stress and shampoo, and explain what we see in plain words.", ["A written plan on the day", "Prices before anything begins", "A check-in message at two weeks"], "jar", "alt", 1),
      steps("Plan", "How a plan *unfolds*", [
        ["Look", "History, photographs, and tests only when needed."],
        ["Calm", "Two to four weeks of simple care to settle the skin."],
        ["Treat", "In-clinic work, spaced to let skin recover."],
        ["Keep", "A short routine for life."],
      ]),
      faq("Questions", "Before you *book*", [
        ["Will it hurt?", "Most treatments feel like a warm flick. We use numbing cream whenever it helps, and stop whenever you ask."],
        ["Should I stop my current products?", "No. Bring them along in a bag. Stopping suddenly can make things harder to read."],
        ["Do you treat children?", "Yes, from age five, with a parent in the room."],
      ]),
      end("Book", "Let's take a *closer look*", "Pick what's bothering you. We'll hold a longer slot if it needs one.", "Request a time", "ac", [
        ["Concern", ["Acne", "Pigmentation", "Hair", "Something else"]],
        ["Prefer", ["Weekday", "Evening", "Saturday"]],
      ]),
    ],
  ),

  kindroom: build(
    "Kindroom",
    { f: ["youngserif", "figtree"], c: ["#ece5ff", "#2a1c4b", "#6a45d9", "#ffbf73"], hs: 6.6, hm: 11.6, lead: 1.02, track: -0.03, radius: 34, look: "soft", nav: "pill", fx: "words" },
    "Online and in person, seven days a week",
    hero("flip", {
      k: "Therapy with trained counsellors",
      t: "A quiet place to say the *loud* things",
      p: "Talk to someone kind, qualified and not your cousin. From home, or in a room with very good chairs.",
      b: ["Find my counsellor", "How it works"],
      art: svg(700, 860, `
        <rect width="700" height="860" fill="#cdbcff"/>
        <g data-a="par"><rect x="130" y="90" width="300" height="360" rx="150" fill="#fff3df"/><circle cx="330" cy="230" r="64" class="b"/><path d="M130 370c80-50 180 10 300-40v-30a150 150 0 0 1 0 0v0c0 90-67 150-150 150s-150-40-150-80z" fill="#9a7df0"/><path d="M280 90v360M130 260h300" stroke="#ece5ff" stroke-width="10"/></g>
        <rect y="690" width="700" height="170" fill="#a98df5"/>
        <g data-a="grow"><path d="M170 420h270a50 50 0 0 1 50 50v170H120V470a50 50 0 0 1 50-50z" class="a"/></g><rect x="80" y="520" width="80" height="190" rx="40" fill="#5432bd"/><rect x="450" y="520" width="80" height="190" rx="40" fill="#5432bd"/><rect x="140" y="600" width="330" height="90" rx="30" fill="#8867ee"/><path d="M150 710v50M460 710v50" stroke="var(--ink)" stroke-width="14" stroke-linecap="round"/><g data-a="sway"><rect x="230" y="490" width="130" height="130" rx="28" class="b" transform="rotate(-10 295 555)"/></g>
        <path d="M600 330v420M550 760h100" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/><g data-a="sway"><path d="M560 200h80l46 140H514z" fill="#fff3df"/></g><path data-a="pulse" d="M514 340h172l60 350H454z" fill="#fff3df" opacity=".3"/>`),
      x: ["50-minute sessions", "Private and confidential"],
    }),
    [
      steps("How it works", "Three small *steps*", [
        ["Tell us a little", "Six questions. Skip any you like."],
        ["Meet someone", "A free 15-minute call to see if it fits."],
        ["Go at your pace", "Weekly, fortnightly, or when you need it."],
      ], "alt"),
      bento("What we help with", "Whatever it is, *start anywhere*", "chat", [
        ["Anxiety and overthinking", "Tools for the 3 AM version of you."],
        ["Burnout", "Work, boundaries and getting Sundays back."],
        ["Grief", "No timeline. No stages to pass."],
        ["Couples", "Two chairs, one referee."],
        ["Young people", "Ages 13 to 18, with care for parents too."],
      ]),
      plans("Fees", "Clear prices, no *surprises*", [
        ["Online", "₹1,200", "per session", ["Video, audio or chat", "Evenings and weekends", "Reschedule free up to 12 hours"]],
        ["Four sessions", "₹4,200", "save ₹600", ["Same counsellor each time", "Notes after every session", "Use within 3 months"]],
        ["In person", "₹1,600", "per session", ["Quiet room, side entrance", "Tea, tissues, good chairs", "Ground floor access"]],
      ], "", "A limited number of reduced-fee places are always open. Just ask."),
      faq("Questions", "Things people *wonder*", [
        ["Will anyone know I came?", "No. Records are private, our sign is small, and messages never mention therapy."],
        ["What if we don't click?", "Say so, and we'll introduce someone else. It's common and nobody minds."],
        ["Is this for emergencies?", "We're not a crisis service. If you or someone else is in danger, contact your local emergency number straight away."],
      ], "alt"),
      end("Begin", "You can just say *hello*", "No forms yet. Tell us how you'd like to talk.", "Find my counsellor", "ac", [
        ["I'd like to talk by", ["Video", "Phone", "Chat", "In person"]],
        ["Mostly about", ["Anxiety", "Work", "Relationships", "Not sure"]],
      ]),
    ],
  ),

  "barkwell-vets": build(
    "Barkwell Vets",
    { f: ["fredoka", "dmsans"], c: ["#e3f4ff", "#0b2b4c", "#ff6a2e", "#ffd23e"], hs: 7.8, hm: 13.5, weight: 600, lead: 0.96, track: -0.02, radius: 30, look: "soft", nav: "bar", fx: "zoom" },
    "Animal clinic with its own car park and treat jar",
    hero("frame", {
      k: "Vets for dogs, cats and small beasts",
      t: "Good pets deserve *great* vets",
      p: "Check-ups, vaccines, surgery and calm advice at 2 AM. Separate waiting rooms, because cats asked.",
      b: ["Book a visit", "Our services"],
      art: svg(1600, 900, `
        <rect width="1600" height="900" fill="#bfe5fb"/>
        <circle data-a="pulse" cx="1270" cy="470" r="390" class="b"/>
        <path d="M0 800c300-70 600-40 900 0s500 20 700-30v130H0z" fill="#8fcf8a"/>
        <g data-a="float"><path d="M1040 860c-20-190 60-300 230-300s250 110 230 300z" fill="#b5692d"/><path d="M1190 860c0-120 30-190 80-190s80 70 80 190z" fill="#fff4e3"/>
          <g data-a="sway"><ellipse cx="1080" cy="350" rx="58" ry="140" fill="#7c431a" transform="rotate(18 1080 350)"/><ellipse cx="1460" cy="350" rx="58" ry="140" fill="#7c431a" transform="rotate(-18 1460 350)"/></g>
          <circle cx="1270" cy="390" r="190" fill="#c97a38"/><path d="M1270 210c50 0 62 120 62 190 60 10 80 60 80 90 0 60-66 96-142 96s-142-36-142-96c0-30 20-80 80-90 0-70 12-190 62-190z" fill="#fff4e3"/>
          <circle cx="1190" cy="370" r="20" class="c"/><circle cx="1350" cy="370" r="20" class="c"/><circle cx="1197" cy="363" r="6" fill="#fff"/><circle cx="1357" cy="363" r="6" fill="#fff"/><ellipse cx="1270" cy="440" rx="38" ry="27" class="c"/><path d="M1270 466v30M1270 496c-18 26-54 26-70 4M1270 496c18 26 54 26 70 4" fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/><path d="M1244 514h52v34a26 26 0 0 1-52 0z" fill="#ff7f93"/>
          <path d="M1120 590c90 40 210 40 300 0v44c-90 40-210 40-300 0z" class="a"/><circle cx="1270" cy="668" r="36" class="b" stroke="var(--ink)" stroke-width="7"/></g>
        <g data-a="drift" fill="#fff" opacity=".9"><path d="M690 170a44 44 0 0 1 84-16 36 36 0 0 1 56 30 30 30 0 0 1-6 60H700a38 38 0 0 1-10-74z"/></g>`),
    }),
    [
      cards("Services", "Nose to *tail* care", [
        ["Check-ups", "Twenty minutes on the floor with your pet, not the table.", "₹600", "heart"],
        ["Vaccines", "Puppy, kitten and yearly boosters with reminders.", "From ₹450", "shield"],
        ["Surgery", "Two theatres, one team, updates by message.", "By estimate", "paw"],
        ["Dental", "Scale, polish and fresher kisses.", "From ₹2,200", "spark"],
      ]),
      ticker(["Dogs", "Cats", "Rabbits", "Parrots", "Tortoises", "Hamsters"]),
      steps("First visit", "A calm *first hello*", [
        ["Wait in the car", "Message when you arrive. We'll call you straight in."],
        ["Sniff around", "Pets explore the room before we touch anything."],
        ["Treats, then tests", "In that order. Always."],
      ], "alt"),
      plans("Care plans", "Healthy all *year*", [
        ["Small paws", "₹399", "per month", ["Yearly vaccines", "Two check-ups", "10% off treatments"]],
        ["Best friend", "₹699", "per month", ["Everything in Small paws", "Flea and worm care", "Yearly dental clean"]],
        ["Golden years", "₹999", "per month", ["Everything in Best friend", "Blood tests twice a year", "Home visits"]],
      ]),
      end("Book", "Who's coming to *see us?*", "For emergencies, call before you travel so we can be ready.", "Book the visit", "ac", [
        ["My pet is a", ["Dog", "Cat", "Rabbit", "Bird"]],
        ["They need", ["A check-up", "A vaccine", "Help today"]],
      ]),
    ],
  ),
};
